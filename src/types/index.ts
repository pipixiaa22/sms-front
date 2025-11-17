export interface User {
  id: number
  username: string
  role: string
  token: string
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  user: User
  token: string
}

export interface SmsTemplate {
  id: number
  name: string
  content: string
  variables: string[]
  createdAt: string
  updatedAt: string
}

export interface SmsRecord {
  id: number
  phone: string
  templateId: number
  templateName: string
  content: string
  status: 'success' | 'failed' | 'pending'
  duration: number
  sendTime: string
  error?: string
}

export interface SendSmsRequest {
  phones: string[]
  templateId: number
  parameters: Record<string, string>
  vendor?: 'tencent' | 'aliyun'
}

export interface DashboardStats {
  todaySent: number
  todayFailed: number
  successRate: number
  weekTrend: Array<{
    date: string
    count: number
  }>
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}