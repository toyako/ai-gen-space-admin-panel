<script lang="ts" setup>
import type { UpdateUserRequest, ChangePasswordRequest } from "@@/apis/users/type"
import { getCurrentUserApi, updateUserApi, changePasswordApi } from "@@/apis/users"
import { useUserStore } from "@/pinia/stores/user"
import { User, Lock, Message, Edit } from "@element-plus/icons-vue"
import type { FormInstance, FormRules } from "element-plus"

defineOptions({
  name: "SystemProfile"
})

const userStore = useUserStore()

// #region 个人信息
const profileLoading = ref(false)
const profileFormRef = ref<FormInstance>()
const isEditing = ref(false)

const profileData = reactive({
  id: "",
  username: "",
  nickname: "",
  email: "",
  role: "" as string,
  status: "" as string,
  avatar: "",
  lastLogin: 0,
  createdAt: 0
})

async function fetchProfile() {
  profileLoading.value = true
  try {
    const res = await getCurrentUserApi()
    if (res.code === 200) {
      Object.assign(profileData, res.data)
    }
  } catch (error) {
    console.error("获取用户信息失败:", error)
  } finally {
    profileLoading.value = false
  }
}

function handleEditProfile() {
  isEditing.value = true
}

async function handleSaveProfile() {
  profileLoading.value = true
  try {
    const updateData: UpdateUserRequest = {
      nickname: profileData.nickname,
      email: profileData.email
    }
    const res = await updateUserApi(profileData.id, updateData)
    if (res.code === 200) {
      ElMessage.success("保存成功")
      isEditing.value = false
      // 更新 store 中的用户名
      userStore.username = profileData.nickname || profileData.username
    } else {
      ElMessage.error(res.message || "保存失败")
    }
  } catch (error: any) {
    ElMessage.error(error.message || "保存失败")
  } finally {
    profileLoading.value = false
  }
}

function handleCancelEdit() {
  isEditing.value = false
  fetchProfile()
}
// #endregion

// #region 修改密码
const passwordLoading = ref(false)
const passwordFormRef = ref<FormInstance>()

const passwordForm = reactive<ChangePasswordRequest>({
  oldPassword: "",
  newPassword: ""
})

const confirmPassword = ref("")

const passwordRules: FormRules = {
  oldPassword: [
    { required: true, trigger: "blur", message: "请输入原密码" }
  ],
  newPassword: [
    { required: true, trigger: "blur", message: "请输入新密码" },
    { min: 6, max: 16, message: "密码长度在 6 到 16 个字符", trigger: "blur" }
  ]
}

const validateConfirmPassword = (_rule: any, value: string, callback: any) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error("两次输入的密码不一致"))
  } else {
    callback()
  }
}

const confirmPasswordRules: FormRules = {
  required: true,
  trigger: "blur",
  message: "请确认新密码",
  validator: validateConfirmPassword
}

function handleChangePassword() {
  passwordFormRef.value?.validate(async (valid) => {
    if (!valid) return

    passwordLoading.value = true
    try {
      const res = await changePasswordApi(passwordForm)
      if (res.code === 200) {
        ElMessage.success("密码修改成功")
        passwordForm.oldPassword = ""
        passwordForm.newPassword = ""
        confirmPassword.value = ""
        passwordFormRef.value?.resetFields()
      } else {
        ElMessage.error(res.message || "修改密码失败")
      }
    } catch (error: any) {
      ElMessage.error(error.message || "修改密码失败")
    } finally {
      passwordLoading.value = false
    }
  })
}

function resetPasswordForm() {
  passwordFormRef.value?.resetFields()
  passwordForm.oldPassword = ""
  passwordForm.newPassword = ""
  confirmPassword.value = ""
}
// #endregion

// 工具函数
function getRoleLabel(role: string) {
  const map: Record<string, string> = {
    admin: "管理员",
    editor: "编辑者",
    viewer: "访客"
  }
  return map[role] || role
}

function getStatusLabel(status: string) {
  return status === "active" ? "正常" : "已禁用"
}

function formatTime(timestamp: number) {
  if (!timestamp) return "-"
  return new Date(timestamp).toLocaleString("zh-CN")
}

onMounted(() => {
  fetchProfile()
})
</script>

<template>
  <div class="app-container">
    <el-row :gutter="20">
      <!-- 左侧：个人信息卡片 -->
      <el-col :xs="24" :lg="10">
        <el-card v-loading="profileLoading" shadow="never" class="profile-card">
          <template #header>
            <div class="card-header">
              <span>个人信息</span>
              <el-button
                v-if="!isEditing"
                type="primary"
                text
                :icon="Edit"
                @click="handleEditProfile"
              >
                编辑
              </el-button>
              <div v-else>
                <el-button type="primary" size="small" @click="handleSaveProfile" :loading="profileLoading">
                  保存
                </el-button>
                <el-button size="small" @click="handleCancelEdit">
                  取消
                </el-button>
              </div>
            </div>
          </template>

          <div class="profile-content">
            <div class="avatar-section">
              <el-avatar :size="80" :icon="User" />
              <div class="user-name">{{ profileData.nickname || profileData.username }}</div>
              <el-tag type="primary" effect="plain">{{ getRoleLabel(profileData.role) }}</el-tag>
            </div>

            <el-divider />

            <el-descriptions :column="1" border size="default">
              <el-descriptions-item label="用户名">
                {{ profileData.username }}
              </el-descriptions-item>
              <el-descriptions-item label="昵称">
                <template v-if="isEditing">
                  <el-input v-model="profileData.nickname" placeholder="请输入昵称" size="small" />
                </template>
                <template v-else>
                  {{ profileData.nickname || "-" }}
                </template>
              </el-descriptions-item>
              <el-descriptions-item label="邮箱">
                <template v-if="isEditing">
                  <el-input v-model="profileData.email" placeholder="请输入邮箱" size="small" />
                </template>
                <template v-else>
                  {{ profileData.email || "-" }}
                </template>
              </el-descriptions-item>
              <el-descriptions-item label="角色">
                <el-tag type="info" effect="plain">{{ getRoleLabel(profileData.role) }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="状态">
                <el-tag :type="profileData.status === 'active' ? 'success' : 'danger'" effect="plain">
                  {{ getStatusLabel(profileData.status) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="最后登录">
                {{ formatTime(profileData.lastLogin) }}
              </el-descriptions-item>
              <el-descriptions-item label="注册时间">
                {{ formatTime(profileData.createdAt) }}
              </el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：修改密码 -->
      <el-col :xs="24" :lg="14">
        <el-card shadow="never" class="password-card">
          <template #header>
            <div class="card-header">
              <el-icon :size="18"><Lock /></el-icon>
              <span>修改密码</span>
            </div>
          </template>

          <el-form
            ref="passwordFormRef"
            :model="passwordForm"
            :rules="passwordRules"
            label-width="100px"
            label-position="left"
            style="max-width: 480px"
          >
            <el-form-item prop="oldPassword" label="原密码">
              <el-input
                v-model="passwordForm.oldPassword"
                type="password"
                placeholder="请输入原密码"
                show-password
              />
            </el-form-item>
            <el-form-item prop="newPassword" label="新密码">
              <el-input
                v-model="passwordForm.newPassword"
                type="password"
                placeholder="请输入新密码（6-16位）"
                show-password
              />
            </el-form-item>
            <el-form-item
              prop="confirmPassword"
              label="确认密码"
              :rules="confirmPasswordRules"
            >
              <el-input
                v-model="confirmPassword"
                type="password"
                placeholder="请再次输入新密码"
                show-password
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                :loading="passwordLoading"
                @click="handleChangePassword"
              >
                修改密码
              </el-button>
              <el-button @click="resetPasswordForm">
                重置
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 账号安全信息 -->
        <el-card shadow="never" class="security-card">
          <template #header>
            <div class="card-header">
              <span>账号安全</span>
            </div>
          </template>
          <div class="security-list">
            <div class="security-item">
              <div class="security-info">
                <div class="security-title">登录密码</div>
                <div class="security-desc">用于保护账号安全</div>
              </div>
              <el-tag type="success" effect="plain">已设置</el-tag>
            </div>
            <div class="security-item">
              <div class="security-info">
                <div class="security-title">账号状态</div>
                <div class="security-desc">当前账号状态</div>
              </div>
              <el-tag :type="profileData.status === 'active' ? 'success' : 'danger'" effect="plain">
                {{ getStatusLabel(profileData.status) }}
              </el-tag>
            </div>
            <div class="security-item">
              <div class="security-info">
                <div class="security-title">用户角色</div>
                <div class="security-desc">账号权限级别</div>
              </div>
              <el-tag type="primary" effect="plain">{{ getRoleLabel(profileData.role) }}</el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style lang="scss" scoped>
.profile-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.profile-content {
  .avatar-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 20px 0;

    .user-name {
      font-size: 20px;
      font-weight: 600;
      color: #303133;
    }
  }
}

.password-card {
  margin-bottom: 20px;
}

.security-card {
  .security-list {
    .security-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 0;
      border-bottom: 1px solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .security-info {
        .security-title {
          font-size: 14px;
          color: #303133;
          font-weight: 500;
          margin-bottom: 4px;
        }

        .security-desc {
          font-size: 12px;
          color: #909399;
        }
      }
    }
  }
}
</style>
