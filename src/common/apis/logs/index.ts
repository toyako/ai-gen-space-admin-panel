import type * as Logs from "./type"
import { request } from "@/http/axios"

/** 获取操作日志列表 */
export function getLogListApi(params?: Logs.LogListRequest) {
  return request<Logs.LogListResponseData>({
    url: "logs",
    method: "get",
    params,
  })
}

/** 清理旧日志 */
export function cleanOldLogsApi(days: number = 30) {
  return request({
    url: "logs/clean",
    method: "delete",
    params: { days },
  })
}
