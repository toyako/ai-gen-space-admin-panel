// 操作日志相关类型定义

export interface OperationLog {
  id: string
  userId: string
  username: string
  action: string
  module: string
  description: string
  detail?: string
  ip?: string
  userAgent?: string
  status: number
  createdAt: string
}

export interface LogListRequest {
  page?: number
  limit?: number
  userId?: string
  action?: string
  module?: string
  startDate?: string
  endDate?: string
}

export interface LogListResponse {
  list: OperationLog[]
  total: number
  page: number
  limit: number
}

export type LogListResponseData = ApiResponseData<LogListResponse>
