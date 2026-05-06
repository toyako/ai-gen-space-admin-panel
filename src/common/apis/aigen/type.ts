// AI Gen 空间管理后台 API 类型定义

// 认证相关类型
export interface LoginRequestData {
  username: string;
  password: string;
}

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

export type LoginResponseData = ApiResponseData<{
  token: string;
  user: UserInfo;
}>;

export type CurrentUserResponseData = ApiResponseData<UserInfo>;

// Liblib 数据相关类型
export interface AddLiblibDataRequest {
  file: File;
  title?: string;
  style?: string;
}

export interface AddLiblibDataResponse {
  id: string;
  url: string;
  msg: string;
}

export interface LiblibRecord {
  _id: string;
  title: string;
  style?: string;
  image_url: string;
  create_time: number;
}

export interface LiblibListRequest {
  page?: number;
  limit?: number;
}

export interface LiblibListResponse {
  list: LiblibRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type AddLiblibDataResponseData = ApiResponseData<AddLiblibDataResponse>;
export type LiblibListResponseData = ApiResponseData<LiblibListResponse>;
export type LiblibDeleteResponseData = ApiResponseData<null>;

// 媒体生成相关类型
export interface GenerateMediaRequest {
  type: "image" | "music";
  style: string;
  referImage?: File;
  secretKey: string;
}

export interface GenerateMediaResponse {
  recordId: string;
  url: string;
  type: string;
  style: string;
}

export interface MediaRecord {
  _id: string;
  type: string;
  title: string;
  style: string;
  referImage?: string;
  image_url: string;
  url: string;
  clientIP?: string;
  status: string;
  create_time: number;
}

export interface MediaHistoryRequest {
  page?: number;
  limit?: number;
}

export interface MediaHistoryResponse {
  list: MediaRecord[];
  total: number;
  page: number;
  limit: number;
}

export type GenerateMediaResponseData = ApiResponseData<GenerateMediaResponse>;
export type MediaHistoryResponseData = ApiResponseData<MediaHistoryResponse>;

// 通用分页请求
export interface PaginationRequest {
  page?: number;
  limit?: number;
}
