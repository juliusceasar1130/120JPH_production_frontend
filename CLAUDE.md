# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

- **SVW 数字化平台** - 基于 Vue 3 + TypeScript + Vite 的前端项目
- 平台：Windows，使用 Bash shell
- 包管理：pnpm（项目使用 pnpm-lock.yaml）

## 常用命令

```bash
# 开发
npm run dev              # 启动开发服务器（端口 3000）
npm run build:test       # 构建测试环境
npm run build:pro        # 构建生产环境

# 代码质量
npm run lint             # ESLint 检查
npm run fix              # ESLint 自动修复
npm run format           # Prettier 格式化
npm run lint:eslint      # ESLint 检查（带缓存）
npm run lint:style       # Stylelint 检查

# 测试
npm run test             # Vitest 运行测试
npm run test:ui           # Vitest UI 界面

# Git
npm run commitlint        # 提交信息规范检查
```

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3 (Composition API) |
| 语言 | TypeScript |
| 构建 | Vite |
| UI 库 | Element Plus |
| 图表 | ECharts |
| 状态管理 | Pinia |
| 路由 | Vue Router |
| HTTP | Axios |

## 目录结构

```
src/
├── api/          # API 接口封装（按模块：acl、product、rockpanel 等）
├── assets/       # 静态资源（icons 存放 SVG 图标）
├── components/   # 公共组件
├── directive/    # 自定义指令
├── layout/       # 布局组件
├── router/       # 路由配置
├── store/        # Pinia 状态管理
├── styles/       # 全局样式（variable.scss 定义全局变量）
├── utils/        # 工具函数
├── views/        # 页面组件
└── permission.ts # 路由权限控制
```

## 架构要点

**路径别名**：`@` 指向 `src/` 目录

**API 代理**：开发环境 `/api` 前缀请求代理到 `VITE_SERVE`（默认 `http://localhost:8080`）

**全局 SCSS**：每个 SCSS 文件自动引入 `@/styles/variable.scss`

**SVG 图标**：放在 `src/assets/icons/`，引用格式 `<use xlink:href="#icon-[dir]-[name]">`

**代码分包**（生产构建）：
- `vue`: vue + vue-router + pinia
- `elementPlus`: element-plus + icons
- `echarts`: echarts
- `utils`: axios + lodash + moment

**Mock 数据**：`mock/` 目录，开发环境下 `npm run dev` 自动启用

## 环境变量

| 变量 | 说明 |
|------|------|
| `VITE_APP_TITLE` | 应用标题 |
| `VITE_APP_BASE_API` | API 前缀（默认 `/api`）|
| `VITE_SERVE` | 后端服务地址（默认 `http://localhost:8080/`）|

环境文件：`.env.development`、`.env.production`、`.env.test`