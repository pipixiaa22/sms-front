# 统一短信推送平台前端

基于 Vue3 + TypeScript + Ant Design Vue + Pinia 构建的现代化短信推送平台前端应用。

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **TypeScript** - 类型安全的 JavaScript
- **Vite** - 快速的前端构建工具
- **Ant Design Vue** - 企业级 UI 组件库
- **Pinia** - Vue 状态管理库
- **Axios** - HTTP 请求库
- **Vue Router** - Vue.js 官方路由管理器

## 功能特性

### 1. 用户认证
- 用户名密码登录
- Token 自动续期
- 路由守卫权限控制

### 2. 仪表盘
- 今日发送量统计
- 失败量统计
- 成功率展示
- 7天发送趋势图表

### 3. 短信发送
- 多手机号批量发送
- 模板选择
- 动态参数填写
- 发送预览
- 发送确认弹窗

### 4. 模板管理
- 模板列表展示
- 新增模板
- 编辑模板
- 删除模板
- 变量管理

### 5. 发送记录
- 发送记录列表
- 状态筛选
- 手机号搜索
- 日期范围筛选
- 分页展示

## 项目结构

```
src/
├── api/              # API 接口封装
│   ├── auth.ts      # 认证相关接口
│   └── sms.ts       # 短信相关接口
├── components/       # 公共组件
│   └── Layout.vue   # 主布局组件
├── stores/          # Pinia 状态管理
│   └── user.ts      # 用户状态管理
├── utils/           # 工具函数
│   └── request.ts   # Axios 请求封装
├── views/           # 页面组件
│   ├── Login.vue    # 登录页面
│   ├── Dashboard.vue # 仪表盘页面
│   ├── SmsSend.vue  # 短信发送页面
│   ├── SmsTemplate.vue # 模板管理页面
│   └── SmsRecord.vue # 发送记录页面
├── types/           # TypeScript 类型定义
│   └── index.ts     # 类型定义文件
├── router/          # 路由配置
│   └── index.ts     # 路由配置和守卫
├── App.vue          # 根组件
└── main.ts          # 应用入口文件
```

## 快速开始

### 安装依赖

```bash
pnpm install
```

### 开发环境运行

```bash
pnpm dev
```

### 构建生产版本

```bash
pnpm build
```

### 预览构建结果

```bash
pnpm preview
```

## 环境配置

在 `.env` 文件中配置以下环境变量：

```env
# API 基础地址
VITE_API_BASE_URL=http://localhost:3000/api

# 应用标题
VITE_APP_TITLE=统一短信推送平台
```

## 代码规范

- 使用 TypeScript 进行类型约束
- 组件使用 `<script setup>` 语法
- 状态管理使用 Pinia
- 组件代码不超过 300 行
- 使用 Ant Design Vue 组件库
- 遵循 Vue 3 组合式 API 规范

## 接口规范

所有 API 接口遵循 RESTful 设计规范，返回统一格式：

```typescript
interface ApiResponse<T = any> {
  code: number      // 状态码，0 表示成功
  message: string   // 消息提示
  data: T           // 响应数据
}
```

## 路由权限

- `/login` - 无需认证即可访问
- 其他路由 - 需要登录认证
- 未认证用户自动跳转到登录页
- Token 失效自动跳转到登录页

## 功能详解

### 短信发送流程

1. 输入手机号（支持多个，逗号分隔）
2. 选择短信模板
3. 填写模板参数
4. 预览短信内容
5. 确认发送
6. 查看发送结果

### 模板管理

1. 创建模板：填写名称、内容、变量
2. 变量格式：使用 `{变量名}` 格式
3. 模板预览：实时显示变量替换效果
4. 模板编辑：修改模板信息
5. 模板删除：删除无用模板

### 发送记录查询

1. 手机号搜索：精确匹配手机号
2. 状态筛选：成功、失败、待发送
3. 日期范围：选择发送时间段
4. 分页展示：支持分页和每页数量设置

## 开发说明

### 新增页面

1. 在 `src/views/` 目录下创建 Vue 组件
2. 在 `src/router/index.ts` 中添加路由配置
3. 如果需要，在 `src/api/` 中添加对应的 API 接口
4. 在 `src/types/index.ts` 中添加相关的 TypeScript 类型

### 新增 API 接口

1. 在对应的 API 文件中添加接口函数
2. 使用封装的 `request` 工具发送请求
3. 添加 TypeScript 类型定义
4. 在组件中调用 API 并处理响应

### 状态管理

1. 在 `src/stores/` 目录下创建 Pinia store
2. 使用 `defineStore` 定义 store
3. 在组件中使用 `useStore` 获取状态
4. 状态变更会自动触发组件更新

## 部署说明

1. 构建生产版本：`pnpm build`
2. 将 `dist` 目录部署到 Web 服务器
3. 配置 API 接口地址
4. 配置域名和 HTTPS（如果需要）

## 注意事项

- 确保后端 API 服务正常运行
- 配置正确的 API 基础地址
- 处理跨域问题（如需要）
- 定期清理过期 Token
- 监控短信发送量和成功率

## 联系支持

如有问题或建议，请联系开发团队。
