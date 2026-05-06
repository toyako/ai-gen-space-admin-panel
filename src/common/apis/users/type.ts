export interface UserInfo {
  id: string;
  username: string;
  nickname: string;
  email: string;
  role: "admin" | "editor" | "viewer";
  status: "active" | "disabled";
  avatar: string;
  lastLogin: number;
  createdAt: number;
}

export type CurrentUserResponseData = ApiResponseData<UserInfo>;

export interface UserListRequest {
  page?: number;
  limit?: number;
}

export interface UserListResponse {
  list: UserInfo[];
  total: number;
  page: number;
  limit: number;
}

export type UserListResponseData = ApiResponseData<UserListResponse>;
export type UserDetailResponseData = ApiResponseData<UserInfo>;

export interface CreateUserRequest {
  username: string;
  password: string;
  nickname?: string;
  email?: string;
  role?: "admin" | "editor" | "viewer";
  status?: "active" | "disabled";
}

export interface UpdateUserRequest {
  nickname?: string;
  email?: string;
  role?: "admin" | "editor" | "viewer";
  status?: "active" | "disabled";
  avatar?: string;
}

export type UserCreateResponseData = ApiResponseData<UserInfo>;
export type UserUpdateResponseData = ApiResponseData<UserInfo>;
export type UserDeleteResponseData = ApiResponseData<null>;

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export type ChangePasswordResponseData = ApiResponseData<null>;
