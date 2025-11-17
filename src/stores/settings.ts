import { defineStore } from 'pinia'
import { ref } from 'vue'

type Vendor = 'tencent' | 'aliyun'

export const useSettingsStore = defineStore('settings', () => {
  const defaultVendor = ref<Vendor>((localStorage.getItem('defaultVendor') as Vendor) || 'tencent')
  const pageSize = ref<number>(Number(localStorage.getItem('pageSize') || 10))
  const notificationsEnabled = ref<boolean>(localStorage.getItem('notificationsEnabled') === 'true')

  const setDefaultVendor = (v: Vendor) => {
    defaultVendor.value = v
    localStorage.setItem('defaultVendor', v)
  }

  const setPageSize = (size: number) => {
    pageSize.value = size
    localStorage.setItem('pageSize', String(size))
  }

  const setNotificationsEnabled = (enabled: boolean) => {
    notificationsEnabled.value = enabled
    localStorage.setItem('notificationsEnabled', String(enabled))
  }

  return {
    defaultVendor,
    pageSize,
    notificationsEnabled,
    setDefaultVendor,
    setPageSize,
    setNotificationsEnabled
  }
})