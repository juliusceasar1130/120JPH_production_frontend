# SVW 数字化平台

基于 Vue 3 + TypeScript + Vite 构建的数字化管理平台。

## 技术栈

- **框架**: Vue 3 (Composition API + `<script setup>`)
- **语言**: TypeScript
- **构建**: Vite
- **UI 组件**: Element Plus
- **图表**: ECharts
- **状态管理**: Pinia
- **路由**: Vue Router
- **HTTP**: Axios

## 开发

```bash
# 安装依赖
pnpm install

# 启动开发服务器 (http://localhost:3000)
pnpm run dev

# 类型检查
pnpm run build

# 构建生产环境
pnpm run build:pro
```

## 代码质量

```bash
pnpm run lint       # ESLint 检查
pnpm run fix        # ESLint 自动修复
pnpm run format     # Prettier 格式化
pnpm run test        # 运行测试
pnpm run commitlint  # 提交信息检查
```

## 项目结构

```
src/
├── api/        # API 接口（按业务模块组织）
├── assets/     # 静态资源（icons: SVG 图标）
├── components/ # 公共组件
├── directive/  # 自定义指令
├── layout/     # 布局组件
├── router/     # 路由配置
├── store/      # Pinia 状态管理
├── styles/     # 全局样式
├── utils/      # 工具函数
└── views/      # 页面组件
```

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `VITE_APP_TITLE` | 应用标题 | SVW数字化平台 |
| `VITE_APP_BASE_API` | API 前缀 | `/api` |
| `VITE_SERVE` | 后端服务地址 | `http://localhost:8080/` |

## 环境

- `.env.development` - 开发环境
- `.env.test` - 测试环境
- `.env.production` - 生产环境

## 部署

项目支持 Docker 部署，详见 [DOCKER_DEPLOYMENT.md](DOCKER_DEPLOYMENT.md) 和 `docker-compose.yml`、`Dockerfile`。