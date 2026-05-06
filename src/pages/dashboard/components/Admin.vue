<script lang="ts" setup>
import { useUserStore } from "@/pinia/stores/user";
import {
  CirclePlus,
  Delete,
  Download,
  Money,
  Refresh,
  RefreshRight,
  Search,
  ShoppingCart,
  TrendCharts,
  User,
  View,
} from "@element-plus/icons-vue";
import type { RecentOrder } from "@@/apis/dashboard/type";

const userStore = useUserStore();

// 统计卡片数据
const statisticsCards = ref([
  {
    title: "总用户数",
    value: "12,846",
    icon: markRaw(User),
    color: "#409EFF",
    change: { value: 12.5, type: "increase" as const },
  },
  {
    title: "总销售额",
    value: "¥ 892,350",
    icon: markRaw(Money),
    color: "#67C23A",
    change: { value: 8.2, type: "increase" as const },
  },
  {
    title: "总订单数",
    value: "34,672",
    icon: markRaw(ShoppingCart),
    color: "#E6A23C",
    change: { value: 3.1, type: "decrease" as const },
  },
  {
    title: "访问量",
    value: "98,456",
    icon: markRaw(View),
    color: "#F56C6C",
    change: { value: 15.7, type: "increase" as const },
  },
]);

// 最近订单数据
const recentOrders = ref<RecentOrder[]>([
  {
    id: "ORD-2024-001",
    customer: "张三",
    product: "iPhone 15 Pro Max",
    amount: 9999,
    status: "completed",
    createTime: "2024-01-15 14:30:25",
  },
  {
    id: "ORD-2024-002",
    customer: "李四",
    product: "MacBook Pro 14英寸",
    amount: 14999,
    status: "processing",
    createTime: "2024-01-15 13:45:12",
  },
  {
    id: "ORD-2024-003",
    customer: "王五",
    product: "AirPods Pro 2",
    amount: 1899,
    status: "pending",
    createTime: "2024-01-15 12:20:08",
  },
  {
    id: "ORD-2024-004",
    customer: "赵六",
    product: "iPad Air 5",
    amount: 4799,
    status: "completed",
    createTime: "2024-01-15 11:15:33",
  },
  {
    id: "ORD-2024-005",
    customer: "钱七",
    product: "Apple Watch Series 9",
    amount: 2999,
    status: "cancelled",
    createTime: "2024-01-15 10:05:47",
  },
]);

// 状态映射
const statusMap = {
  pending: { label: "待处理", type: "warning" as const },
  processing: { label: "处理中", type: "primary" as const },
  completed: { label: "已完成", type: "success" as const },
  cancelled: { label: "已取消", type: "danger" as const },
};

// 快速操作
const quickActions = [
  { label: "添加用户", icon: markRaw(CirclePlus), color: "#409EFF" },
  { label: "查看报表", icon: markRaw(TrendCharts), color: "#67C23A" },
  { label: "导出数据", icon: markRaw(Download), color: "#E6A23C" },
  { label: "刷新数据", icon: markRaw(Refresh), color: "#F56C6C" },
];

// 加载状态
const loading = ref(false);

// 模拟刷新数据
function handleRefresh() {
  loading.value = true;
  setTimeout(() => {
    loading.value = false;
    ElMessage.success("数据已刷新");
  }, 1000);
}
</script>

<template>
  <div class="app-container">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <div class="welcome-info">
        <h2>欢迎回来，{{ userStore.username }}</h2>
        <p>
          今天是
          {{
            new Date().toLocaleDateString("zh-CN", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })
          }}
        </p>
      </div>
      <div class="welcome-actions">
        <el-button type="primary" :icon="RefreshRight" @click="handleRefresh">
          刷新数据
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="statistics-cards">
      <el-col
        v-for="(card, index) in statisticsCards"
        :key="index"
        :xs="24"
        :sm="12"
        :lg="6"
      >
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div
              class="stat-icon"
              :style="{ backgroundColor: card.color + '20', color: card.color }"
            >
              <el-icon :size="24">
                <component :is="card.icon" />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-title">{{ card.title }}</div>
              <div class="stat-value">{{ card.value }}</div>
              <div
                v-if="card.change"
                class="stat-change"
                :class="card.change.type"
              >
                <el-icon v-if="card.change.type === 'increase'" :size="14">
                  <TrendCharts />
                </el-icon>
                <el-icon v-else :size="14">
                  <TrendCharts style="transform: rotate(180deg)" />
                </el-icon>
                <span>{{ card.change.value }}%</span>
                <span class="change-label">较上周</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 内容区域 -->
    <el-row :gutter="20" class="content-section">
      <!-- 最近订单 -->
      <el-col :xs="24" :lg="16">
        <el-card class="orders-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>最近订单</span>
              <div class="header-actions">
                <el-button type="primary" text> 查看全部 </el-button>
              </div>
            </div>
          </template>
          <el-table
            v-loading="loading"
            :data="recentOrders"
            style="width: 100%"
          >
            <el-table-column prop="id" label="订单号" width="140" />
            <el-table-column prop="customer" label="客户" width="100" />
            <el-table-column prop="product" label="产品" min-width="150" />
            <el-table-column prop="amount" label="金额" width="120">
              <template #default="{ row }">
                <span class="amount">¥ {{ row.amount.toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="statusMap[row.status].type" effect="light">
                  {{ statusMap[row.status].label }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default>
                <el-button type="primary" text size="small"> 详情 </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <!-- 快速操作 -->
      <el-col :xs="24" :lg="8">
        <el-card class="quick-actions-card" shadow="never">
          <template #header>
            <span>快速操作</span>
          </template>
          <div class="quick-actions-grid">
            <div
              v-for="(action, index) in quickActions"
              :key="index"
              class="action-item"
              @click="action.label === '刷新数据' && handleRefresh()"
            >
              <div
                class="action-icon"
                :style="{
                  backgroundColor: action.color + '20',
                  color: action.color,
                }"
              >
                <el-icon :size="20">
                  <component :is="action.icon" />
                </el-icon>
              </div>
              <span class="action-label">{{ action.label }}</span>
            </div>
          </div>
        </el-card>

        <!-- 系统信息 -->
        <el-card class="system-info-card" shadow="never">
          <template #header>
            <span>系统信息</span>
          </template>
          <div class="system-info">
            <div class="info-item">
              <span class="info-label">系统版本</span>
              <span class="info-value">v5.1.0</span>
            </div>
            <div class="info-item">
              <span class="info-label">Vue 版本</span>
              <span class="info-value">3.5.27</span>
            </div>
            <div class="info-item">
              <span class="info-label">Element Plus</span>
              <span class="info-value">2.13.1</span>
            </div>
            <div class="info-item">
              <span class="info-label">最后登录</span>
              <span class="info-value">{{ new Date().toLocaleString() }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  color: white;

  .welcome-info {
    h2 {
      margin: 0 0 8px 0;
      font-size: 24px;
      font-weight: 600;
    }

    p {
      margin: 0;
      font-size: 14px;
      opacity: 0.9;
    }
  }
}

.statistics-cards {
  margin-bottom: 24px;

  .stat-card {
    height: 100%;
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
    }

    .stat-content {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-info {
      flex: 1;

      .stat-title {
        font-size: 14px;
        color: #909399;
        margin-bottom: 8px;
      }

      .stat-value {
        font-size: 24px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 8px;
      }

      .stat-change {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;

        &.increase {
          color: #67c23a;
        }

        &.decrease {
          color: #f56c6c;
        }

        .change-label {
          color: #909399;
          margin-left: 4px;
        }
      }
    }
  }
}

.content-section {
  .orders-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .amount {
      font-weight: 600;
      color: #303133;
    }
  }

  .quick-actions-card {
    margin-bottom: 20px;

    .quick-actions-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
    }

    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 16px;
      border-radius: 8px;
      background: #f5f7fa;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: #e4e7ed;
        transform: translateY(-2px);
      }

      .action-icon {
        width: 40px;
        height: 40px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .action-label {
        font-size: 12px;
        color: #606266;
        text-align: center;
      }
    }
  }

  .system-info-card {
    .system-info {
      .info-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .info-label {
          font-size: 14px;
          color: #909399;
        }

        .info-value {
          font-size: 14px;
          color: #303133;
          font-weight: 500;
        }
      }
    }
  }
}
</style>
