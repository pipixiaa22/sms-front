<template>
  <Layout>
    <a-card title="短信发送">
      <a-form
        :model="formState"
        :rules="rules"
        @finish="handleSend"
        layout="vertical"
      >
        <a-form-item label="手机号" name="phones">
          <a-textarea
            v-model:value="formState.phones"
            placeholder="请输入手机号，多个手机号用逗号分隔"
            :rows="3"
            :maxlength="500"
            show-count
          />
          <div style="margin-top: 8px">
            <a-upload :show-upload-list="false" :before-upload="handleImportPhones">
              <a-button>导入手机号文件</a-button>
            </a-upload>
            <span style="margin-left:8px;color:#999">支持 .xlsx / .csv</span>
          </div>
        </a-form-item>

        <a-form-item label="短信模板" name="templateId">
          <a-select
            v-model:value="formState.templateId"
            placeholder="请选择短信模板"
            @change="handleTemplateChange"
          >
            <a-select-option
              v-for="template in templates"
              :key="template.id"
              :value="template.id"
            >
              {{ template.name }}
            </a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item label="云服务商" name="vendor">
          <a-select v-model:value="formState.vendor" placeholder="请选择云服务商">
            <a-select-option value="tencent">腾讯云</a-select-option>
            <a-select-option value="aliyun">阿里云</a-select-option>
          </a-select>
        </a-form-item>

        <a-form-item label="选择用户" name="users">
          <a-select
            mode="multiple"
            v-model:value="selectedPhones"
            placeholder="选择已导入用户"
            :options="contactOptions"
            @change="handleUsersChange"
          />
        </a-form-item>

        <a-form-item
          v-if="selectedTemplate && selectedTemplate.variables.length > 0"
          label="模板参数"
        >
          <div class="template-params">
            <a-form-item
              v-for="variable in selectedTemplate.variables"
              :key="variable"
              :name="['parameters', variable]"
              :label="variable"
              :rules="[{ required: true, message: `请输入${variable}` }]"
            >
              <a-input
                v-model:value="formState.parameters[variable]"
                :placeholder="`请输入${variable}`"
              />
            </a-form-item>
          </div>
        </a-form-item>

        <a-form-item>
          <div class="preview" v-if="selectedTemplate">
            <h4>预览内容：</h4>
            <div class="preview-content">{{ previewContent }}</div>
          </div>
        </a-form-item>

        <a-form-item>
          <a-space>
            <a-button type="primary" html-type="submit" :loading="loading">
              发送短信
            </a-button>
            <a-button @click="handleReset">重置</a-button>
          </a-space>
        </a-form-item>
      </a-form>
    </a-card>
  </Layout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Modal, message } from 'ant-design-vue'
import { smsApi } from '@/api/sms'
import Layout from '@/components/Layout.vue'
import type { SmsTemplate, SendSmsRequest } from '@/types'
import { useSettingsStore } from '@/stores/settings'
import * as XLSX from 'xlsx'
import { useContactsStore } from '@/stores/contacts'

const loading = ref(false)
const templates = ref<SmsTemplate[]>([])
const selectedTemplate = ref<SmsTemplate | null>(null)

const formState = reactive<{
  phones: string
  templateId: number
  parameters: Record<string, string>
  vendor: 'tencent' | 'aliyun' | ''
}>({
  phones: '',
  templateId: 0,
  parameters: {},
  vendor: ''
})

const rules = {
  phones: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    {
      validator: (_: any, value: string) => {
        if (!value) return Promise.resolve()
        const phones = value.split(',').map(phone => phone.trim())
        const phoneRegex = /^1[3-9]\d{9}$/
        const invalidPhones = phones.filter(phone => !phoneRegex.test(phone))

        if (invalidPhones.length > 0) {
          return Promise.reject(new Error(`手机号格式错误: ${invalidPhones.join(', ')}`))
        }
        return Promise.resolve()
      },
      trigger: 'blur'
    }
  ],
  templateId: [
    { required: true, message: '请选择短信模板', trigger: 'change' }
  ],
  vendor: [
    { required: true, message: '请选择云服务商', trigger: 'change' }
  ]
}

const previewContent = computed(() => {
  if (!selectedTemplate.value) return ''

  let content = selectedTemplate.value.content
  Object.entries(formState.parameters).forEach(([key, value]) => {
    content = content.replace(new RegExp(`\\{${key}\\}`, 'g'), value || `{${key}}`)
  })

  return content
})

const settingsStore = useSettingsStore()
const contactsStore = useContactsStore()
const selectedPhones = ref<string[]>([])
const contactOptions = computed(() => contactsStore.contacts.map(c => ({ label: `${c.name}(${c.phone})`, value: c.phone })))

const loadTemplates = async () => {
  try {
    const response = await smsApi.getTemplates()
    console.log(response)
    templates.value = response.list
  } catch (error) {
    console.error('加载模板失败:', error)
    message.error('加载模板失败')
  }
}

const handleTemplateChange = (templateId: number) => {
  const template = templates.value.find(t => t.id === templateId)
  selectedTemplate.value = template || null
  formState.parameters = {}

  if (template) {
    template.variables.forEach(variable => {
      formState.parameters[variable] = ''
    })
  }
}

const handleSend = async () => {
  Modal.confirm({
    title: '确认发送',
    content: `确认向 ${formState.phones.split(',').length} 个手机号发送短信？`,
    onOk: async () => {
      try {
        loading.value = true
        const phones = formState.phones.split(',').map(phone => phone.trim())

        await smsApi.sendSms({
          phones,
          templateId: formState.templateId,
          parameters: formState.parameters,
          vendor: formState.vendor
        } as SendSmsRequest)

        message.success('短信发送成功')
        handleReset()
      } catch (error) {
        console.error('发送失败:', error)
      } finally {
        loading.value = false
      }
    }
  })
}

const handleReset = () => {
  formState.phones = ''
  formState.templateId = 0
  formState.parameters = {}
  selectedTemplate.value = null
  formState.vendor = settingsStore.defaultVendor
}

const handleImportPhones = async (file: File) => {
  try {
    const ext = file.name.split('.').pop()?.toLowerCase()
    if (ext === 'csv') {
      const text = await file.text()
      const lines = text.split(/\r?\n/).map((l: string) => l.trim()).filter(Boolean) as string[]
      const phones = lines.map((l: string) => ((l.split(',')[0] ?? '').trim())).filter(Boolean)
    mergePhones(phones)
    } else {
      const data = await file.arrayBuffer()
      const wb = XLSX.read(data)
      if (!wb.SheetNames || wb.SheetNames.length === 0) throw new Error('无有效工作表')
      const wsName = wb.SheetNames[0] as string
      const ws = wb.Sheets[wsName]!
      const rows = XLSX.utils.sheet_to_json<any>(ws, { header: 1 }) as any[]
      const phones = rows.map(r => String(r[0] || '').trim()).filter(Boolean)
      mergePhones(phones)
    }
    message.success('导入成功')
  } catch (e) {
    message.error('导入失败')
  }
  return false
}

const mergePhones = (phones: string[]) => {
  const existing = formState.phones ? formState.phones.split(',').map(p => p.trim()).filter(Boolean) : []
  const set = new Set([...existing, ...phones])
  formState.phones = Array.from(set).join(',')
}

const handleUsersChange = (values: string[]) => {
  selectedPhones.value = values
  mergePhones(values)
}

onMounted(() => {
  loadTemplates()
  formState.vendor = settingsStore.defaultVendor
})
</script>

<style scoped>
.template-params {
  background: #fafafa;
  padding: 16px;
  border-radius: 4px;
}

.preview {
  background: #f0f8ff;
  padding: 16px;
  border-radius: 4px;
  border: 1px solid #91d5ff;
}

.preview h4 {
  margin: 0 0 8px 0;
  color: #1890ff;
}

.preview-content {
  background: white;
  padding: 12px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.5;
}
</style>
