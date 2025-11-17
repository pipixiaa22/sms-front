<template>
  <Layout>
    <a-card title="发送记录">
      <template #extra>
        <a-space>
          <a-range-picker v-model:value="dateRange" @change="handleSearch" />
          <a-select
            v-model:value="searchStatus"
            placeholder="选择状态"
            style="width: 120px"
            allow-clear
            @change="handleSearch"
          >
            <a-select-option value="">全部</a-select-option>
            <a-select-option value="success">成功</a-select-option>
            <a-select-option value="failed">失败</a-select-option>
            <a-select-option value="pending">待发送</a-select-option>
          </a-select>
          <a-input-search
            v-model:value="searchPhone"
            placeholder="搜索手机号"
            style="width: 200px"
            @search="handleSearch"
            allow-clear
          />
          <a-button type="primary" @click="handleSearch">
            <SearchOutlined />
            搜索
          </a-button>
          <a-button @click="handleReset">重置</a-button>
          <a-switch v-model:checked="failedOnly" @change="toggleFailedOnly" />
          <span>仅失败</span>
        </a-space>
      </template>

      <a-table
        :columns="columns"
        :data-source="records"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ getStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'duration'">
            {{ record.duration }}ms
          </template>
          <template v-else-if="column.key === 'sendTime'">
            {{ new Date(record.sendTime).toLocaleString('zh-CN') }}
          </template>
          <template v-else-if="column.key === 'content'">
            <a-tooltip :title="record.content">
              <span class="content-cell">{{ record.content }}</span>
            </a-tooltip>
          </template>
          <template v-else-if="column.key === 'error' && record.error">
            <a-tooltip :title="record.error">
              <span class="error-cell">{{ record.error }}</span>
            </a-tooltip>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button type="link" size="small" @click="openResend(record)" :disabled="record.status !== 'failed'">
              重新发送
            </a-button>
          </template>
        </template>
      </a-table>
    </a-card>
    <a-modal
      v-model:open="resendModalOpen"
      title="失败重发"
      :confirm-loading="resendLoading"
      @ok="confirmResend"
      @cancel="cancelResend"
    >
      <a-form :model="resendForm" layout="vertical">
        <a-form-item label="手机号">
          <a-input v-model:value="resendForm.phone" disabled />
        </a-form-item>
        <a-form-item label="短信模板" name="templateId">
          <a-select v-model:value="resendForm.templateId" placeholder="请选择短信模板" @change="onTemplateChange">
            <a-select-option v-for="t in templates" :key="t.id" :value="t.id">{{ t.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <template v-if="selectedTemplate && selectedTemplate.variables.length">
          <a-form-item label="模板参数">
            <div class="template-params">
              <a-form-item v-for="v in selectedTemplate.variables" :key="v" :label="v">
                <a-input v-model:value="resendForm.parameters[v]" :placeholder="`请输入${v}`" />
              </a-form-item>
            </div>
          </a-form-item>
        </template>
        <a-form-item label="云服务商">
          <a-select v-model:value="resendForm.vendor" placeholder="请选择云服务商">
            <a-select-option value="tencent">腾讯云</a-select-option>
            <a-select-option value="aliyun">阿里云</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="预览">
          <div class="preview-content">{{ previewContent }}</div>
        </a-form-item>
      </a-form>
    </a-modal>
  </Layout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import type { Dayjs } from 'dayjs'
import { smsApi } from '@/api/sms'
import { SearchOutlined } from '@ant-design/icons-vue'
import Layout from '@/components/Layout.vue'
import type { SmsRecord, SmsTemplate, SendSmsRequest } from '@/types'
import { useSettingsStore } from '@/stores/settings'

const loading = ref(false)
const records = ref<SmsRecord[]>([])
const searchPhone = ref('')
const searchStatus = ref('')
const dateRange = ref<[Dayjs, Dayjs]>()
const failedOnly = ref(false)

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`
})

const columns = [
  {
    title: '记录ID',
    dataIndex: 'id',
    key: 'id',
    width: 80
  },
  {
    title: '手机号',
    dataIndex: 'phone',
    key: 'phone',
    width: 120
  },
  {
    title: '模板名称',
    dataIndex: 'templateName',
    key: 'templateName',
    width: 120
  },
  {
    title: '发送内容',
    dataIndex: 'content',
    key: 'content',
    ellipsis: true
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80
  },
  {
    title: '耗时',
    dataIndex: 'duration',
    key: 'duration',
    width: 100
  },
  {
    title: '发送时间',
    dataIndex: 'sendTime',
    key: 'sendTime',
    width: 180
  },
  {
    title: '错误信息',
    dataIndex: 'error',
    key: 'error',
    width: 150,
    ellipsis: true
  },
  {
    title: '操作',
    key: 'action',
    width: 120
  }
]

const getStatusColor = (status: string) => {
  const colorMap: Record<string, string> = {
    success: 'green',
    failed: 'red',
    pending: 'orange'
  }
  return colorMap[status] || 'default'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    success: '成功',
    failed: '失败',
    pending: '待发送'
  }
  return textMap[status] || status
}

const loadRecords = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.current,
      pageSize: pagination.pageSize
    }

    if (searchPhone.value) {
      params.phone = searchPhone.value
    }

    if (searchStatus.value) {
      params.status = searchStatus.value
    }

    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0].format('YYYY-MM-DD')
      params.endDate = dateRange.value[1].format('YYYY-MM-DD')
    }
    console.log(params)
    const response = await smsApi.getRecords(params)
    records.value = response.list
    pagination.total = response.total
  } catch (error) {
    console.error('加载记录失败:', error)
    message.error('加载记录失败')
  } finally {
    loading.value = false
  }
}

const handleTableChange = (newPagination: any) => {
  pagination.current = newPagination.current
  pagination.pageSize = newPagination.pageSize
  loadRecords()
}

const handleSearch = () => {
  pagination.current = 1
  loadRecords()
}

const handleReset = () => {
  searchPhone.value = ''
  searchStatus.value = ''
  dateRange.value = undefined
  pagination.current = 1
  loadRecords()
}

const toggleFailedOnly = (checked: boolean) => {
  searchStatus.value = checked ? 'failed' : ''
  handleSearch()
}

const resendModalOpen = ref(false)
const resendLoading = ref(false)
const templates = ref<SmsTemplate[]>([])
const selectedTemplate = ref<SmsTemplate | null>(null)
const settingsStore = useSettingsStore()
const resendForm = reactive<{ phone: string; templateId: number; parameters: Record<string, string>; vendor: 'tencent' | 'aliyun' | ''}>({
  phone: '',
  templateId: 0,
  parameters: {},
  vendor: settingsStore.defaultVendor
})

const previewContent = computed(() => {
  if (!selectedTemplate.value) return ''
  let content = selectedTemplate.value.content
  Object.entries(resendForm.parameters).forEach(([k, v]) => {
    content = content.replace(new RegExp(`\\{${k}\\}`, 'g'), v || `{${k}}`)
  })
  return content
})

const loadTemplates = async () => {
  try {
    const res = await smsApi.getTemplates()
    templates.value = res.list
  } catch (e) {
    message.error('加载模板失败')
  }
}

const onTemplateChange = (id: number) => {
  const t = templates.value.find(x => x.id === id) || null
  selectedTemplate.value = t
  resendForm.parameters = {}
  if (t) t.variables.forEach(v => resendForm.parameters[v] = '')
}

const openResend = async (record: SmsRecord) => {
  await loadTemplates()
  resendForm.phone = record.phone
  resendForm.vendor = settingsStore.defaultVendor
  if (record.templateId) {
    resendForm.templateId = record.templateId
    onTemplateChange(record.templateId)
  } else {
    resendForm.templateId = 0
    selectedTemplate.value = null
    resendForm.parameters = {}
  }
  resendModalOpen.value = true
}

const confirmResend = async () => {
  try {
    resendLoading.value = true
    await smsApi.sendSms({
      phones: [resendForm.phone],
      templateId: resendForm.templateId,
      parameters: resendForm.parameters,
      vendor: resendForm.vendor
    } as SendSmsRequest)
    message.success('重发成功')
    resendModalOpen.value = false
    handleSearch()
  } catch (e) {
    console.error(e)
  } finally {
    resendLoading.value = false
  }
}

const cancelResend = () => {
  resendModalOpen.value = false
}

onMounted(() => {
  loadRecords()
})
</script>

<style scoped>
.content-cell,
.error-cell {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
}

.error-cell {
  color: #ff4d4f;
}
.template-params {
  background: #fafafa;
  padding: 12px;
  border-radius: 4px;
}
.preview-content {
  background: #fff;
  padding: 12px;
  border: 1px solid #f0f0f0;
  border-radius: 4px;
}
</style>
