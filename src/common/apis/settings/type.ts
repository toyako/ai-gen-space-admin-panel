// 系统设置相关类型定义

export interface SystemSetting {
  id: string
  key: string
  value: string
  description: string
  type: string
  updatedAt: string
}

export type SettingListResponseData = ApiResponseData<SystemSetting[]>
