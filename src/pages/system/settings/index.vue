<script lang="ts" setup>
import type { SystemSetting } from "@@/apis/settings/type"
import { getSettingsApi, batchUpdateSettingsApi } from "@@/apis/settings"
import { Save, RefreshRight } from "@element-plus/icons-vue"

defineOptions({
  name: "SystemSettings"
})

const loading = ref(false)
const saving = ref(false)
const settings = ref<SystemSetting[]>([])

// 表单数据
const formData = reactive({
  site_name: "",
  site_description: "",
  site_logo: "",
  upload_max_size: "10",
  allow_register: "true",
  default_role: "viewer"
})

const roleOptions = [
  { label: "管理员", value: "admin" },
  { label: "编辑者", value: "editor" },
  { label: "访客", value: "viewer" }
]

// 获取设置
async function fetchSettings() {
  loading.value = true
  try {
    const res = await getSettingsApi()
    if (res.code === 200) {
      settings.value = res.data
      // 填充表单
      res.data.forEach((item) => {
        if (item.key in formData) {
          (formData as any)[item.key] = item.value
        }
      })
    }
  } catch (error) {
    console.error("获取设置失败:", error)
  } finally {
    loading.value = false
  }
}

// 保存设置
async function handleSave() {
  saving.value = true
  try {
    const data = Object.entries(formData).map(([key, value]) => ({
      key,
      value: String(value)
    }))
    const res = await batchUpdateSettingsApi(data)
    if (res.code === 200) {
      ElMessage.success("保存成功")
    } else {
      ElMessage.error(res.message || "保存失败")
    }
  } catch (error: any) {
    ElMessage.error(error.message || "保存失败")
  } finally {
    saving.value = false
  }
}

// 重置
function handleReset() {
  fetchSettings()
}

onMounted(() => {
  fetchSettings()
})
</script>

<template>
  <div class="app-container">
    <el-card v-loading="loading" shadow="never">
      <template #header>
        <div class="card-header">
          <span>系统设置</span>
          <div>
            <el-button :icon="RefreshRight" @click="handleReset">重置</el-button>
            <el-button type="primary" :icon="Save" :loading="saving" @click="handleSave">
              保存
            </el-button>
          </div>
        </div>
      </template>

      <el-form :model="formData" label-width="150px" label-position="left">
        <el-divider content-position="left">基本设置</el-divider>
        
        <el-form-item label="站点名称">
          <el-input v-model="formData.site_name" placeholder="请输入站点名称" />
        </el-form-item>

        <el-form-item label="站点描述">
          <el-input
            v-model="formData.site_description"
            type="textarea"
            :rows="3"
            placeholder="请输入站点描述"
          />
        </el-form-item>

        <el-form-item label="站点Logo">
          <el-input v-model="formData.site_logo" placeholder="Logo路径" />
        </el-form-item>

        <el-divider content-position="left">上传设置</el-divider>

        <el-form-item label="上传大小限制">
          <el-input-number
            v-model="formData.upload_max_size"
            :min="1"
            :max="100"
            :step="1"
          />
          <span class="form-tip">MB</span>
        </el-form-item>

        <el-divider content-position="left">用户设置</el-divider>

        <el-form-item label="允许注册">
          <el-switch
            v-model="formData.allow_register"
            active-value="true"
            inactive-value="false"
          />
        </el-form-item>

        <el-form-item label="默认角色">
          <el-select v-model="formData.default_role" placeholder="请选择">
            <el-option
              v-for="item in roleOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-tip {
  margin-left: 10px;
  color: #909399;
  font-size: 13px;
}

.el-divider {
  margin: 30px 0 20px;
}
</style>
