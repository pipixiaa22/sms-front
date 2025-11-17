<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h1>{{ appTitle }}</h1>
        <p>统一短信推送平台</p>
      </div>
      
      <a-form
        :model="formState"
        :rules="rules"
        @finish="handleLogin"
        layout="vertical"
        class="login-form"
      >
        <a-form-item label="用户名" name="username">
          <a-input
            v-model:value="formState.username"
            placeholder="请输入用户名"
            size="large"
            :disabled="loading"
          >
            <template #prefix>
              <UserOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item label="密码" name="password">
          <a-input-password
            v-model:value="formState.password"
            placeholder="请输入密码"
            size="large"
            :disabled="loading"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            html-type="submit"
            size="large"
            block
            :loading="loading"
          >
            登录
          </a-button>
        </a-form-item>
        <a-form-item>
          <a-button type="link" block @click="showRegister = true">注册账号</a-button>
        </a-form-item>
      </a-form>
      <a-modal v-model:open="showRegister" title="注册账号" :confirm-loading="regLoading" @ok="submitRegister">
        <a-form :model="regForm" :rules="regRules" layout="vertical">
          <a-form-item label="用户名" name="username">
            <a-input v-model:value="regForm.username" placeholder="请输入用户名" />
          </a-form-item>
          <a-form-item label="手机号" name="phone">
            <a-input v-model:value="regForm.phone" placeholder="请输入手机号" />
          </a-form-item>
          <a-form-item label="邮箱" name="email">
            <a-input v-model:value="regForm.email" placeholder="请输入邮箱（可选）" />
          </a-form-item>
          <a-form-item label="密码" name="password">
            <a-input-password v-model:value="regForm.password" placeholder="请输入密码" />
          </a-form-item>
          <a-form-item label="确认密码" name="confirmPassword">
            <a-input-password v-model:value="regForm.confirmPassword" placeholder="请再次输入密码" />
          </a-form-item>
        </a-form>
      </a-modal>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { useUserStore } from '@/stores/user'
import { authApi } from '@/api/auth'
import type { LoginRequest } from '@/types'
import type { RegisterRequest } from '@/api/models/register-request'

const router = useRouter()
const userStore = useUserStore()

const appTitle = import.meta.env.VITE_APP_TITLE || '统一短信推送平台'
const loading = ref(false)

const formState = reactive<LoginRequest>({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  try {
    loading.value = true
    const response = await authApi.login(formState)
    userStore.login(response.user, response.token)
    message.success('登录成功')
    router.push('/dashboard')
  } catch (error) {
    console.error('登录失败:', error)
  } finally {
    loading.value = false
  }
}

const showRegister = ref(false)
const regLoading = ref(false)
const regForm = reactive<RegisterRequest & { confirmPassword: string }>({
  username: '',
  phone: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const regRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度 3-20', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度 6-20', trigger: 'blur' }
  ],
  confirmPassword: [
    {
      validator: (_: any, value: string) => {
        if (value !== regForm.password) return Promise.reject(new Error('两次输入的密码不一致'))
        return Promise.resolve()
      },
      trigger: 'blur'
    }
  ]
}

const submitRegister = async () => {
  try {
    regLoading.value = true
    await authApi.register({ username: regForm.username, phone: regForm.phone, email: regForm.email, password: regForm.password })
    message.success('注册成功，请登录')
    showRegister.value = false
    router.push('/login')
  } catch (e) {
    console.error('注册失败', e)
  } finally {
    regLoading.value = false
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.login-header p {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.login-form {
  width: 100%;
}
</style>