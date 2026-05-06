import type * as Users from "./type";
import { request } from "@/http/axios";

/** 获取当前登录用户详情 */
export function getCurrentUserApi() {
  return request<Users.CurrentUserResponseData>({
    url: "users/me",
    method: "get",
  });
}

/** 获取用户列表 */
export function getUserListApi(params?: Users.UserListRequest) {
  return request<Users.UserListResponseData>({
    url: "users",
    method: "get",
    params,
  });
}

/** 获取用户详情 */
export function getUserDetailApi(id: string) {
  return request<Users.UserDetailResponseData>({
    url: `users/${id}`,
    method: "get",
  });
}

/** 创建用户 */
export function createUserApi(data: Users.CreateUserRequest) {
  return request<Users.UserCreateResponseData>({
    url: "users",
    method: "post",
    data,
  });
}

/** 更新用户 */
export function updateUserApi(id: string, data: Users.UpdateUserRequest) {
  return request<Users.UserUpdateResponseData>({
    url: `users/${id}`,
    method: "put",
    data,
  });
}

/** 删除用户 */
export function deleteUserApi(id: string) {
  return request<Users.UserDeleteResponseData>({
    url: `users/${id}`,
    method: "delete",
  });
}

/** 修改密码 */
export function changePasswordApi(data: Users.ChangePasswordRequest) {
  return request<Users.ChangePasswordResponseData>({
    url: "users/password/change",
    method: "put",
    data,
  });
}
