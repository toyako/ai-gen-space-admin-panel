/** 统计卡片数据 */
export interface DashboardCardData {
  title: string
  value: string | number
  icon: string
  color: string
  change?: {
    value: number
    type: "increase" | "decrease"
  }
}

/** 访问量数据 */
export interface VisitData {
  date: string
  value: number
}

/** 订单统计 */
export interface OrderStats {
  status: string
  count: number
  amount: number
}

/** 热销商品 */
export interface HotProduct {
  id: number
  name: string
  sales: number
  amount: number
  image?: string
}

/** 最近订单 */
export interface RecentOrder {
  id: string
  customer: string
  product: string
  amount: number
  status: "pending" | "processing" | "completed" | "cancelled"
  createTime: string
}

/** Dashboard 响应数据 */
export interface DashboardData {
  cards: DashboardCardData[]
  visits: VisitData[]
  orders: OrderStats[]
  hotProducts: HotProduct[]
  recentOrders: RecentOrder[]
}

export type DashboardResponseData = ApiResponseData<DashboardData>

/** 访问量统计请求参数 */
export interface VisitRequestData {
  startDate?: string
  endDate?: string
}

export type VisitResponseData = ApiResponseData<VisitData[]>
