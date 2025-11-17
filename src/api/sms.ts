import request, { axiosInstance } from '@/utils/request'
import { Configuration } from './configuration'
import { SmsControllerApiFp } from './api'
import type { SmsTemplate, SmsRecord as AppSmsRecord, SendSmsRequest, DashboardStats } from '@/types'
import type { SmsTemplateDto, SmsQueryRequest, SmsRecord, ResponseResultPageSmsRecord, ResponseResultListSmsTemplateDto, SmsInitRequest, TemplateResponse } from './models'

const basePath = import.meta.env.VITE_API_BASE_URL || ''
const config = new Configuration({ basePath })
const smsFp = SmsControllerApiFp(config)

export const smsApi = {
  async getTemplates(_params?: { page?: number; pageSize?: number; keyword?: string }): Promise<{ list: SmsTemplate[]; total: number }> {
    const exec = await smsFp.apiSmsTemplatesGet()
    const res = await exec(axiosInstance, config.basePath)
    const tpl = res as unknown as TemplateResponse
    const listRaw = tpl.list as SmsTemplateDto[]
    const list = (listRaw || []).map((t: SmsTemplateDto) => ({
      id: t.id ?? 0,
      name: t.name || '',
      content: t.content || '',
      variables: t.variables || [],
      createdAt: t.createAt || '',
      updatedAt: t.updateAt || ''
    }))
    return { list, total: list.length }
  },

  async sendSms(data: SendSmsRequest): Promise<void> {
    const exec = await smsFp.apiSmsSendPost({
      phones: data.phones,
      templateId: String(data.templateId),
      parameters: data.parameters,
      vendor: data.vendor
    } as SmsInitRequest)
    await exec(axiosInstance, config.basePath)
  },

  async getRecords(params?: { page?: number; pageSize?: number; phone?: string; status?: string }): Promise<{ list: AppSmsRecord[]; total: number }> {
    const payload: SmsQueryRequest = {
      phoneNumber: params?.phone || '',
      pageNum: params?.page || 1,
      pageSize: params?.pageSize || 10,
      status: params?.status || ''
    }
    const exec = await smsFp.apiSmsRecordsPost(payload)
    const res = await exec(axiosInstance, config.basePath)
    const page = res as unknown as { records?: SmsRecord[]; total?: number }
    const records: SmsRecord[] = page?.records || []
    const list: AppSmsRecord[] = records.map(r => ({
      id: 0,
      phone: r.smsAddress || '',
      templateId: Number(r.templateId || 0),
      templateName: '',
      content: r.content || '',
      status: (r.status || 'SUCCESS').toLowerCase() as any,
      duration: 0,
      sendTime: r.createTime || '',
      error: ''
    }))
    return { list, total: page?.total || list.length }
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const exec = await smsFp.apiSmsDashboardGet()
    const res = await exec(axiosInstance, config.basePath)
    return res as unknown as DashboardStats
  }
  ,
  async createTemplate(data: Omit<SmsTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<SmsTemplate> {
    const resp = await request.post('/sms/templates', data)
    return resp
  },
  async updateTemplate(id: number, data: Partial<SmsTemplate>): Promise<SmsTemplate> {
    const resp = await request.put(`/sms/templates/${id}`, data)
    return resp
  },
  async deleteTemplate(id: number): Promise<void> {
    await request.delete(`/sms/templates/${id}`)
  }
}
