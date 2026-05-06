<script lang="ts" setup>
import type { GenerateMediaRequest, MediaRecord } from "@@/apis/aigen/type";
import { generateMediaApi, getMediaHistoryApi } from "@@/apis/aigen";
import { usePagination } from "@@/composables/usePagination";
import {
  MagicStick,
  Picture,
  Headset,
  Upload,
  Delete,
  Download,
  RefreshRight,
  Timer,
  SuccessFilled,
  Loading as LoadingIcon,
} from "@element-plus/icons-vue";
import type { FormInstance, FormRules } from "element-plus";

defineOptions({
  name: "AIGenMedia",
});

const MEDIA_SECRET_KEY = "AI_GEN_SPACE_SECRET_2024";

const loading = ref(false);
const generateLoading = ref(false);

// #region Tab 切换
const activeTab = ref<"image" | "music">("image");

function switchTab(tab: "image" | "music") {
  activeTab.value = tab;
  resetForm();
}
// #endregion

// #region 图像生成表单
const imageFormRef = ref<FormInstance>();

const imageForm = reactive({
  style: "",
  referImage: null as File | null,
});

const imageUrl = ref("");
const uploadLoading = ref(false);

const imageRules: FormRules = {
  style: [{ required: true, trigger: "blur", message: "请输入图像风格描述" }],
};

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

// 自定义上传参考图片
function handleCustomUpload(options: any) {
  uploadLoading.value = true;
  try {
    imageForm.referImage = options.file;
    imageUrl.value = URL.createObjectURL(options.file);
    options.onSuccess();
  } catch (error) {
    ElMessage.error("图片处理失败");
    options.onError(error);
  } finally {
    uploadLoading.value = false;
  }
}

// 移除参考图片
function handleRemoveImage() {
  imageForm.referImage = null;
  imageUrl.value = "";
}
// #endregion

// #region 音乐生成表单
const musicFormRef = ref<FormInstance>();

const musicForm = reactive({
  style: "",
});

const musicRules: FormRules = {
  style: [{ required: true, trigger: "blur", message: "请输入音乐风格描述" }],
};
// #endregion

// #region 生成结果
const resultVisible = ref(false);
const resultData = ref({
  url: "",
  type: "",
  style: "",
  recordId: "",
});
// #endregion

// #region 执行生成
async function handleGenerate() {
  const formRef = activeTab.value === "image" ? imageFormRef : musicFormRef;
  const form = activeTab.value === "image" ? imageForm : musicForm;

  await formRef.value?.validate(async (valid) => {
    if (!valid) return;

    generateLoading.value = true;
    try {
      const requestData: GenerateMediaRequest = {
        type: activeTab.value,
        style: form.style,
        secretKey: MEDIA_SECRET_KEY,
      };

      // 如果是图像生成且有参考图片
      if (activeTab.value === "image" && imageForm.referImage) {
        requestData.referImage = imageForm.referImage;
      }

      const res = await generateMediaApi(requestData);
      if (res.code === 200) {
        resultData.value = {
          url: res.data.url,
          type: res.data.type,
          style: res.data.style,
          recordId: res.data.recordId,
        };
        resultVisible.value = true;
        ElMessage.success("生成成功!");
        // 刷新历史记录
        getHistoryData();
      } else {
        ElMessage.error(res.message || "生成失败");
      }
    } catch (error: any) {
      ElMessage.error(error.message || "生成失败，请重试");
    } finally {
      generateLoading.value = false;
    }
  });
}

function resetForm() {
  if (activeTab.value === "image") {
    imageFormRef.value?.clearValidate();
    imageForm.style = "";
    imageForm.referImage = null;
    imageUrl.value = "";
  } else {
    musicFormRef.value?.clearValidate();
    musicForm.style = "";
  }
}
// #endregion

// #region 生成历史
const { paginationData, handleCurrentChange, handleSizeChange } =
  usePagination();
const historyData = ref<MediaRecord[]>([]);
const historyLoading = ref(false);

async function getHistoryData() {
  historyLoading.value = true;
  try {
    const res = await getMediaHistoryApi({
      page: paginationData.currentPage,
      limit: paginationData.pageSize,
    });
    if (res.code === 200) {
      paginationData.total = res.data.total;
      historyData.value = res.data.list;
    }
  } catch (error) {
    console.error("获取历史记录失败:", error);
  } finally {
    historyLoading.value = false;
  }
}

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleString("zh-CN");
}

function getStatusText(status: string) {
  const statusMap: Record<string, string> = {
    success: "成功",
    pending: "处理中",
    failed: "失败",
    processing: "生成中",
  };
  return statusMap[status] || status;
}

function getStatusType(status: string) {
  const typeMap: Record<string, string> = {
    success: "success",
    pending: "warning",
    failed: "danger",
    processing: "primary",
  };
  return typeMap[status] || "info";
}

// 在新窗口打开结果
function openResult(url: string) {
  window.open(url, "_blank");
}
// #endregion

watch(
  [() => paginationData.currentPage, () => paginationData.pageSize],
  getHistoryData,
  { immediate: true },
);
</script>

<template>
  <div class="app-container">
    <!-- Tab 切换 -->
    <el-card shadow="never" class="tab-card">
      <div class="tab-header">
        <div
          class="tab-item"
          :class="{ active: activeTab === 'image' }"
          @click="switchTab('image')"
        >
          <el-icon :size="20"><Picture /></el-icon>
          <span>AI 图像生成</span>
        </div>
        <div
          class="tab-item"
          :class="{ active: activeTab === 'music' }"
          @click="switchTab('music')"
        >
          <el-icon :size="20"><Headset /></el-icon>
          <span>AI 音乐生成</span>
        </div>
      </div>
    </el-card>

    <el-row :gutter="20">
      <!-- 左侧：生成表单 -->
      <el-col :xs="24" :lg="10">
        <el-card v-loading="generateLoading" shadow="never" class="form-card">
          <template #header>
            <div class="card-header">
              <el-icon :size="18"><MagicStick /></el-icon>
              <span>{{ activeTab === "image" ? "图像生成" : "音乐生成" }}</span>
            </div>
          </template>

          <!-- 图像生成表单 -->
          <el-form
            v-if="activeTab === 'image'"
            ref="imageFormRef"
            :model="imageForm"
            :rules="imageRules"
            label-position="top"
          >
            <el-form-item label="参考图片（可选）">
              <el-upload
                class="refer-image-uploader"
                :show-file-list="false"
                :before-upload="beforeUpload"
                :http-request="handleCustomUpload"
                accept="image/*"
              >
                <div v-if="imageUrl" class="refer-preview">
                  <el-image :src="imageUrl" fit="contain" class="refer-image" />
                  <div class="refer-actions">
                    <el-button
                      type="danger"
                      :icon="Delete"
                      circle
                      size="small"
                      @click.stop="handleRemoveImage"
                    />
                  </div>
                </div>
                <div v-else class="refer-placeholder" v-loading="uploadLoading">
                  <el-icon :size="24"><Upload /></el-icon>
                  <div class="upload-text">上传参考图</div>
                  <div class="upload-hint">支持图生图模式</div>
                </div>
              </el-upload>
            </el-form-item>
            <el-form-item prop="style" label="风格描述">
              <el-input
                v-model="imageForm.style"
                type="textarea"
                :rows="4"
                placeholder="请描述你想要的图像风格，例如：&#10;· 一个赛博朋克风格的未来城市&#10;· 油画风格的向日葵花园&#10;· 水墨画风格的山水风景"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>
            <el-button
              type="primary"
              :icon="MagicStick"
              :loading="generateLoading"
              class="generate-btn"
              @click="handleGenerate"
            >
              开始生成
            </el-button>
          </el-form>

          <!-- 音乐生成表单 -->
          <el-form
            v-if="activeTab === 'music'"
            ref="musicFormRef"
            :model="musicForm"
            :rules="musicRules"
            label-position="top"
          >
            <el-form-item prop="style" label="音乐风格描述">
              <el-input
                v-model="musicForm.style"
                type="textarea"
                :rows="6"
                placeholder="请描述你想要的音乐风格，例如：&#10;· 轻快的电子舞曲，适合派对&#10;· 舒缓的钢琴曲，适合冥想&#10;· 激昂的摇滚乐，充满力量感&#10;· 中国风古筝曲，宁静悠远"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>
            <el-button
              type="primary"
              :icon="MagicStick"
              :loading="generateLoading"
              class="generate-btn"
              @click="handleGenerate"
            >
              开始生成
            </el-button>
          </el-form>

          <!-- 使用提示 -->
          <div class="tips-section">
            <el-divider />
            <div class="tips-title">💡 使用提示</div>
            <ul class="tips-list">
              <li v-if="activeTab === 'image'">描述越详细，生成效果越好</li>
              <li v-if="activeTab === 'image'">可上传参考图实现图生图</li>
              <li v-if="activeTab === 'image'">
                支持多种艺术风格：油画、水彩、二次元等
              </li>
              <li v-if="activeTab === 'music'">描述音乐的节奏、乐器和情感</li>
              <li v-if="activeTab === 'music'">
                支持多种音乐类型：流行、古典、电子等
              </li>
              <li>生成过程可能需要 10-30 秒，请耐心等待</li>
            </ul>
          </div>
        </el-card>
      </el-col>

      <!-- 右侧：生成历史 -->
      <el-col :xs="24" :lg="14">
        <el-card v-loading="historyLoading" shadow="never" class="history-card">
          <template #header>
            <div class="card-header">
              <span>生成历史</span>
              <el-button
                type="primary"
                text
                :icon="RefreshRight"
                @click="getHistoryData"
              >
                刷新
              </el-button>
            </div>
          </template>

          <div v-if="historyData.length === 0" class="empty-tip">
            <el-empty description="暂无生成记录" />
          </div>

          <div v-else class="history-list">
            <div
              v-for="item in historyData"
              :key="item._id"
              class="history-item"
            >
              <div class="history-icon">
                <el-icon
                  :size="20"
                  :color="item.type === 'image' ? '#409EFF' : '#67C23A'"
                >
                  <component :is="item.type === 'image' ? Picture : Headset" />
                </el-icon>
              </div>
              <div class="history-info">
                <div class="history-title">{{ item.title || item.style }}</div>
                <div class="history-meta">
                  <el-tag
                    :type="getStatusType(item.status)"
                    size="small"
                    effect="plain"
                  >
                    {{ getStatusText(item.status) }}
                  </el-tag>
                  <span class="history-time">
                    <el-icon :size="12"><Timer /></el-icon>
                    {{ formatTime(item.create_time) }}
                  </span>
                </div>
              </div>
              <div class="history-actions">
                <el-button
                  v-if="item.status === 'success'"
                  type="primary"
                  text
                  size="small"
                  @click="openResult(item.url)"
                >
                  查看
                </el-button>
                <el-button
                  v-if="item.status === 'success'"
                  type="primary"
                  text
                  size="small"
                  :icon="Download"
                  @click="openResult(item.url)"
                >
                  下载
                </el-button>
              </div>
            </div>
          </div>

          <!-- 分页 -->
          <div v-if="historyData.length > 0" class="pager-wrapper">
            <el-pagination
              background
              small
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
      </el-col>
    </el-row>

    <!-- 生成结果弹窗 -->
    <el-dialog
      v-model="resultVisible"
      title="生成结果"
      width="60%"
      destroy-on-close
    >
      <div class="result-container">
        <div v-if="resultData.type === 'image'" class="result-image-wrapper">
          <el-image
            :src="resultData.url"
            fit="contain"
            class="result-image"
            :preview-src-list="[resultData.url]"
          />
        </div>
        <div v-else class="result-audio-wrapper">
          <div class="audio-header">
            <el-icon :size="40" color="#67C23A"><Headset /></el-icon>
            <div class="audio-title">{{ resultData.style }}</div>
          </div>
          <audio controls class="audio-player">
            <source :src="resultData.url" type="audio/mpeg" />
            您的浏览器不支持音频播放
          </audio>
        </div>
        <div class="result-info">
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="类型">
              <el-tag
                :type="resultData.type === 'image' ? 'primary' : 'success'"
                size="small"
              >
                {{ resultData.type === "image" ? "图像" : "音乐" }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="风格">{{
              resultData.style
            }}</el-descriptions-item>
            <el-descriptions-item label="记录ID" :span="2">{{
              resultData.recordId
            }}</el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
      <template #footer>
        <el-button @click="resultVisible = false">关闭</el-button>
        <el-button
          type="primary"
          :icon="Download"
          @click="openResult(resultData.url)"
        >
          下载
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.tab-card {
  margin-bottom: 20px;
}

.tab-header {
  display: flex;
  gap: 0;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
}

.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafafa;
  color: #606266;
  font-size: 15px;
  font-weight: 500;

  &:hover {
    background: #ecf5ff;
  }

  &.active {
    background: #409eff;
    color: white;
  }
}

.form-card,
.history-card {
  height: 100%;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: space-between;
}

// 参考图片上传
.refer-image-uploader {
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

.refer-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 20px;
  color: #c0c4cc;

  .upload-text {
    font-size: 14px;
    color: #606266;
    margin-top: 8px;
  }

  .upload-hint {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }
}

.refer-preview {
  position: relative;
  width: 100%;
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;

  .refer-image {
    width: 100%;
    max-height: 200px;
  }

  .refer-actions {
    position: absolute;
    top: 8px;
    right: 8px;
    opacity: 0;
    transition: opacity 0.3s;
  }

  &:hover .refer-actions {
    opacity: 1;
  }
}

.generate-btn {
  width: 100%;
  height: 44px;
  font-size: 16px;
}

.tips-section {
  .tips-title {
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 8px;
  }

  .tips-list {
    margin: 0;
    padding-left: 20px;

    li {
      font-size: 13px;
      color: #606266;
      line-height: 1.8;
    }
  }
}

// 历史记录
.history-list {
  .history-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }
  }

  .history-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: #f5f7fa;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .history-info {
    flex: 1;
    min-width: 0;

    .history-title {
      font-size: 14px;
      color: #303133;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .history-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 4px;

      .history-time {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: #909399;
      }
    }
  }

  .history-actions {
    display: flex;
    gap: 4px;
    flex-shrink: 0;
  }
}

.empty-tip {
  padding: 40px 0;
}

.pager-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

// 结果弹窗
.result-container {
  .result-image-wrapper {
    display: flex;
    justify-content: center;
    margin-bottom: 20px;

    .result-image {
      max-width: 100%;
      max-height: 50vh;
      border-radius: 8px;
    }
  }

  .result-audio-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 30px 0;
    margin-bottom: 20px;
    background: #f5f7fa;
    border-radius: 12px;

    .audio-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .audio-title {
      font-size: 16px;
      color: #303133;
      font-weight: 500;
    }

    .audio-player {
      width: 80%;
      max-width: 400px;
    }
  }

  .result-info {
    margin-top: 16px;
  }
}
</style>
