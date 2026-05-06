# AI-Gen-space Admin Panel - 项目规格文档

> 自动生成于 2026-05-03 | 基于代码静态分析

---

## 📋 项目概览

| 属性 | 值 |
|------|-----|
| **项目名称** | v3-admin-vite (AI-Gen-space Admin Panel) |
| **基础模板** | [v3-admin-vite](https://github.com/un-pany/v3-admin-vite) v5.1.0 |
| **框架** | Vue 3.5.x + Composition API |
| **构建工具** | Vite 7.3.x |
| **语言** | TypeScript 5.9.x |
| **UI框架** | Element Plus 2.13.x |
| **状态管理** | Pinia 3.0.x |
| **路由** | Vue Router 4.6.x |
| **HTTP客户端** | Axios 1.13.x |
| **CSS方案** | UnoCSS + SCSS |
| **开发端口** | 3333 |

---

## 🔗 与后端联动关系

```
┌─────────────────────────────────────────────────────────────┐
│                    AI-Gen-space 架构                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌──────────────┐      ┌──────────────┐                   │
│   │ admin-panel  │      │   uni-app    │                   │
│   │  (Vue3 SPA)  │      │  (小程序/H5) │                   │
│   │   端口:3333  │      │              │                   │
│   └──────┬───────┘      └──────┬───────┘                   │
│          │                     │                            │
│          │  /api/*             │  /api/*                    │
│          │                     │                            │
│          ▼                     ▼                            │
│   ┌─────────────────────────────────────┐                  │
│   │         nest-backend (NestJS)       │                  │
│   │           端口:3000                 │                  │
│   │         全局前缀: /api              │                  │
│   └─────────────────────────────────────┘                  │
│                      │                                      │
│                      ▼                                      │
│              ┌──────────────┐                               │
│              │    MySQL     │                               │
│              │ ai_gen_space │                               │
│              └──────────────┘                               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### API代理配置

**开发环境 (vite.config.ts)**
```typescript
proxy: {
  "/api": {
    target: "http://localhost:3000",  // nest-backend地址
    changeOrigin: true,
  },
}
```

**生产环境 (.env.production)**
```env
VITE_BASE_URL = http://localhost:3000/api
```

### 认证机制

```
请求流程:
1. 用户登录 → POST /api/auth/login → 返回 token
2. 前端存储 token 到 localStorage
3. 后续请求自动携带 Header: Authorization: Bearer {token}
4. 响应拦截器处理 401 → 自动登出
```

---

## 📁 项目结构

```
admin-panel/
├── src/
│   ├── main.ts                    # 应用入口
│   ├── App.vue                    # 根组件
│   │
│   ├── common/                    # 通用模块 (@@别名)
│   │   ├── apis/                  # API接口层
│   │   │   ├── aigen/             # AI Gen业务接口
│   │   │   │   ├── index.ts       # 接口函数
│   │   │   │   └── type.ts        # 类型定义
│   │   │   ├── dashboard/         # 仪表盘接口
│   │   │   ├── users/             # 用户管理接口
│   │   │   └── tables/            # 表格数据接口
│   │   ├── components/            # 公共组件
│   │   ├── composables/           # 组合式函数
│   │   ├── constants/             # 常量定义
│   │   ├── utils/                 # 工具函数
│   │   └── assets/                # 静态资源
│   │
│   ├── http/                      # HTTP封装
│   │   └── axios.ts               # Axios实例与拦截器
│   │
│   ├── layouts/                   # 布局组件
│   │   ├── index.vue              # 布局入口
│   │   ├── modes/                 # 布局模式
│   │   │   ├── LeftMode.vue       # 左侧布局
│   │   │   ├── LeftTopMode.vue    # 混合布局
│   │   │   └── TopMode.vue        # 顶部布局
│   │   └── components/            # 布局子组件
│   │       ├── Sidebar/           # 侧边栏
│   │       ├── NavigationBar/     # 导航栏
│   │       ├── TagsView/          # 标签页
│   │       └── Settings/          # 设置面板
│   │
│   ├── pages/                     # 页面组件
│   │   ├── login/                 # 登录页
│   │   ├── dashboard/             # 默认仪表盘
│   │   ├── aigen/                 # AI Gen业务页面
│   │   │   ├── dashboard/         # AI仪表盘
│   │   │   ├── liblib/            # 素材库管理
│   │   │   └── media/             # 媒体生成
│   │   ├── system/                # 系统管理
│   │   │   ├── users/             # 用户管理
│   │   │   └── profile/           # 个人中心
│   │   ├── demo/                  # 示例页面
│   │   ├── error/                 # 错误页面
│   │   └── redirect/              # 重定向
│   │
│   ├── pinia/                     # 状态管理
│   │   ├── index.ts               # Pinia实例
│   │   └── stores/                # Store模块
│   │       ├── user.ts            # 用户状态
│   │       ├── app.ts             # 应用状态
│   │       ├── permission.ts      # 权限状态
│   │       ├── settings.ts        # 设置状态
│   │       └── tags-view.ts       # 标签页状态
│   │
│   ├── router/                    # 路由配置
│   │   ├── index.ts               # 路由实例
│   │   ├── config.ts              # 路由配置
│   │   ├── guard.ts               # 路由守卫
│   │   ├── helper.ts              # 路由工具
│   │   └── whitelist.ts           # 白名单
│   │
│   ├── plugins/                   # 插件注册
│   └── common/                    # 公共资源
│
├── types/                         # 类型声明
├── tests/                         # 测试文件
├── public/                        # 公共静态资源
├── vite.config.ts                 # Vite配置
├── tsconfig.json                  # TypeScript配置
├── uno.config.ts                  # UnoCSS配置
└── package.json                   # 项目依赖
```

---

## 📝 命名规范总结

### 1. API接口层

**文件位置：** `src/common/apis/{模块名}/`

| 规范项 | 约定 | 示例 |
|--------|------|------|
| **接口函数名** | `{动作}Api` | `loginApi`, `getUserListApi` |
| **类型定义文件** | `type.ts` | 统一放在模块目录下 |
| **请求类型** | `{操作}Request` | `LoginRequest`, `CreateUserRequest` |
| **响应类型** | `{操作}ResponseData` | `LoginResponseData`, `UserListResponseData` |
| **数据类型** | 实体名 | `UserInfo`, `MediaRecord`, `LiblibRecord` |

**API函数示例：**
```typescript
// 认证接口
export function loginApi(data: LoginRequestData) {
  return request<LoginResponseData>({
    url: "auth/login",
    method: "post",
    data,
  });
}

// 获取用户列表
export function getUserListApi(params?: UserListRequest) {
  return request<UserListResponseData>({
    url: "users",
    method: "get",
    params,
  });
}
```

**类型定义示例：**
```typescript
// 通用响应包装
export type ApiResponseData<T> = {
  code: number;
  data: T;
  message: string;
};

// 请求类型
export interface LoginRequestData {
  username: string;
  password: string;
}

// 响应类型
export type LoginResponseData = ApiResponseData<{
  token: string;
  user: UserInfo;
}>;
```

### 2. 页面组件

**文件位置：** `src/pages/{模块名}/{功能名}/`

| 规范项 | 约定 | 示例 |
|--------|------|------|
| **组件名** | `defineOptions({ name: "PascalCase" })` | `AIGenDashboard`, `AIGenLiblib` |
| **文件名** | `index.vue` | 每个页面目录一个入口 |
| **子组件** | `components/` 目录 | 页面专属组件 |

**页面组件示例：**
```vue
<script lang="ts" setup>
defineOptions({
  name: "AIGenDashboard",  // PascalCase命名
});

// 组合式API
const loading = ref(false);
const tableData = ref<LiblibRecord[]>([]);

// 获取数据
async function fetchData() {
  loading.value = true;
  try {
    const res = await getLiblibListApi();
    if (res.code === 200) {
      tableData.value = res.data.list;
    }
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchData();
});
</script>
```

### 3. Pinia Store

**文件位置：** `src/pinia/stores/`

| 规范项 | 约定 | 示例 |
|--------|------|------|
| **Store名** | `use{功能}Store` | `useUserStore`, `useAppStore` |
| **Store ID** | 小写短横线 | `"user"`, `"tags-view"` |
| **定义方式** | `setup` 语法 | `defineStore("id", () => {...})` |

**Store示例：**
```typescript
export const useUserStore = defineStore("user", () => {
  // 状态
  const token = ref<string>(getToken() || "");
  const roles = ref<string[]>([]);
  const username = ref<string>("");

  // 方法
  const setToken = (value: string) => {
    _setToken(value);
    token.value = value;
  };

  const getInfo = async () => {
    const { data } = await getCurrentUserApi();
    username.value = data.username;
    roles.value = data.role ? [data.role] : [];
  };

  const logout = () => {
    removeToken();
    token.value = "";
    roles.value = [];
  };

  return { token, roles, username, setToken, getInfo, logout };
});
```

### 4. 组合式函数 (Composables)

**文件位置：** `src/common/composables/`

| 规范项 | 约定 | 示例 |
|--------|------|------|
| **函数名** | `use{功能}` | `usePagination`, `useTheme` |
| **文件名** | `use{功能}.ts` | `usePagination.ts` |

**示例：**
```typescript
export function usePagination() {
  const paginationData = reactive({
    currentPage: 1,
    pageSize: 20,
    total: 0,
    pageSizes: [10, 20, 50, 100],
    layout: "total, sizes, prev, pager, next, jumper",
  });

  const handleCurrentChange = (value: number) => {
    paginationData.currentPage = value;
  };

  const handleSizeChange = (value: number) => {
    paginationData.pageSize = value;
    paginationData.currentPage = 1;
  };

  return { paginationData, handleCurrentChange, handleSizeChange };
}
```

### 5. 路由配置

**路由命名规范：**
```typescript
{
  path: "/aigen",
  name: "AIGen",
  component: Layouts,
  meta: {
    title: "AI Gen",        // 菜单标题
    icon: "MagicStick",      // 图标
    alwaysShow: true,        // 始终显示
  },
  children: [
    {
      path: "dashboard",
      name: "AIGenDashboard",
      component: () => import("@/pages/aigen/dashboard/index.vue"),
      meta: {
        title: "仪表盘",
        icon: "DataBoard",
      },
    },
    {
      path: "liblib",
      name: "AIGenLiblib",
      component: () => import("@/pages/aigen/liblib/index.vue"),
      meta: {
        title: "素材库",
        icon: "Collection",
      },
    },
  ],
}
```

---

## 🎯 装饰器/指令使用规范

### Vue指令

```vue
<!-- 条件渲染 -->
<div v-if="condition">...</div>
<div v-show="isVisible">...</div>

<!-- 列表渲染 -->
<div v-for="item in list" :key="item.id">...</div>

<!-- 事件绑定 -->
<el-button @click="handleClick">提交</el-button>
<el-input @input="handleInput" />

<!-- 属性绑定 -->
<el-image :src="imageUrl" :alt="title" />
<el-tag :type="status === 'success' ? 'success' : 'info'" />

<!-- 双向绑定 -->
<el-input v-model="formData.username" />

<!-- 指令 -->
<div v-loading="loading">...</div>
<el-tooltip content="提示">
  <el-button>按钮</el-button>
</el-tooltip>
```

### Element Plus组件

```vue
<!-- 表格 -->
<el-table :data="tableData" style="width: 100%">
  <el-table-column prop="id" label="ID" width="220" />
  <el-table-column label="操作" width="100">
    <template #default="{ row }">
      <el-button type="primary" text size="small">编辑</el-button>
    </template>
  </el-table-column>
</el-table>

<!-- 表单 -->
<el-form ref="formRef" :model="formData" :rules="formRules">
  <el-form-item prop="username" label="用户名">
    <el-input v-model="formData.username" />
  </el-form-item>
</el-form>

<!-- 分页 -->
<el-pagination
  background
  layout="total, sizes, prev, pager, next"
  :total="total"
  :page-size="pageSize"
  @size-change="handleSizeChange"
  @current-change="handleCurrentChange"
/>

<!-- 弹窗 -->
<el-dialog v-model="dialogVisible" title="标题" width="560px">
  <!-- 内容 -->
</el-dialog>

<!-- 消息提示 -->
ElMessage.success("操作成功");
ElMessage.error("操作失败");
ElMessageBox.confirm("确认删除？", "提示");
```

---

## 🚀 必要运行命令

### 开发环境

```bash
# 安装依赖（推荐pnpm）
pnpm install

# 启动开发服务器（端口3333，自动打开浏览器）
pnpm dev
```

### 生产构建

```bash
# 构建预发布环境
pnpm build:staging

# 构建生产环境
pnpm build

# 本地预览构建结果
pnpm preview
```

### 代码质量

```bash
# 代码检查与格式化
pnpm lint

# 单元测试
pnpm test
```

---

## 🗄️ 环境配置

### 开发环境 (.env.development)

```env
# API基础路径（使用Vite代理）
VITE_BASE_URL = /api

# 公共路径
VITE_PUBLIC_PATH = /
```

### 生产环境 (.env.production)

```env
# API基础路径（完整地址）
VITE_BASE_URL = http://localhost:3000/api

# 公共路径（部署路径）
VITE_PUBLIC_PATH = /v3-admin-vite/
```

### Vite代理配置 (vite.config.ts)

```typescript
server: {
  port: 3333,
  open: true,
  proxy: {
    "/api": {
      target: "http://localhost:3000",  // nest-backend
      changeOrigin: true,
    },
  },
}
```

---

## 📡 API接口映射

### 前端API → 后端接口 对应关系

| 前端函数 | HTTP方法 | 后端路径 | 后端控制器 |
|----------|----------|----------|------------|
| `loginApi` | POST | `/api/auth/login` | AuthController.login |
| `getCurrentUserApi` | GET | `/api/auth/me` | AuthController.getMe |
| `getUserListApi` | GET | `/api/users` | UsersController.findAll |
| `getUserDetailApi` | GET | `/api/users/:id` | UsersController.findOne |
| `createUserApi` | POST | `/api/users` | UsersController.create |
| `updateUserApi` | PUT | `/api/users/:id` | UsersController.update |
| `deleteUserApi` | DELETE | `/api/users/:id` | UsersController.delete |
| `changePasswordApi` | PUT | `/api/users/password/change` | UsersController.changePassword |
| `getDashboardDataApi` | GET | `/api/dashboard` | DashboardController.getDashboardData |
| `getVisitDataApi` | GET | `/api/dashboard/visits` | DashboardController.getVisitData |
| `addLiblibDataApi` | POST | `/api/liblib/add` | LiblibController.addData |
| `getLiblibListApi` | GET | `/api/liblib/list` | LiblibController.getList |
| `deleteLiblibDataApi` | DELETE | `/api/liblib/:id` | LiblibController.deleteData |
| `generateMediaApi` | POST | `/api/media/generate` | MediaController.generate |
| `getMediaHistoryApi` | GET | `/api/media/history` | MediaController.getHistory |

### 请求/响应格式

**请求头：**
```http
Content-Type: application/json
Authorization: Bearer {token}
```

**响应格式（统一）：**
```json
{
  "code": 200,
  "data": { ... },
  "message": "操作成功"
}
```

**分页响应：**
```json
{
  "code": 200,
  "data": {
    "list": [...],
    "total": 100,
    "page": 1,
    "limit": 20
  },
  "message": "获取成功"
}
```

---

## 🔧 核心依赖

### 运行时依赖

| 包名 | 版本 | 用途 |
|------|------|------|
| `vue` | 3.5.27 | Vue框架 |
| `vue-router` | 4.6.4 | 路由管理 |
| `pinia` | 3.0.4 | 状态管理 |
| `element-plus` | 2.13.1 | UI组件库 |
| `@element-plus/icons-vue` | 2.3.2 | 图标库 |
| `axios` | 1.13.2 | HTTP客户端 |
| `vxe-table` | 4.6.25 | 高性能表格 |
| `dayjs` | 1.11.19 | 日期处理 |
| `lodash-es` | 4.17.22 | 工具函数 |
| `nprogress` | 0.2.0 | 进度条 |
| `screenfull` | 6.0.2 | 全屏控制 |

### 开发依赖

| 包名 | 版本 | 用途 |
|------|------|------|
| `vite` | 7.3.1 | 构建工具 |
| `typescript` | 5.9.3 | 类型系统 |
| `vue-tsc` | 3.2.2 | Vue类型检查 |
| `unocss` | 66.6.0 | 原子化CSS |
| `sass-embedded` | 1.78.0 | CSS预处理器 |
| `eslint` | 9.39.2 | 代码检查 |
| `vitest` | 4.0.17 | 测试框架 |
| `husky` | 9.1.7 | Git钩子 |

---

## 🎨 路径别名配置

```typescript
// vite.config.ts
resolve: {
  alias: {
    "@": resolve(__dirname, "src"),           // src目录
    "@@": resolve(__dirname, "src/common"),   // 通用模块
  },
}
```

**使用示例：**
```typescript
// 导入API
import { loginApi } from "@@/apis/aigen";
import type { LoginRequestData } from "@@/apis/aigen/type";

// 导入组件
import Layouts from "@/layouts/index.vue";

// 导入Store
import { useUserStore } from "@/pinia/stores/user";

// 导入路由
import { router } from "@/router";
```

---

## 📌 注意事项

1. **端口配置**：开发服务器运行在3333端口，与后端3000端口区分
2. **API代理**：开发环境通过Vite代理解决跨域，生产环境需配置CORS
3. **Token存储**：使用localStorage存储，key为项目常量定义
4. **权限控制**：基于角色的动态路由（admin/editor/viewer）
5. **主题系统**：支持普通、黑暗、深蓝三种主题
6. **布局模式**：支持左侧、顶部、混合三种布局
7. **自动导入**：Vue/Pinia/Router API自动导入，无需手动import
8. **组件按需导入**：Element Plus组件自动按需导入

---

## 📱 与uni-app的联动

admin-panel和uni-app共享同一个nest-backend后端：

| 功能 | admin-panel | uni-app |
|------|-------------|---------|
| 用户登录 | ✅ | ✅ |
| 用户管理 | ✅ (完整CRUD) | ❌ |
| 素材库管理 | ✅ (完整CRUD) | ✅ (只读) |
| 媒体生成 | ✅ | ✅ |
| 仪表盘 | ✅ | ❌ |
| 密码修改 | ✅ | ❌ |

**API基础路径：**
- admin-panel: `http://localhost:3000/api` (或 `/api` 代理)
- uni-app: `http://localhost:3000/api` (需配置manifest)

---

*文档结束*
