import type * as Dashboard from "./type"
import { request } from "@/http/axios"

/** 获取 Dashboard 数据 */
export function getDashboardDataApi() {
  return request<Dashboard.DashboardResponseData>({
    url: "dashboard",
    method: "get"
  })
}

/** 获取访问量统计 */
export function getVisitDataApi(params?: Dashboard.VisitRequestData) {
  return request<Dashboard.VisitResponseData>({
    url: "dashboard/visits",
    method: "get",
    params
  })
}
