// 通知相关类型定义

export interface Notification {
  id: string
  userId: string
  type: string
  title: string
  content: string
  link?: string
  isRead: number
  createdAt: string
}

export interface NotificationListResponse {
  list: Notification[]
  total: number
  page: number
  limit: number
}

export type NotificationListResponseData = ApiResponseData<NotificationListResponse>
export type UnreadCountResponseData = ApiResponseData<{ count: number }>
