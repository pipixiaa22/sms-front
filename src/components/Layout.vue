<template>
  <a-layout style="min-height: 100vh">
    <a-layout-sider v-model:collapsed="collapsed" collapsible>
      <div class="logo">
        <h3 v-if="!collapsed">{{ appTitle }}</h3>
        <span v-else class="logo-mini">{{ appShortTitle }}</span>
      </div>

      <a-menu
        v-model:selectedKeys="selectedKeys"
        theme="dark"
        mode="inline"
        @click="handleMenuClick"
      >
        <a-menu-item key="dashboard">
          <DashboardOutlined />
          <span>仪表盘</span>
        </a-menu-item>
        <a-menu-item key="sms-send">
          <SendOutlined />
          <span>短信发送</span>
        </a-menu-item>
        <a-menu-item key="sms-template">
          <FileTextOutlined />
          <span>模板管理</span>
        </a-menu-item>
        <a-menu-item key="sms-record">
          <HistoryOutlined />
          <span>发送记录</span>
        </a-menu-item>
        <a-menu-item key="users">
          <UserOutlined />
          <span>用户管理</span>
        </a-menu-item>
        <a-menu-item key="settings">
          <SettingOutlined />
          <span>设置</span>
        </a-menu-item>

      </a-menu>
    </a-layout-sider>

    <a-layout>
      <a-layout-header style="background: #fff; padding: 0 24px; display: flex; justify-content: space-between; align-items: center">
        <a-breadcrumb style="margin: 16px 0">
          <a-breadcrumb-item>{{ breadcrumb }}</a-breadcrumb-item>
        </a-breadcrumb>

        <div class="header-right">
          <span style="margin-right: 16px">{{ userStore.user?.username }}</span>
          <a-button type="link" @click="handleLogout">
            <LogoutOutlined />
            退出
          </a-button>
        </div>
      </a-layout-header>

      <a-layout-content style="margin: 24px 16px; padding: 24px; background: #fff; min-height: 280px">
        <slot />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/stores/user'
import { authApi } from '@/api/auth'
import {
  DashboardOutlined,
  SendOutlined,
  FileTextOutlined,
  HistoryOutlined,
  LogoutOutlined,
  SettingOutlined,
  UserOutlined
} from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const appTitle = import.meta.env.VITE_APP_TITLE || '统一短信推送平台'
const appShortTitle = import.meta.env.VITE_APP_SHORT_TITLE || 'SMS'
const collapsed = ref(false)
const selectedKeys = ref(['dashboard'])

const breadcrumb = computed(() => {
  const key = selectedKeys.value[0] || 'dashboard'
  const map: Record<string, string> = {
    'dashboard': '仪表盘',
    'sms-send': '短信发送',
    'sms-template': '模板管理',
    'sms-record': '发送记录',
    'settings': '设置',
    'users': '用户管理'
  }
  return map[key] || '仪表盘'
})

watch(
  () => route.path,
  (path) => {
    const key = path.split('/')[1] || 'dashboard'
    selectedKeys.value = [key]
  },
  { immediate: true }
)

const handleMenuClick = ({ key }: { key: string }) => {
  router.push(`/${key}`)
}

const handleLogout = async () => {
  try {
    await authApi.logout()
    userStore.logout()
    message.success('退出成功')
    router.push('/login')
  } catch (error) {
    console.error('退出失败:', error)
  }
}
</script>

<style scoped>
.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  border-bottom: 1px solid #404040;
}

.logo h3 {
  margin: 0;
  color: white;
  font-size: 16px;
}

.logo-mini {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 1px;
}

.header-right {
  display: flex;
  align-items: center;
}
</style>
