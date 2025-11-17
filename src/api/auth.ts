import { axiosInstance } from '@/utils/request'
import { Configuration } from './configuration'
import { AuthControllerApiFp } from './api'
import type { LoginRequest, LoginResponse, User } from '@/types'
import type { RegisterRequest } from './models/register-request'

const basePath = import.meta.env.VITE_API_BASE_URL || ''
const config = new Configuration({ basePath })
const authFp = AuthControllerApiFp(config)

export const authApi = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    const exec = await authFp.apiAuthLoginPost(data)
    const tokenRes = await exec(axiosInstance, config.basePath)
    const token = (tokenRes as unknown as string) || ''

    let user: User = { id: 0, username: '', role: 'admin', token }
    try {
      const infoExec = await authFp.apiAuthInfoGet()
      const infoRes = await infoExec(axiosInstance, config.basePath)
      const u = infoRes as unknown as { id?: number; username?: string }
      user = {
        id: u?.id ?? 0,
        username: u?.username ?? '',
        role: 'admin',
        token
      }
    } catch {}
    return { user, token }
  },

  async logout(): Promise<void> {
    const exec = await authFp.apiAuthLogoutPost()
    await exec(axiosInstance, config.basePath)
  },

  async getProfile(): Promise<User> {
    const exec = await authFp.apiAuthInfoGet()
    const u = (await exec(axiosInstance, config.basePath)) as unknown as { id?: number; username?: string }
    return {
      id: u?.id ?? 0,
      username: u?.username ?? '',
      role: 'admin',
      token: ''
    }
  },
  async register(data: RegisterRequest): Promise<void> {
    const exec = await authFp.apiAuthRegisterPost(data)
    await exec(axiosInstance, config.basePath)
  }
}