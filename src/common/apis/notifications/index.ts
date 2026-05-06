import type * as Notifications from "./type"
import { request } from "@/http/axios"

/** 获取用户通知列表 */
export function getNotificationsApi(userId: string, params?: { page?: number; limit?: number; isRead?: number }) {
  return request<Notifications.NotificationListResponseData>({
    url: `notifications/user/${userId}`,
    method: "get",
    params,
  })
}

/** 获取未读通知数量 */
export function getUnreadCountApi(userId: string) {
  return request<Notifications.UnreadCountResponseData>({
    url: `notifications/unread/${userId}`,
    method: "get",
  })
}

/** 标记通知为已读 */
export function markAsReadApi(id: string) {
  return request({
    url: `notifications/read/${id}`,
    method: "put",
  })
}

/** 标记所有通知为已读 */
export function markAllAsReadApi(userId: string) {
  return request({
    url: `notifications/read-all/${userId}`,
    method: "put",
  })
}

/** 删除通知 */
export function deleteNotificationApi(id: string) {
  return request({
    url: `notifications/${id}`,
    method: "delete",
  })
}
