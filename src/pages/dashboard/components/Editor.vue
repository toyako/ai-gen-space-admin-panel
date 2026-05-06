<script lang="ts" setup>
import { useUserStore } from "@/pinia/stores/user";
import {
  CirclePlus,
  Collection,
  Delete,
  Document,
  Edit,
  Refresh,
  RefreshRight,
  Search,
  View,
} from "@element-plus/icons-vue";

const userStore = useUserStore();

// 统计卡片数据（编辑器角色）
const statisticsCards = ref([
  {
    title: "我的文章",
    value: "42",
    icon: markRaw(Document),
    color: "#409EFF",
    change: { value: 5, type: "increase" as const },
  },
  {
    title: "总浏览量",
    value: "128,456",
    icon: markRaw(View),
    color: "#67C23A",
    change: { value: 12.3, type: "increase" as const },
  },
  {
    title: "待审核",
    value: "8",
    icon: markRaw(Collection),
    color: "#E6A23C",
    change: { value: 2, type: "decrease" as const },
  },
]);

// 最近内容数据
interface RecentContent {
  id: string;
  title: string;
  type: "article" | "page" | "post";
  status: "draft" | "published" | "pending" | "rejected";
  views: number;
  updateTime: string;
}

const recentContents = ref<RecentContent[]>([
  {
    id: "CNT-001",
    title: "Vue 3 Composition API 最佳实践",
    type: "article",
    status: "published",
    views: 2345,
    updateTime: "2024-01-15 16:30:25",
  },
  {
    id: "CNT-002",
    title: "TypeScript 高级类型技巧",
    type: "article",
    status: "pending",
    views: 0,
    updateTime: "2024-01-15 14:20:12",
  },
  {
    id: "CNT-003",
    title: "关于我们 - 公司介绍",
    type: "page",
    status: "published",
    views: 892,
    updateTime: "2024-01-14 11:15:33",
  },
  {
    id: "CNT-004",
    title: "Element Plus 表单验证详解",
    type: "article",
    status: "draft",
    views: 0,
    updateTime: "2024-01-14 09:45:08",
  },
  {
    id: "CNT-005",
    title: "2024年技术趋势预测",
    type: "post",
    status: "rejected",
    views: 0,
    updateTime: "2024-01-13 17:05:47",
  },
]);

// 状态映射
const statusMap = {
  draft: { label: "草稿", type: "info" as const },
  published: { label: "已发布", type: "success" as const },
  pending: { label: "待审核", type: "warning" as const },
  rejected: { label: "已拒绝", type: "danger" as const },
};

// 内容类型映射
const typeMap = {
  article: { label: "文章", color: "#409EFF" },
  page: { label: "页面", color: "#67C23A" },
  post: { label: "动态", color: "#E6A23C" },
};

// 快速操作
const quickActions = [
  { label: "写文章", icon: markRaw(Edit), color: "#409EFF" },
  { label: "新建页面", icon: markRaw(Document), color: "#67C23A" },
  { label: "内容管理", icon: markRaw(Collection), color: "#E6A23C" },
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
        :sm="8"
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
                  <Collection />
                </el-icon>
                <el-icon v-else :size="14">
                  <Collection style="transform: rotate(180deg)" />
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
      <!-- 最近内容 -->
      <el-col :xs="24" :lg="16">
        <el-card class="content-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>最近内容</span>
              <div class="header-actions">
                <el-button type="primary" text> 查看全部 </el-button>
              </div>
            </div>
          </template>
          <el-table
            v-loading="loading"
            :data="recentContents"
            style="width: 100%"
          >
            <el-table-column prop="id" label="ID" width="100" />
            <el-table-column prop="title" label="标题" min-width="200">
              <template #default="{ row }">
                <div class="content-title">
                  <el-tag
                    :color="typeMap[row.type].color"
                    effect="dark"
                    size="small"
                    style="border: none"
                  >
                    {{ typeMap[row.type].label }}
                  </el-tag>
                  <span>{{ row.title }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="statusMap[row.status].type" effect="light">
                  {{ statusMap[row.status].label }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="views" label="浏览量" width="100">
              <template #default="{ row }">
                <span>{{ row.views.toLocaleString() }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="updateTime" label="更新时间" width="180" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default>
                <el-button type="primary" text size="small"> 编辑 </el-button>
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

        <!-- 写作提示 -->
        <el-card class="writing-tips-card" shadow="never">
          <template #header>
            <span>写作提示</span>
          </template>
          <div class="writing-tips">
            <div class="tip-item">
              <div class="tip-icon">
                <el-icon :size="16" color="#409EFF">
                  <Edit />
                </el-icon>
              </div>
              <div class="tip-content">
                <div class="tip-title">定期更新内容</div>
                <div class="tip-desc">
                  保持内容的新鲜度有助于提高搜索引擎排名
                </div>
              </div>
            </div>
            <div class="tip-item">
              <div class="tip-icon">
                <el-icon :size="16" color="#67C23A">
                  <Document />
                </el-icon>
              </div>
              <div class="tip-content">
                <div class="tip-title">使用清晰的标题</div>
                <div class="tip-desc">好的标题能吸引更多读者点击阅读</div>
              </div>
            </div>
            <div class="tip-item">
              <div class="tip-icon">
                <el-icon :size="16" color="#E6A23C">
                  <View />
                </el-icon>
              </div>
              <div class="tip-content">
                <div class="tip-title">关注内容质量</div>
                <div class="tip-desc">高质量的内容更容易获得用户认可和分享</div>
              </div>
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
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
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
  .content-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .content-title {
      display: flex;
      align-items: center;
      gap: 8px;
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

  .writing-tips-card {
    .writing-tips {
      .tip-item {
        display: flex;
        gap: 12px;
        padding: 12px 0;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        .tip-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: #f5f7fa;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .tip-content {
          .tip-title {
            font-size: 14px;
            color: #303133;
            font-weight: 500;
            margin-bottom: 4px;
          }

          .tip-desc {
            font-size: 12px;
            color: #909399;
            line-height: 1.4;
          }
        }
      }
    }
  }
}
</style>
