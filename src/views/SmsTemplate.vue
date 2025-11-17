<template>
  <Layout>
    <a-card title="模板管理">
      <template #extra>
        <a-button type="primary" @click="showAddModal = true">
          <PlusOutlined />
          新增模板
        </a-button>
      </template>

      <a-table
        :columns="columns"
        :data-source="templates"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'variables'">
            <a-space>
              <a-tag v-for="variable in record.variables" :key="variable">
                {{ variable }}
              </a-tag>
            </a-space>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleEdit(record)">
                编辑
              </a-button>
              <a-popconfirm
                title="确定删除此模板？"
                @confirm="handleDelete(record.id)"
              >
                <a-button type="link" size="small" danger>
                  删除
                </a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑模板模态框 -->
    <a-modal
      v-model:open="showAddModal"
      :title="editingTemplate ? '编辑模板' : '新增模板'"
      @ok="handleSave"
      @cancel="handleModalCancel"
      :confirm-loading="saving"
    >
      <a-form
        :model="templateForm"
        :rules="templateRules"
        layout="vertical"
      >
        <a-form-item label="模板名称" name="name">
          <a-input
            v-model:value="templateForm.name"
            placeholder="请输入模板名称"
          />
        </a-form-item>

        <a-form-item label="模板内容" name="content">
          <a-textarea
            v-model:value="templateForm.content"
            placeholder="请输入模板内容，变量用{变量名}表示"
            :rows="4"
            show-count
            :maxlength="500"
          />
        </a-form-item>

        <a-form-item label="变量列表" name="variables">
          <div class="variables-input">
            <a-input
              v-model:value="newVariable"
              placeholder="输入变量名后按回车添加"
              @press-enter="addVariable"
              style="margin-bottom: 8px"
            />
            <a-space wrap>
              <a-tag
                v-for="variable in templateForm.variables"
                :key="variable"
                closable
                @close="removeVariable(variable)"
              >
                {{ variable }}
              </a-tag>
            </a-space>
          </div>
        </a-form-item>

        <a-form-item>
          <div class="preview">
            <h4>预览内容：</h4>
            <div class="preview-content">{{ previewContent }}</div>
          </div>
        </a-form-item>
      </a-form>
    </a-modal>
  </Layout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { message } from 'ant-design-vue'
import { smsApi } from '@/api/sms'
import { PlusOutlined } from '@ant-design/icons-vue'
import Layout from '@/components/Layout.vue'
import type { SmsTemplate } from '@/types'

const loading = ref(false)
const saving = ref(false)
const templates = ref<SmsTemplate[]>([])
const showAddModal = ref(false)
const editingTemplate = ref<SmsTemplate | null>(null)
const newVariable = ref('')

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
    title: '模板ID',
    dataIndex: 'id',
    key: 'id',
    width: 80
  },
  {
    title: '模板名称',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '模板内容',
    dataIndex: 'content',
    key: 'content',
    ellipsis: true
  },
  {
    title: '变量',
    dataIndex: 'variables',
    key: 'variables',
    width: 200
  },
  {
    title: '创建时间',
    dataIndex: 'createdAt',
    key: 'createdAt',
    width: 180,
    customRender: ({ text }: { text: string }) => {
      return new Date(text).toLocaleString('zh-CN')
    }
  },
  {
    title: '操作',
    key: 'action',
    width: 120
  }
]

const templateForm = reactive({
  name: '',
  content: '',
  variables: [] as string[]
})

const templateRules = {
  name: [
    { required: true, message: '请输入模板名称', trigger: 'blur' },
    { min: 2, max: 50, message: '模板名称长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入模板内容', trigger: 'blur' },
    { min: 5, max: 500, message: '模板内容长度在 5 到 500 个字符', trigger: 'blur' }
  ],
  variables: [
    {
      validator: (_: string, value: string[]) => {
        if (value.length === 0) {
          return Promise.resolve()
        }

        // 验证变量是否在内容中存在
        const missingVariables = value.filter(variable =>
          !templateForm.content.includes(`{${variable}}`)
        )

        if (missingVariables.length > 0) {
          return Promise.reject(new Error(`变量 ${missingVariables.join(', ')} 未在模板内容中使用`))
        }

        return Promise.resolve()
      },
      trigger: 'blur'
    }
  ]
}

const previewContent = computed(() => {
  let content = templateForm.content
  templateForm.variables.forEach(variable => {
    content = content.replace(new RegExp(`\\{${variable}\\}`, 'g'), `{${variable}}`)
  })
  return content
})

const loadTemplates = async () => {
  loading.value = true
  try {
    const response = await smsApi.getTemplates({
      page: pagination.current,
      pageSize: pagination.pageSize
    })
    templates.value = response.list
    pagination.total = response.total
  } catch (error) {
    console.error('加载模板失败:', error)
    message.error('加载模板失败')
  } finally {
    loading.value = false
  }
}

const handleTableChange = (newPagination: any) => {
  pagination.current = newPagination.current
  pagination.pageSize = newPagination.pageSize
  loadTemplates()
}

const addVariable = () => {
  const variable = newVariable.value.trim()
  if (variable && !templateForm.variables.includes(variable)) {
    templateForm.variables.push(variable)
    newVariable.value = ''
  }
}

const removeVariable = (variable: string) => {
  const index = templateForm.variables.indexOf(variable)
  if (index > -1) {
    templateForm.variables.splice(index, 1)
  }
}

const handleEdit = (template: SmsTemplate) => {
  editingTemplate.value = template
  templateForm.name = template.name
  templateForm.content = template.content
  templateForm.variables = [...template.variables]
  showAddModal.value = true
}

const handleDelete = async (id: number) => {
  try {
    await smsApi.deleteTemplate(id)
    message.success('删除成功')
    loadTemplates()
  } catch (error) {
    console.error('删除失败:', error)
    message.error('删除失败')
  }
}

const handleSave = async () => {
  try {
    saving.value = true

    if (editingTemplate.value) {
      await smsApi.updateTemplate(editingTemplate.value.id, templateForm)
      message.success('编辑成功')
    } else {
      await smsApi.createTemplate(templateForm)
      message.success('新增成功')
    }

    showAddModal.value = false
    loadTemplates()
  } catch (error) {
    console.error('保存失败:', error)
    message.error('保存失败')
  } finally {
    saving.value = false
  }
}

const handleModalCancel = () => {
  editingTemplate.value = null
  templateForm.name = ''
  templateForm.content = ''
  templateForm.variables = []
  newVariable.value = ''
}

onMounted(() => {
  loadTemplates()
})
</script>

<style scoped>
.variables-input {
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
