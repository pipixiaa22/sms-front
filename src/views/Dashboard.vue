<template>
  <Layout>
    <a-row :gutter="16">
      <a-col :span="8">
        <a-card>
          <a-statistic
            title="今日发送量"
            :value="stats.todaySent"
            :precision="0"
            suffix="条"
            :value-style="{ color: '#1890ff' }"
          >
            <template #prefix>
              <SendOutlined />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card>
          <a-statistic
            title="今日失败量"
            :value="stats.todayFailed"
            :precision="0"
            suffix="条"
            :value-style="{ color: '#ff4d4f' }"
          >
            <template #prefix>
              <CloseCircleOutlined />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card>
          <a-statistic
            title="成功率"
            :value="stats.successRate"
            :precision="2"
            suffix="%"
            :value-style="{ color: '#52c41a' }"
          >
            <template #prefix>
              <CheckCircleOutlined />
            </template>
          </a-statistic>
        </a-card>
      </a-col>
    </a-row>

    <a-card title="最近7天发送量趋势" style="margin-top: 24px">
      <template #extra>
        <a-button type="primary" @click="exportExcel">导出Excel</a-button>
      </template>
      <div ref="chartRef" style="height: 400px"></div>
    </a-card>
  </Layout>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import { message } from 'ant-design-vue'
import { smsApi } from '@/api/sms'
import { SendOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons-vue'
import Layout from '@/components/Layout.vue'
import * as echarts from 'echarts'
import type { DashboardStats } from '@/types'
import * as XLSX from 'xlsx'

const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

const stats = ref<DashboardStats>({
  todaySent: 0,
  todayFailed: 0,
  successRate: 0,
  weekTrend: []
})

const loadDashboardData = async () => {
  try {
    const data = await smsApi.getDashboardStats()
    stats.value = data
    updateChart()
  } catch (error) {
    console.error('加载仪表盘数据失败:', error)
    message.error('加载数据失败')
  }
}

const updateChart = () => {
  if (!chartInstance || !stats.value.weekTrend.length) return

  const option: echarts.EChartsOption = {
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: stats.value.weekTrend.map(i => i.date),
      axisLabel: {
        formatter: (value: string) => {
          const d = new Date(value)
          return `${d.getMonth() + 1}/${d.getDate()}`
        }
      }
    },
    yAxis: { type: 'value', name: '发送量（条）' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    series: [
      {
        name: '发送量',
        type: 'line',
        data: stats.value.weekTrend.map(i => i.count),
        smooth: true,
        itemStyle: { color: '#1890ff' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(24,144,255,0.3)' },
            { offset: 1, color: 'rgba(24,144,255,0.1)' }
          ])
        }
      }
    ]
  }

  chartInstance.setOption(option)
}

const exportExcel = () => {
  if (!stats.value.weekTrend.length) {
    message.warning('暂无数据可导出')
    return
  }
  const rows: any[][] = [['日期','发送量']]
  stats.value.weekTrend.forEach(i => {
    const d = new Date(i.date)
    const label = `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`
    rows.push([label, Number(i.count)])
  })
  const ws = XLSX.utils.aoa_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '最近7天')
  XLSX.writeFile(wb, 'week-trend.xlsx')
}

const initChart = () => {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  updateChart()
}

watch(stats, () => {
  updateChart()
})

let timer: number | undefined
const onResize = () => chartInstance && chartInstance.resize()

onMounted(() => {
  loadDashboardData()
  initChart()
  timer = window.setInterval(loadDashboardData, 30000)
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
  window.removeEventListener('resize', onResize)
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})
</script>