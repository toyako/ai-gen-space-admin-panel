import type * as AIGen from "./type";
import { request } from "@/http/axios";

// 认证接口
export function loginApi(data: AIGen.LoginRequestData) {
  return request<AIGen.LoginResponseData>({
    url: "auth/login",
    method: "post",
    data,
  });
}

export function getCurrentUserApi() {
  return request<AIGen.CurrentUserResponseData>({
    url: "auth/me",
    method: "get",
  });
}

// Liblib 数据接口
export function addLiblibDataApi(data: AIGen.AddLiblibDataRequest) {
  const formData = new FormData();
  formData.append("file", data.file);
  if (data.title) formData.append("title", data.title);
  if (data.style) formData.append("style", data.style);
  return request<AIGen.AddLiblibDataResponseData>({
    url: "liblib/add",
    method: "post",
    data: formData,
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export function getLiblibListApi(params?: AIGen.LiblibListRequest) {
  return request<AIGen.LiblibListResponseData>({
    url: "liblib/list",
    method: "get",
    params,
  });
}

export function deleteLiblibDataApi(id: string) {
  return request<AIGen.LiblibDeleteResponseData>({
    url: `liblib/${id}`,
    method: "delete",
  });
}

// 媒体生成接口
export function generateMediaApi(data: AIGen.GenerateMediaRequest) {
  const formData = new FormData();
  formData.append("type", data.type);
  formData.append("style", data.style);
  formData.append("secretKey", data.secretKey);
  if (data.referImage) formData.append("referImage", data.referImage);
  return request<AIGen.GenerateMediaResponseData>({
    url: "media/generate",
    method: "post",
    data: formData,
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export function getMediaHistoryApi(params?: AIGen.MediaHistoryRequest) {
  return request<AIGen.MediaHistoryResponseData>({
    url: "media/history",
    method: "get",
    params,
  });
}

// Dashboard 仪表盘接口
export function getDashboardDataApi() {
  return request({
    url: "dashboard",
    method: "get",
  });
}

export function getVisitDataApi(params?: {
  startDate?: string;
  endDate?: string;
}) {
  return request({
    url: "dashboard/visits",
    method: "get",
    params,
  });
}
