<script lang="ts" setup>
import type { CreateUserRequest, UpdateUserRequest, UserInfo } from "@@/apis/users/type"
import { getUserListApi, createUserApi, updateUserApi, deleteUserApi } from "@@/apis/users"
import { usePagination } from "@@/composables/usePagination"
import { CirclePlus, Delete, RefreshRight, Search, Refresh, Edit } from "@element-plus/icons-vue"
import type { FormInstance, FormRules } from "element-plus"
import { cloneDeep } from "lodash-es"

defineOptions({
  name: "SystemUsers"
})

const loading = ref(false)
const { paginationData, handleCurrentChange, handleSizeChange } = usePagination()

// 表格数据
const tableData = ref<UserInfo[]>([])

// #region 搜索
const searchFormRef = ref<FormInstance>()
const searchData = reactive({
  username: ""
})

function handleSearch() {
  paginationData.currentPage === 1 ? getTableData() : (paginationData.currentPage = 1)
}

function resetSearch() {
  searchFormRef.value?.resetFields()
  handleSearch()
}
// #endregion

// #region 增/改
const dialogVisible = ref(false)
const formRef = ref<FormInstance>()
const isEdit = ref(false)
const editingId = ref("")

const DEFAULT_FORM_DATA: CreateUserRequest = {
  username: "",
  password: "",
  nickname: "",
  email: "",
  role: "viewer",
  status: "active"
}

const formData = ref<CreateUserRequest>({ ...DEFAULT_FORM_DATA })

const formRules: FormRules = {
  username: [
    { required: true, trigger: "blur", message: "请输入用户名" },
    { min: 3, max: 20, message: "用户名长度在 3 到 20 个字符", trigger: "blur" }
  ],
  password: [
    { required: true, trigger: "blur", message: "请输入密码" },
    { min: 6, max: 16, message: "密码长度在 6 到 16 个字符", trigger: "blur" }
  ]
}

const roleOptions = [
  { label: "管理员", value: "admin" },
  { label: "编辑者", value: "editor" },
  { label: "访客", value: "viewer" }
]

const statusOptions = [
  { label: "启用", value: "active" },
  { label: "禁用", value: "disabled" }
]

function openAddDialog() {
  isEdit.value = false
  editingId.value = ""
  formData.value = { ...DEFAULT_FORM_DATA }
  dialogVisible.value = true
}

function handleEdit(row: UserInfo) {
  isEdit.value = true
  editingId.value = row.id
  formData.value = {
    username: row.username,
    password: "",
    nickname: row.nickname,
    email: row.email,
    role: row.role,
    status: row.status
  }
  dialogVisible.value = true
}

function handleCreateOrUpdate() {
  formRef.value?.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      if (isEdit.value) {
        // 更新
        const updateData: UpdateUserRequest = {
          nickname: formData.value.nickname,
          email: formData.value.email,
          role: formData.value.role,
          status: formData.value.status
        }
        const res = await updateUserApi(editingId.value, updateData)
        if (res.code === 200) {
          ElMessage.success("更新成功")
          dialogVisible.value = false
          getTableData()
        } else {
          ElMessage.error(res.message || "更新失败")
        }
      } else {
        // 创建
        const res = await createUserApi(formData.value)
        if (res.code === 200) {
          ElMessage.success("创建成功")
          dialogVisible.value = false
          getTableData()
        } else {
          ElMessage.error(res.message || "创建失败")
        }
      }
    } catch (error: any) {
      ElMessage.error(error.message || "操作失败")
    } finally {
      loading.value = false
    }
  })
}

function resetForm() {
  formRef.value?.clearValidate()
  formData.value = { ...DEFAULT_FORM_DATA }
}
// #endregion

// #region 删
function handleDelete(row: UserInfo) {
  ElMessageBox.confirm(`确认删除用户「${row.username}」？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    try {
      const res = await deleteUserApi(row.id)
      if (res.code === 200) {
        ElMessage.success("删除成功")
        getTableData()
      } else {
        ElMessage.error(res.message || "删除失败")
      }
    } catch (error: any) {
      ElMessage.error(error.message || "删除失败")
    }
  })
}
// #endregion

// #region 查
function getTableData() {
  loading.value = true
  getUserListApi({
    page: paginationData.currentPage,
    limit: paginationData.pageSize
  })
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

function getRoleLabel(role: string) {
  const map: Record<string, string> = {
    admin: "管理员",
    editor: "编辑者",
    viewer: "访客"
  }
  return map[role] || role
}

function getRoleType(role: string) {
  const map: Record<string, string> = {
    admin: "danger",
    editor: "warning",
    viewer: "info"
  }
  return map[role] || "info"
}

function getStatusLabel(status: string) {
  return status === "active" ? "启用" : "禁用"
}

function getStatusType(status: string) {
  return status === "active" ? "success" : "danger"
}

function formatTime(timestamp: number) {
  if (!timestamp) return "-"
  return new Date(timestamp).toLocaleString("zh-CN")
}
// #endregion

watch([() => paginationData.currentPage, () => paginationData.pageSize], getTableData, { immediate: true })
</script>

<template>
  <div class="app-container">
    <!-- 搜索栏 -->
    <el-card v-loading="loading" shadow="never" class="search-wrapper">
      <el-form ref="searchFormRef" :inline="true" :model="searchData">
        <el-form-item prop="username" label="用户名">
          <el-input v-model="searchData.username" placeholder="请输入" />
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
          <el-button type="primary" :icon="CirclePlus" @click="openAddDialog">
            新增用户
          </el-button>
        </div>
        <div>
          <el-tooltip content="刷新">
            <el-button type="primary" :icon="RefreshRight" circle @click="getTableData" />
          </el-tooltip>
        </div>
      </div>

      <div class="table-wrapper">
        <el-table :data="tableData" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" align="center" />
          <el-table-column prop="username" label="用户名" width="120" align="center" />
          <el-table-column prop="nickname" label="昵称" width="120" align="center" />
          <el-table-column prop="email" label="邮箱" min-width="180" show-overflow-tooltip />
          <el-table-column prop="role" label="角色" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getRoleType(row.role)" effect="plain">
                {{ getRoleLabel(row.role) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="80" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="plain">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="lastLogin" label="最后登录" width="180" align="center">
            <template #default="{ row }">
              {{ formatTime(row.lastLogin) }}
            </template>
          </el-table-column>
          <el-table-column fixed="right" label="操作" width="150" align="center">
            <template #default="{ row }">
              <el-button type="primary" text bg size="small" @click="handleEdit(row)">
                编辑
              </el-button>
              <el-button type="danger" text bg size="small" @click="handleDelete(row)">
                删除
              </el-button>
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

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑用户' : '新增用户'"
      width="500px"
      @closed="resetForm"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="isEdit ? {} : formRules"
        label-width="80px"
        label-position="left"
      >
        <el-form-item prop="username" label="用户名">
          <el-input
            v-model="formData.username"
            placeholder="请输入用户名"
            :disabled="isEdit"
          />
        </el-form-item>
        <el-form-item v-if="!isEdit" prop="password" label="密码">
          <el-input
            v-model="formData.password"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>
        <el-form-item prop="nickname" label="昵称">
          <el-input v-model="formData.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item prop="email" label="邮箱">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item prop="role" label="角色">
          <el-select v-model="formData.role" placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="item in roleOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item prop="status" label="状态">
          <el-radio-group v-model="formData.status">
            <el-radio v-for="item in statusOptions" :key="item.value" :value="item.value">
              {{ item.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleCreateOrUpdate">
          确认
        </el-button>
      </template>
    </el-dialog>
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
