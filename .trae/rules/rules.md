# Hot Monitor 开发规范

版本: v2.0
作者: zjc
更新: 2026-03-05

---

## 一、项目概述

**项目名称**: Hot Monitor - AI 驱动的热点内容监控与分发工具

**技术栈**:
- 前端: React 19 + Vite 7 + Tailwind CSS 4 + Aceternity UI
- 后端: Express 5 + TypeScript + Prisma + SQLite
- 实时通信: Socket.io
- AI 接口: OpenRouter
- 任务调度: node-cron

---

## 二、开发环境配置

### 2.1 必备工具

| 工具 | 版本 | 用途 |
|------|------|------|
| Node.js | 20.x LTS | JavaScript 运行时 |
| pnpm | 8.x | 包管理器（推荐） |
| VSCode | latest | 代码编辑器 |
| Git | 2.x | 版本控制 |

### 2.2 环境变量

复制 `.env.example` 为 `.env` 并配置：

```bash
NODE_ENV=development
PORT=3000
DATABASE_URL=file:./dev.db
JWT_SECRET=your-secret-key
OPENROUTER_API_KEY=your-api-key
```

---

## 三、Skill 使用指南

> **重要**: 以下 Skill 已将详细规范抽取为独立模块，请根据场景自动调用。

### 3.1 工具选择

| Skill | 触发场景 |
|-------|---------|
| **tool-selector** | 决定使用哪个 MCP 工具或 Skill 时 |

### 3.2 代码开发

| Skill | 触发场景 |
|-------|---------|
| **code-style** | 编写 TypeScript/JavaScript 代码时 |
| **ui-ux-pro-max** | **前端 UI 开发时必须使用**（包含设计系统、配色、排版等） |
| **hot-monitor-frontend** | 编写 Hot Monitor 前端代码时 |
| **hot-monitor-backend** | 编写 Hot Monitor 后端代码时 |

### 3.3 测试与部署

| Skill | 触发场景 |
|-------|---------|
| **hot-monitor-testing** | 编写或修改测试代码时 |
| **hot-monitor-deployment** | 部署、构建、配置 Docker 时 |

### 3.4 版本控制

| Skill | 触发场景 |
|-------|---------|
| **git-ops** | Git 提交、双仓库推送时 |

### 3.5 其他 Skills

| Skill | 触发场景 |
|-------|---------|
| **frontend-design** | 创建/美化前端界面、页面、组件 |
| **vue** | 编辑 .vue 文件、创建 Vue 组件 |
| **vitest** | 编写单元测试（通用） |
| **vite** | 配置 vite.config.ts、构建优化 |
| **canvas-design** | 创建海报、视觉设计 |
| **skill-creator** | 创建新技能、优化现有技能 |

---

## 四、MCP 工具

> **详细使用说明请参考 `tool-selector` skill**

### 4.1 已安装的 MCP

| MCP | 工具数量 | 用途 |
|-----|---------|------|
| **Docker MCP** | 19 | 容器管理、镜像构建、日志查看 |
| **Context7 MCP** | 2 | 技术文档查询、代码示例搜索 |
| **Firecrawl MCP** | 3 | 网页抓取、内容提取 |

### 4.2 常用场景

| 场景 | 推荐工具 |
|------|---------|
| 启动开发容器 (Redis/MySQL) | Docker MCP |
| 查看容器日志 | Docker MCP |
| 查询技术文档 | Context7 MCP |
| 抓取网页内容 | Firecrawl MCP |

### 4.3 未安装的 MCP

| MCP | 用途 | 安装命令 |
|-----|------|---------|
| GitHub MCP | GitHub 仓库管理 | `npx @modelcontextprotocol/server-github` |
| Gitee MCP | Gitee 仓库管理 | `npx @modelcontextprotocol/server-gitee` |

---

## 五、常用命令速查

| 命令 | 用途 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run test` | 运行测试 |
| `npm run lint` | 代码检查 |
| `npx prisma studio` | 打开数据库 GUI |
| `npx prisma migrate dev` | 创建并应用迁移 |

---

## 六、文件结构

```
hot-monitor/
├── frontend/          # 前端项目
│   ├── src/
│   │   ├── api/       # API 请求
│   │   ├── components/# 组件
│   │   ├── hooks/     # Hooks
│   │   ├── pages/     # 页面
│   │   ├── stores/    # 状态管理
│   │   └── utils/     # 工具函数
│   └── package.json
├── backend/           # 后端项目
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── routes/
│   │   └── middleware/
│   ├── prisma/
│   └── package.json
└── docs/              # 文档
```

---

## 七、更新日志

| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-03-05 | v2.0 | 将规范抽取为独立 Skills |
| 2026-03-05 | v1.0 | 初始版本 |
