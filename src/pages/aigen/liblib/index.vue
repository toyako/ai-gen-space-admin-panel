<script lang="ts" setup>
import type { AddLiblibDataRequest, LiblibRecord } from "@@/apis/aigen/type";
import {
  addLiblibDataApi,
  getLiblibListApi,
  deleteLiblibDataApi,
} from "@@/apis/aigen";
import { usePagination } from "@@/composables/usePagination";
import {
  CirclePlus,
  Delete,
  Download,
  Refresh,
  RefreshRight,
  Search,
  Upload,
  Picture,
  ZoomIn,
} from "@element-plus/icons-vue";
import type { FormInstance, FormRules, UploadFile } from "element-plus";

defineOptions({
  name: "AIGenLiblib",
});

const loading = ref(false);
const { paginationData, handleCurrentChange, handleSizeChange } =
  usePagination();

// 表格数据
const tableData = ref<LiblibRecord[]>([]);

// 图片预览
const previewVisible = ref(false);
const previewImageUrl = ref("");

// #region 新增
const dialogVisible = ref(false);
const formRef = ref<FormInstance>();
const uploadRef = ref();

const DEFAULT_FORM_DATA = {
  file: null as File | null,
  title: "",
  style: "",
};

const formData = ref({ ...DEFAULT_FORM_DATA });

const formRules: FormRules<AddLiblibDataRequest> = {
  title: [{ required: true, trigger: "blur", message: "请输入素材标题" }],
};

// 图片上传相关
const imageUrl = ref("");
const uploadLoading = ref(false);

// 图片上传前校验
function beforeUpload(file: File) {
  const isImage = file.type.startsWith("image/");
  const isLt10M = file.size / 1024 / 1024 < 10;

  if (!isImage) {
    ElMessage.error("只能上传图片文件!");
    return false;
  }
  if (!isLt10M) {
    ElMessage.error("图片大小不能超过 10MB!");
    return false;
  }
  return true;
}

// 自定义上传
function handleCustomUpload(options: any) {
  uploadLoading.value = true;
  try {
    formData.value.file = options.file;
    imageUrl.value = URL.createObjectURL(options.file);
    options.onSuccess();
  } catch (error) {
    ElMessage.error("图片处理失败");
    options.onError(error);
  } finally {
    uploadLoading.value = false;
  }
}

// 移除图片
function handleRemoveImage() {
  formData.value.file = null;
  imageUrl.value = "";
}

function openAddDialog() {
  formData.value = { ...DEFAULT_FORM_DATA };
  imageUrl.value = "";
  dialogVisible.value = true;
}

function handleCreate() {
  formRef.value?.validate(async (valid) => {
    if (!valid) return;

    if (!formData.value.file) {
      ElMessage.warning("请上传素材图片");
      return;
    }

    loading.value = true;
    try {
      const res = await addLiblibDataApi({
        file: formData.value.file,
        title: formData.value.title,
        style: formData.value.style,
      });
      if (res.code === 200) {
        ElMessage.success("添加成功");
        dialogVisible.value = false;
        getTableData();
      } else {
        ElMessage.error(res.message || "添加失败");
      }
    } catch (error: any) {
      ElMessage.error(error.message || "添加失败");
    } finally {
      loading.value = false;
    }
  });
}

function resetForm() {
  formRef.value?.clearValidate();
  formData.value = { ...DEFAULT_FORM_DATA };
  imageUrl.value = "";
}
// #endregion

// #region 查询
function getTableData() {
  loading.value = true;
  getLiblibListApi({
    page: paginationData.currentPage,
    limit: paginationData.pageSize,
  })
    .then(({ data }) => {
      paginationData.total = data.total;
      tableData.value = data.list;
    })
    .catch(() => {
      tableData.value = [];
    })
    .finally(() => {
      loading.value = false;
    });
}

function handleRefresh() {
  getTableData();
}
// #endregion

// #region 删除
function handleDelete(row: LiblibRecord) {
  ElMessageBox.confirm(`确认删除素材「${row.title || "未命名"}」？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).then(async () => {
    try {
      const res = await deleteLiblibDataApi(row._id);
      if (res.code === 200) {
        ElMessage.success("删除成功");
        getTableData();
      } else {
        ElMessage.error(res.message || "删除失败");
      }
    } catch (error: any) {
      ElMessage.error(error.message || "删除失败");
    }
  });
}
// #endregion

// #region 图片预览
function handlePreview(url: string) {
  previewImageUrl.value = url;
  previewVisible.value = true;
}
// #endregion

// 格式化时间
function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleString("zh-CN");
}

// 监听分页参数的变化
watch(
  [() => paginationData.currentPage, () => paginationData.pageSize],
  getTableData,
  { immediate: true },
);
</script>

<template>
  <div class="app-container">
    <!-- 工具栏 -->
    <el-card v-loading="loading" shadow="never">
      <div class="toolbar-wrapper">
        <div>
          <el-button type="primary" :icon="CirclePlus" @click="openAddDialog">
            添加素材
          </el-button>
        </div>
        <div>
          <el-tooltip content="下载">
            <el-button type="primary" :icon="Download" circle />
          </el-tooltip>
          <el-tooltip content="刷新">
            <el-button
              type="primary"
              :icon="RefreshRight"
              circle
              @click="handleRefresh"
            />
          </el-tooltip>
        </div>
      </div>

      <!-- 表格 -->
      <div class="table-wrapper">
        <el-table :data="tableData" style="width: 100%">
          <el-table-column
            prop="_id"
            label="ID"
            width="220"
            show-overflow-tooltip
          />
          <el-table-column label="图片" width="120" align="center">
            <template #default="{ row }">
              <el-image
                :src="row.image_url"
                fit="cover"
                class="table-image"
                :preview-src-list="[row.image_url]"
                preview-teleported
              >
                <template #error>
                  <div class="image-error">
                    <el-icon :size="20"><Picture /></el-icon>
                  </div>
                </template>
              </el-image>
            </template>
          </el-table-column>
          <el-table-column
            prop="title"
            label="标题"
            min-width="150"
            show-overflow-tooltip
          />
          <el-table-column prop="style" label="风格" width="120">
            <template #default="{ row }">
              <el-tag v-if="row.style" type="info" effect="plain">{{
                row.style
              }}</el-tag>
              <span v-else class="text-gray">-</span>
            </template>
          </el-table-column>
          <el-table-column prop="create_time" label="创建时间" width="180">
            <template #default="{ row }">
              {{ formatTime(row.create_time) }}
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            width="100"
            fixed="right"
            align="center"
          >
            <template #default="{ row }">
              <el-button
                type="primary"
                text
                size="small"
                @click="handlePreview(row.image_url)"
              >
                预览
              </el-button>
              <el-button
                type="danger"
                text
                size="small"
                @click="handleDelete(row)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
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

    <!-- 添加素材弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="添加素材"
      width="560px"
      @closed="resetForm"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        label-position="left"
      >
        <el-form-item label="素材图片" required>
          <el-upload
            ref="uploadRef"
            class="image-uploader"
            :show-file-list="false"
            :before-upload="beforeUpload"
            :http-request="handleCustomUpload"
            accept="image/*"
          >
            <div v-if="imageUrl" class="upload-preview">
              <el-image :src="imageUrl" fit="contain" class="preview-image" />
              <div class="upload-actions">
                <el-button
                  type="danger"
                  :icon="Delete"
                  circle
                  size="small"
                  @click.stop="handleRemoveImage"
                />
              </div>
            </div>
            <div v-else class="upload-placeholder" v-loading="uploadLoading">
              <el-icon :size="28" class="upload-icon"><Upload /></el-icon>
              <div class="upload-text">点击上传图片</div>
              <div class="upload-hint">支持 JPG、PNG、GIF 格式，最大 10MB</div>
            </div>
          </el-upload>
        </el-form-item>
        <el-form-item prop="title" label="素材标题">
          <el-input
            v-model="formData.title"
            placeholder="请输入素材标题"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>
        <el-form-item prop="style" label="风格标签">
          <el-input
            v-model="formData.style"
            placeholder="如：二次元、写实、油画等"
            maxlength="30"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleCreate"
          >确认添加</el-button
        >
      </template>
    </el-dialog>

    <!-- 图片预览 -->
    <el-dialog
      v-model="previewVisible"
      title="图片预览"
      width="60%"
      destroy-on-close
    >
      <div class="preview-container">
        <el-image
          :src="previewImageUrl"
          fit="contain"
          class="preview-large-image"
        />
      </div>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.toolbar-wrapper {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.table-wrapper {
  margin-bottom: 20px;
}

.table-image {
  width: 60px;
  height: 60px;
  border-radius: 6px;
  cursor: pointer;
}

.image-error {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  color: #c0c4cc;
  border-radius: 6px;
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
}

.text-gray {
  color: #c0c4cc;
}

// 上传组件
.image-uploader {
  width: 100%;

  :deep(.el-upload) {
    width: 100%;
    border: 2px dashed #dcdfe6;
    border-radius: 12px;
    cursor: pointer;
    overflow: hidden;
    transition: border-color 0.3s;

    &:hover {
      border-color: #409eff;
    }
  }
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  min-height: 180px;

  .upload-icon {
    color: #c0c4cc;
    margin-bottom: 12px;
  }

  .upload-text {
    font-size: 15px;
    color: #606266;
    margin-bottom: 6px;
  }

  .upload-hint {
    font-size: 12px;
    color: #909399;
  }
}

.upload-preview {
  position: relative;
  width: 100%;
  min-height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;

  .preview-image {
    width: 100%;
    max-height: 300px;
  }

  .upload-actions {
    position: absolute;
    top: 8px;
    right: 8px;
    opacity: 0;
    transition: opacity 0.3s;
  }

  &:hover .upload-actions {
    opacity: 1;
  }
}

// 预览弹窗
.preview-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;

  .preview-large-image {
    max-width: 100%;
    max-height: 70vh;
  }
}
</style>
