<script lang="ts" setup>
import { getMediaHistoryApi } from "@@/apis/aigen";
import { getLiblibListApi } from "@@/apis/aigen";
import type { MediaRecord, LiblibRecord } from "@@/apis/aigen/type";
import {
  MagicStick,
  Picture,
  Headset,
  View,
  Collection,
  DataBoard,
} from "@element-plus/icons-vue";

defineOptions({
  name: "AIGenDashboard",
});

const router = useRouter();

// 统计数据
const stats = reactive({
  liblibTotal: 0,
  mediaTotal: 0,
  imageCount: 0,
  musicCount: 0,
});

// 最近生成记录
const recentMedia = ref<MediaRecord[]>([]);
const recentLiblib = ref<LiblibRecord[]>([]);

const loading = ref(false);

// 获取统计数据
async function fetchStats() {
  loading.value = true;
  try {
    const [liblibRes, mediaRes] = await Promise.all([
      getLiblibListApi({ page: 1, limit: 1 }),
      getMediaHistoryApi({ page: 1, limit: 50 }),
    ]);
    if (liblibRes.code === 200) {
      stats.liblibTotal = liblibRes.data.total;
      recentLiblib.value = liblibRes.data.list;
    }
    if (mediaRes.code === 200) {
      stats.mediaTotal = mediaRes.data.total;
      recentMedia.value = mediaRes.data.list;
      stats.imageCount = mediaRes.data.list.filter(
        (r) => r.type === "image",
      ).length;
      stats.musicCount = mediaRes.data.list.filter(
        (r) => r.type === "music",
      ).length;
    }
  } catch (error) {
    console.error("获取统计数据失败:", error);
  } finally {
    loading.value = false;
  }
}

// 统计卡片
const statCards = computed(() => [
  {
    title: "素材库总数",
    value: stats.liblibTotal,
    icon: markRaw(Collection),
    color: "#409EFF",
    route: "/aigen/liblib",
  },
  {
    title: "生成总数",
    value: stats.mediaTotal,
    icon: markRaw(MagicStick),
    color: "#67C23A",
    route: "/aigen/media",
  },
  {
    title: "图像生成",
    value: stats.imageCount,
    icon: markRaw(Picture),
    color: "#E6A23C",
    route: "/aigen/media",
  },
  {
    title: "音乐生成",
    value: stats.musicCount,
    icon: markRaw(Headset),
    color: "#F56C6C",
    route: "/aigen/media",
  },
]);

// 格式化时间
function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleString("zh-CN");
}

// 跳转到对应页面
function navigateTo(route: string) {
  router.push(route);
}

onMounted(() => {
  fetchStats();
});
</script>

<template>
  <div v-loading="loading" class="app-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col v-for="(card, index) in statCards" :key="index" :xs="12" :sm="6">
        <el-card
          class="stat-card"
          shadow="hover"
          @click="navigateTo(card.route)"
        >
          <div class="stat-content">
            <div
              class="stat-icon"
              :style="{ backgroundColor: card.color + '20', color: card.color }"
            >
              <el-icon :size="28">
                <component :is="card.icon" />
              </el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ card.value }}</div>
              <div class="stat-title">{{ card.title }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷操作 -->
    <el-row :gutter="20" class="quick-actions">
      <el-col :xs="24" :sm="12">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>快捷操作</span>
            </div>
          </template>
          <div class="action-grid">
            <div class="action-item" @click="navigateTo('/aigen/media')">
              <div
                class="action-icon"
                style="background: #409eff20; color: #409eff"
              >
                <el-icon :size="24"><Picture /></el-icon>
              </div>
              <span>AI 图像生成</span>
            </div>
            <div class="action-item" @click="navigateTo('/aigen/media')">
              <div
                class="action-icon"
                style="background: #67c23a20; color: #67c23a"
              >
                <el-icon :size="24"><Headset /></el-icon>
              </div>
              <span>AI 音乐生成</span>
            </div>
            <div class="action-item" @click="navigateTo('/aigen/liblib')">
              <div
                class="action-icon"
                style="background: #e6a23c20; color: #e6a23c"
              >
                <el-icon :size="24"><Collection /></el-icon>
              </div>
              <span>素材库管理</span>
            </div>
            <div class="action-item" @click="navigateTo('/aigen/liblib')">
              <div
                class="action-icon"
                style="background: #f56c6c20; color: #f56c6c"
              >
                <el-icon :size="24"><DataBoard /></el-icon>
              </div>
              <span>上传素材</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 最近生成 -->
      <el-col :xs="24" :sm="12">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>最近生成</span>
              <el-button
                type="primary"
                text
                @click="navigateTo('/aigen/media')"
              >
                查看全部
              </el-button>
            </div>
          </template>
          <div v-if="recentMedia.length === 0" class="empty-tip">
            <el-empty description="暂无生成记录" :image-size="60" />
          </div>
          <div v-else class="recent-list">
            <div
              v-for="item in recentMedia.slice(0, 5)"
              :key="item._id"
              class="recent-item"
            >
              <div class="recent-icon">
                <el-icon
                  :size="18"
                  :color="item.type === 'image' ? '#409EFF' : '#67C23A'"
                >
                  <component :is="item.type === 'image' ? Picture : Headset" />
                </el-icon>
              </div>
              <div class="recent-info">
                <div class="recent-title">{{ item.title || item.style }}</div>
                <div class="recent-time">
                  {{ formatTime(item.create_time) }}
                </div>
              </div>
              <el-tag
                :type="item.status === 'success' ? 'success' : 'info'"
                size="small"
              >
                {{ item.type === "image" ? "图像" : "音乐" }}
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近素材 -->
    <el-card shadow="never" class="recent-liblib">
      <template #header>
        <div class="card-header">
          <span>最近素材</span>
          <el-button type="primary" text @click="navigateTo('/aigen/liblib')">
            查看全部
          </el-button>
        </div>
      </template>
      <div v-if="recentLiblib.length === 0" class="empty-tip">
        <el-empty description="暂无素材数据" :image-size="60" />
      </div>
      <el-row v-else :gutter="16">
        <el-col
          v-for="item in recentLiblib.slice(0, 4)"
          :key="item._id"
          :xs="12"
          :sm="6"
        >
          <div class="liblib-card">
            <el-image
              :src="item.image_url"
              fit="cover"
              class="liblib-image"
              :preview-src-list="[item.image_url]"
            >
              <template #error>
                <div class="image-error">
                  <el-icon :size="24"><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <div class="liblib-info">
              <div class="liblib-title">{{ item.title || "未命名" }}</div>
              <div v-if="item.style" class="liblib-style">
                <el-tag size="small" type="info">{{ item.style }}</el-tag>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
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
    .stat-value {
      font-size: 28px;
      font-weight: 700;
      color: #303133;
    }

    .stat-title {
      font-size: 13px;
      color: #909399;
      margin-top: 4px;
    }
  }
}

.quick-actions {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 12px;
  border-radius: 8px;
  background: #f5f7fa;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #e4e7ed;
    transform: translateY(-2px);
  }

  .action-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  span {
    font-size: 13px;
    color: #606266;
  }
}

.recent-list {
  .recent-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }
  }

  .recent-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: #f5f7fa;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .recent-info {
    flex: 1;

    .recent-title {
      font-size: 14px;
      color: #303133;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .recent-time {
      font-size: 12px;
      color: #909399;
      margin-top: 2px;
    }
  }
}

.recent-liblib {
  .liblib-card {
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #e4e7ed;
    transition: all 0.2s ease;

    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    }
  }

  .liblib-image {
    width: 100%;
    height: 140px;
    display: block;
  }

  .liblib-info {
    padding: 10px;

    .liblib-title {
      font-size: 13px;
      color: #303133;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .liblib-style {
      margin-top: 6px;
    }
  }

  .image-error {
    width: 100%;
    height: 140px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f7fa;
    color: #c0c4cc;
  }
}

.empty-tip {
  padding: 20px 0;
}
</style>
