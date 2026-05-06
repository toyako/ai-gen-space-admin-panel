<script lang="ts" setup>
import type { OperationLog } from "@@/apis/logs/type"
import { getLogListApi, cleanOldLogsApi } from "@@/apis/logs"
import { usePagination } from "@@/composables/usePagination"
import { Delete, RefreshRight, Search, Refresh, Timer } from "@element-plus/icons-vue"
import type { FormInstance } from "element-plus"

defineOptions({
  name: "SystemLogs"
})

const loading = ref(false)
const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// 表格数据
const tableData = ref<OperationLog[]>([])

// #region 搜索
const searchFormRef = ref<FormInstance>()
const searchData = reactive({
  username: "",
  action: "",
  module: "",
  dateRange: [] as string[]
})

const actionOptions = [
  { label: "登录", value: "LOGIN" },
  { label: "登出", value: "LOGOUT" },
  { label: "创建", value: "CREATE" },
  { label: "更新", value: "UPDATE" },
  { label: "删除", value: "DELETE" }
]

const moduleOptions = [
  { label: "用户管理", value: "users" },
  { label: "媒体生成", value: "media" },
  { label: "素材库", value: "liblib" },
  { label: "认证", value: "auth" }
]

function handleSearch() {
  paginationData.currentPage === 1 ? getTableData() : (paginationData.currentPage = 1)
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  searchData.dateRange = []
  handleSearch()
}
// #endregion

// #region 数据查询
function getTableData() {
  loading.value = true
  const params: any = {
    page: paginationData.currentPage,
    limit: paginationData.pageSize
  }
  if (searchData.username) params.userId = searchData.username
  if (searchData.action) params.action = searchData.action
  if (searchData.module) params.module = searchData.module
  if (searchData.dateRange?.length === 2) {
    params.startDate = searchData.dateRange[0]
    params.endDate = searchData.dateRange[1]
  }

  getLogListApi(params)
    .then(({ data }) => {
      paginationData.total = data.total
      tableData.value = data.list
    })
    .catch(() => {
      tableData.value = []
    })
    .finally(() => {
      loading.value = false
    })
}

function handleRefresh() {
  getTableData()
}
// #endregion

// #region 清理日志
function handleCleanLogs() {
  ElMessageBox.confirm("确认清理30天前的日志？此操作不可恢复！", "警告", {
    confirmButtonText: "确定清理",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    try {
      const res = await cleanOldLogsApi(30)
      if (res.code === 200) {
        ElMessage.success(res.message)
        getTableData()
      }
    } catch (error: any) {
      ElMessage.error(error.message || "清理失败")
    }
  })
}
// #endregion

// #region 工具函数
function getActionLabel(action: string) {
  const map: Record<string, string> = {
    LOGIN: "登录",
    LOGOUT: "登出",
    CREATE: "创建",
    UPDATE: "更新",
    DELETE: "删除"
  }
  return map[action] || action
}

function getActionType(action: string) {
  const map: Record<string, string> = {
    LOGIN: "success",
    LOGOUT: "info",
    CREATE: "primary",
    UPDATE: "warning",
    DELETE: "danger"
  }
  return map[action] || "info"
}

function getModuleLabel(module: string) {
  const map: Record<string, string> = {
    users: "用户管理",
    media: "媒体生成",
    liblib: "素材库",
    auth: "认证"
  }
  return map[module] || module
}

function getStatusLabel(status: number) {
  return status === 1 ? "成功" : "失败"
}

function getStatusType(status: number) {
  return status === 1 ? "success" : "danger"
}

function formatTime(time: string) {
  if (!time) return "-"
  return new Date(time).toLocaleString("zh-CN")
}
// #endregion

watch([() => paginationData.currentPage, () => paginationData.pageSize], getTableData, { immediate: true })
</script>

<template>
  <div class="app-container">
    <!-- 搜索栏 -->
    <el-card v-loading="loading" shadow="never" class="search-wrapper">
      <el-form ref="searchFormRef" :inline="true" :model="searchData">
        <el-form-item prop="username" label="用户">
          <el-input v-model="searchData.username" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item prop="action" label="操作类型">
          <el-select v-model="searchData.action" placeholder="请选择" clearable>
            <el-option
              v-for="item in actionOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item prop="module" label="模块">
          <el-select v-model="searchData.module" placeholder="请选择" clearable>
            <el-option
              v-for="item in moduleOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item prop="dateRange" label="时间范围">
          <el-date-picker
            v-model="searchData.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="resetSearch">
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格 -->
    <el-card v-loading="loading" shadow="never">
      <div class="toolbar-wrapper">
        <div>
          <el-button type="danger" :icon="Delete" @click="handleCleanLogs">
            清理旧日志
          </el-button>
        </div>
        <div>
          <el-tooltip content="刷新">
            <el-button type="primary" :icon="RefreshRight" circle @click="handleRefresh" />
          </el-tooltip>
        </div>
      </div>

      <div class="table-wrapper">
        <el-table :data="tableData" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" align="center" show-overflow-tooltip />
          <el-table-column prop="username" label="用户" width="100" align="center" />
          <el-table-column prop="action" label="操作类型" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getActionType(row.action)" effect="plain">
                {{ getActionLabel(row.action) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="module" label="模块" width="100" align="center">
            <template #default="{ row }">
              {{ getModuleLabel(row.module) }}
            </template>
          </el-table-column>
          <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
          <el-table-column prop="ip" label="IP地址" width="130" align="center" />
          <el-table-column prop="status" label="状态" width="80" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="plain">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="操作时间" width="180" align="center">
            <template #default="{ row }">
              {{ formatTime(row.createdAt) }}
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pager-wrapper">
        <el-pagination
          background
          :layout="paginationData.layout"
          :page-sizes="paginationData.pageSizes"
          :total="paginationData.total"
          :page-size="paginationData.pageSize"
          :current-page="paginationData.currentPage"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.search-wrapper {
  margin-bottom: 20px;
  :deep(.el-card__body) {
    padding-bottom: 2px;
  }
}

.toolbar-wrapper {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.table-wrapper {
  margin-bottom: 20px;
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}
</style>
