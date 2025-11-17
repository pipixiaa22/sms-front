<template>
  <Layout>
    <a-card title="用户管理">
      <template #extra>
        <a-upload :show-upload-list="false" :before-upload="handleImport">
          <a-button type="primary">导入用户</a-button>
        </a-upload>
        <span style="margin-left:8px;color:#999">支持 .xlsx / .csv，需包含姓名与手机号列</span>
      </template>
      <a-table :columns="columns" :data-source="contacts" row-key="phone">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key==='action'">
            <a-button type="link" danger @click="remove(record.phone)">删除</a-button>
          </template>
        </template>
      </a-table>
    </a-card>
  </Layout>
</template>

<script setup lang="ts">
import Layout from '@/components/Layout.vue'
import { useContactsStore } from '@/stores/contacts'
import { computed } from 'vue'
import * as XLSX from 'xlsx'

const store = useContactsStore()
const contacts = computed(() => store.contacts)

const columns = [
  { title: '姓名', dataIndex: 'name', key: 'name' },
  { title: '手机号', dataIndex: 'phone', key: 'phone' },
  { title: '操作', key: 'action', width: 120 }
]

const remove = (phone: string) => {
  store.removeContact(phone)
}

const handleImport = async (file: File) => {
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (ext === 'csv') {
    const text = await file.text()
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
    const list = lines.map(l => {
      const arr = l.split(',')
      return { name: String(arr[0] || ''), phone: String(arr[1] || '') }
    }).filter(i => i.phone)
    store.addContacts(list)
  } else {
    const data = await file.arrayBuffer()
    const wb = XLSX.read(data)
    if (!wb.SheetNames || wb.SheetNames.length === 0) return false
    const wsName = wb.SheetNames[0] as string
    const ws = wb.Sheets[wsName]!
    const rows = XLSX.utils.sheet_to_json<any>(ws)
    const list = rows.map(r => ({ name: String(r.name || r.姓名 || ''), phone: String(r.phone || r.手机号 || '') })).filter(i => i.phone)
    store.addContacts(list)
  }
  return false
}
</script>