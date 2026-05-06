import type * as Settings from "./type"
import { request } from "@/http/axios"

/** 获取所有设置 */
export function getSettingsApi() {
  return request<Settings.SettingListResponseData>({
    url: "settings",
    method: "get",
  })
}

/** 更新单个设置 */
export function updateSettingApi(key: string, value: string) {
  return request({
    url: `settings/${key}`,
    method: "put",
    data: { value },
  })
}

/** 批量更新设置 */
export function batchUpdateSettingsApi(data: { key: string; value: string }[]) {
  return request({
    url: "settings",
    method: "put",
    data,
  })
}
