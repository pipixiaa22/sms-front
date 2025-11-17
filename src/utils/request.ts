import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/stores/user'
import type { ApiResponse, LoginResponse, SmsTemplate, SmsRecord, DashboardStats } from '@/types'

const baseURL = 'http://localhost:5173'
const useMock = (import.meta.env.VITE_USE_MOCK || 'true') === 'true'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const MockDB = {
  get<T>(key: string, fallback: T): T {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    try {
      return JSON.parse(raw) as T
    } catch {
      return fallback
    }
  },
  set<T>(key: string, value: T) {
    localStorage.setItem(key, JSON.stringify(value))
  }
};

// 初始化默认模板与记录数据
(() => {
  const initTemplates: SmsTemplate[] = [
    { id: 1, name: '验证码通知', content: '您的验证码是{code}，有效期{ttl}分钟。', variables: ['code', 'ttl'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 2, name: '发货提醒', content: '您购买的{product}已发货，快递单号{orderNo}。', variables: ['product', 'orderNo'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { id: 3, name: '活动邀请', content: '{name}，您已成功报名{event}，开始时间{startTime}。', variables: ['name', 'event', 'startTime'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  ]
  const existing = MockDB.get<SmsTemplate[]>('mock_templates', [])
  if (existing.length === 0) MockDB.set('mock_templates', initTemplates)
  const existingRecords = MockDB.get<SmsRecord[]>('mock_records', [])
  if (!existingRecords) MockDB.set('mock_records', [])
})()

function renderTemplate(content: string, params: Record<string, string>): string {
  let out = content
  Object.entries(params).forEach(([k, v]) => {
    out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), v || `{${k}}`)
  })
  return out
}

class Request {
  private instance: AxiosInstance

  constructor() {
    this.instance = axios.create({
      baseURL,
      timeout: 10000,
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json'
      }
    })

    this.setupInterceptors()
  }

  private setupInterceptors() {
    this.instance.interceptors.request.use(
      (config) => {
        const userStore = useUserStore()
        if (userStore.token) {
          config.headers.Authorization = `Bearer ${userStore.token}`
        }
        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    this.instance.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        const { data } = response
        if (data.code === 0 || data.code === 200) {
          console.log(data.data)
          return data.data
        } else {
          message.error(data.message || '请求失败')
          return Promise.reject(new Error(data.message || '请求失败'))
        }
      },
      (error) => {
        if (error.response?.status === 401) {
          const userStore = useUserStore()
          userStore.logout()
          window.location.href = '/login'
          message.error('登录已过期，请重新登录')
        } else if (error.response?.data?.message) {
          message.error(error.response.data.message)
        } else {
          message.error('网络错误，请稍后重试')
        }
        return Promise.reject(error)
      }
    )
  }

  axios(): AxiosInstance {
    return this.instance
  }

  private async mockHandler(method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, data?: any, config?: AxiosRequestConfig): Promise<any> {
    await delay(250)
    const userStore = useUserStore()

    // AUTH
    if (url === '/auth/login' && method === 'POST') {
      const resp: LoginResponse = {
        token: 'mock-token-123456',
        user: { id: 1, username: data.username || 'mockUser', role: 'admin', token: 'mock-token-123456' }
      }
      return resp
    }
    if (url === '/auth/logout' && method === 'POST') {
      return undefined
    }
    if (url === '/auth/profile' && method === 'GET') {
      return userStore.user || { id: 1, username: 'mockUser', role: 'admin', token: userStore.token }
    }

    // TEMPLATES
    if (url.startsWith('/sms/templates')) {
      const templates = MockDB.get<SmsTemplate[]>('mock_templates', [])
      if (method === 'GET') {
        const page = config?.params?.page || 1
        const pageSize = config?.params?.pageSize || 10
        const keyword = config?.params?.keyword || ''
        const filtered = keyword ? templates.filter((t: SmsTemplate) => t.name.includes(keyword) || t.content.includes(keyword)) : templates
        const start = (page - 1) * pageSize
        const list = filtered.slice(start, start + pageSize)
        return { list, total: filtered.length }
      }
      if (method === 'POST') {
        const nextId = (templates[templates.length - 1]?.id || 0) + 1
        const newT: SmsTemplate = { id: nextId, name: data.name, content: data.content, variables: data.variables || [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
        const updated = [...templates, newT]
        MockDB.set('mock_templates', updated)
        return newT
      }
      if (method === 'PUT') {
        const idMatch = url.match(/\/sms\/templates\/(\d+)/)
        const id = idMatch ? Number(idMatch[1]) : 0
        const updated = templates.map((t: SmsTemplate) => t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t)
        MockDB.set('mock_templates', updated)
        return updated.find((t: SmsTemplate) => t.id === id)
      }
      if (method === 'DELETE') {
        const idMatch = url.match(/\/sms\/templates\/(\d+)/)
        const id = idMatch ? Number(idMatch[1]) : 0
        const updated = templates.filter((t: SmsTemplate) => t.id !== id)
        MockDB.set('mock_templates', updated)
        return undefined
      }
    }

    // SEND SMS
    if (url === '/sms/send' && method === 'POST') {
      const records = MockDB.get<SmsRecord[]>('mock_records', [])
      const templates = MockDB.get<SmsTemplate[]>('mock_templates', [])
      const template = templates.find((t: SmsTemplate) => t.id === data.templateId)
      const now = new Date()
      const newRecords: SmsRecord[] = (data.phones as string[]).map((phone: string, idx: number) => {
        const content = template ? renderTemplate(template.content, data.parameters || {}) : ''
        return {
          id: (records[records.length - 1]?.id || 0) + idx + 1,
          phone,
          templateId: template?.id || 0,
          templateName: template?.name || '',
          content,
          status: Math.random() > 0.1 ? 'success' : 'failed',
          duration: Math.floor(Math.random() * 500) + 100,
          sendTime: now.toISOString(),
          error: ''
        }
      })
      MockDB.set('mock_records', [...records, ...newRecords])
      return undefined
    }

    // RECORDS
    if (url === '/sms/records' && method === 'GET') {
      const records = MockDB.get<SmsRecord[]>('mock_records', [])
      const page = config?.params?.page || 1
      const pageSize = config?.params?.pageSize || 10
      const phone = config?.params?.phone || ''
      const status = config?.params?.status || ''
      const startDate = config?.params?.startDate
      const endDate = config?.params?.endDate

      let filtered = records
      if (phone) filtered = filtered.filter((r: SmsRecord) => r.phone.includes(phone))
      if (status) filtered = filtered.filter((r: SmsRecord) => r.status === status)
      if (startDate && endDate) {
        const s = new Date(startDate).getTime()
        const e = new Date(endDate).getTime()
        filtered = filtered.filter((r: SmsRecord) => {
          const t = new Date(r.sendTime).getTime()
          return t >= s && t <= e
        })
      }

      const start = (page - 1) * pageSize
      const list = filtered.slice(start, start + pageSize)
      return { list, total: filtered.length }
    }

    // DASHBOARD
    if (url === '/sms/dashboard' && method === 'GET') {
      const records = MockDB.get<SmsRecord[]>('mock_records', [])
      const today = new Date()
      const isToday = (d: string) => {
        const dt = new Date(d)
        return dt.getFullYear() === today.getFullYear() && dt.getMonth() === today.getMonth() && dt.getDate() === today.getDate()
      }
      const todayList = records.filter((r: SmsRecord) => isToday(r.sendTime))
      const todaySent = todayList.length
      const todayFailed = todayList.filter((r: SmsRecord) => r.status === 'failed').length
      const successRate = todaySent === 0 ? 0 : Number((((todaySent - todayFailed) / todaySent) * 100).toFixed(2))

      const weekTrend: DashboardStats['weekTrend'] = Array.from({ length: 7 }).map((_, idx) => {
        const d = new Date()
        d.setDate(today.getDate() - (6 - idx))
        const dateStr = d.toISOString()
        const count = records.filter((r: SmsRecord) => {
          const rd = new Date(r.sendTime)
          return rd.getFullYear() === d.getFullYear() && rd.getMonth() === d.getMonth() && rd.getDate() === d.getDate()
        }).length
        return { date: dateStr, count }
      })

      const stats: DashboardStats = { todaySent, todayFailed, successRate, weekTrend }
      return stats
    }

    return undefined
  }

  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    if (useMock) return this.mockHandler('GET', url, undefined, config)
    return this.instance.get(url, config)
  }

  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    if (useMock) return this.mockHandler('POST', url, data, config)
    return this.instance.post(url, data, config)
  }

  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    if (useMock) return this.mockHandler('PUT', url, data, config)
    return this.instance.put(url, data, config)
  }

  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    if (useMock) return this.mockHandler('DELETE', url, undefined, config)
    return this.instance.delete(url, config)
  }
}

export const request = new Request()
export const axiosInstance = request.axios()
export default request