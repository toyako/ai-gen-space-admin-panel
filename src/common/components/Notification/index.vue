<script lang="ts" setup>
import type { Notification } from "@@/apis/notifications/type"
import { getNotificationsApi, markAsReadApi, markAllAsReadApi, deleteNotificationApi } from "@@/apis/notifications"
import { Bell, Check, Delete } from "@element-plus/icons-vue"

defineOptions({
  name: "NotificationList"
})

const props = defineProps<{
  userId: string
}>()

const emit = defineEmits<{
  (e: "update:unread", count: number): void
}>()

const loading = ref(false)
const notifications = ref<Notification[]>([])
const unreadCount = ref(0)

// 获取通知列表
async function fetchNotifications() {
  loading.value = true
  try {
    const res = await getNotificationsApi(props.userId, { limit: 20 })
    if (res.code === 200) {
      notifications.value = res.data.list
    }
  } catch (error) {
    console.error("获取通知失败:", error)
  } finally {
    loading.value = false
  }
}

// 获取未读数量
async function fetchUnreadCount() {
  try {
    const res = await getUnreadCountApi(props.userId)
    if (res.code === 200) {
      unreadCount.value = res.data.count
      emit("update:unread", res.data.count)
    }
  } catch (error) {
    console.error("获取未读数量失败:", error)
  }
}

// 标记已读
async function handleMarkAsRead(id: string) {
  try {
    await markAsReadApi(id)
    await fetchNotifications()
    await fetchUnreadCount()
  } catch (error) {
    console.error("标记已读失败:", error)
  }
}

// 全部标记已读
async function handleMarkAllAsRead() {
  try {
    await markAllAsReadApi(props.userId)
    await fetchNotifications()
    await fetchUnreadCount()
  } catch (error) {
    console.error("全部标记已读失败:", error)
  }
}

// 删除通知
async function handleDelete(id: string) {
  try {
    await deleteNotificationApi(id)
    await fetchNotifications()
    await fetchUnreadCount()
  } catch (error) {
    console.error("删除通知失败:", error)
  }
}

// 格式化时间
function formatTime(time: string) {
  if (!time) return ""
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  if (diff < 60000) return "刚刚"
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  return date.toLocaleDateString("zh-CN")
}

// 初始化
onMounted(() => {
  fetchNotifications()
  fetchUnreadCount()
})

defineExpose({
  refresh: fetchNotifications,
  refreshCount: fetchUnreadCount
})
</script>

<template>
  <div class="notification-list">
    <div class="notification-header">
      <span class="title">通知</span>
      <el-button type="primary" text size="small" @click="handleMarkAllAsRead">
        全部已读
      </el-button>
    </div>

    <el-scrollbar height="400px">
      <div v-loading="loading" class="notification-content">
        <div v-if="notifications.length === 0" class="empty-tip">
          <el-empty description="暂无通知" :image-size="60" />
        </div>
        <div
          v-for="item in notifications"
          :key="item.id"
          class="notification-item"
          :class="{ unread: item.isRead === 0 }"
        >
          <div class="item-icon">
            <el-icon :size="20">
              <Bell />
            </el-icon>
          </div>
          <div class="item-content">
            <div class="item-title">{{ item.title }}</div>
            <div class="item-desc">{{ item.content }}</div>
            <div class="item-time">{{ formatTime(item.createdAt) }}</div>
          </div>
          <div class="item-actions">
            <el-button
              v-if="item.isRead === 0"
              type="primary"
              text
              size="small"
              :icon="Check"
              @click="handleMarkAsRead(item.id)"
            />
            <el-button
              type="danger"
              text
              size="small"
              :icon="Delete"
              @click="handleDelete(item.id)"
            />
          </div>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<style lang="scss" scoped>
.notification-list {
  width: 100%;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;

  .title {
    font-size: 16px;
    font-weight: 600;
  }
}

.notification-content {
  min-height: 200px;
}

.notification-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #f5f5f5;
  transition: background-color 0.2s;

  &:hover {
    background-color: #f9f9f9;
  }

  &.unread {
    background-color: #f0f7ff;
  }

  .item-icon {
    flex-shrink: 0;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #e6f7ff;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #1890ff;
  }

  .item-content {
    flex: 1;
    min-width: 0;

    .item-title {
      font-size: 14px;
      font-weight: 500;
      color: #303133;
      margin-bottom: 4px;
    }

    .item-desc {
      font-size: 13px;
      color: #606266;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .item-time {
      font-size: 12px;
      color: #909399;
      margin-top: 4px;
    }
  }

  .item-actions {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

.empty-tip {
  padding: 40px 0;
}
</style>
