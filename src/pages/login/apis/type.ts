export interface LoginRequestData {
  /** 用户名 */
  username: string
  /** 密码 */
  password: string
}

export type LoginResponseData = ApiResponseData<{
  token: string
  user: {
    id: string
    username: string
    nickname: string
    email: string
    role: "admin" | "editor" | "viewer"
    status: "active" | "disabled"
    avatar: string
    lastLogin: number
    createdAt: number
  }
}>
