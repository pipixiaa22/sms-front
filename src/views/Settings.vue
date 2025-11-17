<template>
  <Layout>
    <a-row :gutter="16">
      <a-col :span="12">
        <a-card title="用户信息">
          <a-descriptions bordered :column="1">
            <a-descriptions-item label="用户ID">{{ userStore.user?.id }}</a-descriptions-item>
            <a-descriptions-item label="用户名">{{ userStore.user?.username }}</a-descriptions-item>
            <a-descriptions-item label="角色">{{ userStore.user?.role }}</a-descriptions-item>
          </a-descriptions>
        </a-card>
      </a-col>
      <a-col :span="12">
        <a-card title="系统设置">
          <a-form layout="vertical" @finish="handleSave">
            <a-form-item label="默认云服务商" name="vendor" :rules="[{ required: true, message: '请选择云服务商' }]">
              <a-select v-model:value="vendor" placeholder="请选择">
                <a-select-option value="tencent">腾讯云</a-select-option>
                <a-select-option value="aliyun">阿里云</a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="每页数量" name="pageSize" :rules="[{ required: true, message: '请输入每页数量' }]">
              <a-input-number v-model:value="pageSize" :min="5" :max="100" style="width: 100%" />
            </a-form-item>
            <a-form-item label="开启通知" name="notifications">
              <a-switch v-model:checked="notificationsEnabled" />
            </a-form-item>
            <a-form-item>
              <a-button type="primary" html-type="submit">保存设置</a-button>
            </a-form-item>
          </a-form>
        </a-card>
      </a-col>
    </a-row>
  </Layout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { message } from 'ant-design-vue'
import Layout from '@/components/Layout.vue'
import { useUserStore } from '@/stores/user'
import { useSettingsStore } from '@/stores/settings'

const userStore = useUserStore()
const settingsStore = useSettingsStore()

const vendor = ref(settingsStore.defaultVendor)
const pageSize = ref<number>(settingsStore.pageSize)
const notificationsEnabled = ref<boolean>(settingsStore.notificationsEnabled)

const handleSave = () => {
  settingsStore.setDefaultVendor(vendor.value as any)
  settingsStore.setPageSize(pageSize.value)
  settingsStore.setNotificationsEnabled(notificationsEnabled.value)
  message.success('设置已保存')
}
</script>