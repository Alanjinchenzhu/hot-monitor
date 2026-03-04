---
name: tool-selector
description: 工具选择指南。当需要决定使用哪个 MCP 工具或 Skill 时必须参考此指南。包括 Docker MCP、Firecrawl MCP、Context7 MCP 的使用时机，以及 frontend-design、vue、vitest、vite、canvas-design、skill-creator 等 Skill 的触发场景。用户询问"用什么工具"、"怎么选择工具"、"什么时候用 X"时自动触发。
---

# 工具选择指南

## 一、Skill 使用时机

### 1.1 前端开发 Skills

| Skill | 触发场景 | 使用说明 |
|-------|---------|---------|
| **frontend-design** | 创建/美化前端界面、页面、组件 | 自动生成高质量 UI 代码，避免 AI 风格。用于：新建页面、设计组件、响应式布局 |
| **vue** | 编辑 .vue 文件、创建 Vue 组件 | 提供 Composition API 最佳实践。用于：Vue 组件开发、composables 编写 |
| **vitest** | 编写单元测试、配置测试环境 | 生成测试用例和 mock 实现。用于：测试文件创建、测试配置 |
| **vite** | 配置 vite.config.ts、构建优化 | 处理构建配置和插件问题。用于：Vite 配置修改、构建问题排查 |

### 1.2 设计与创作 Skills

| Skill | 触发场景 | 使用说明 |
|-------|---------|---------|
| **canvas-design** | 创建海报、视觉设计 | 生成 PNG/PDF 视觉作品。用于：海报设计、宣传图制作 |
| **skill-creator** | 创建新技能、优化现有技能 | 开发可复用的 AI 技能模块。用于：新建 Skill、改进现有 Skill |

---

## 二、MCP 工具使用时机

### 2.1 Docker MCP

| 工具 | 触发场景 | 使用示例 |
|------|---------|---------|
| `mcp_docker_list_containers` | 查看运行中的容器状态 | "查看当前运行的容器" |
| `mcp_docker_run_container` | 启动新的服务容器 | "启动一个 Redis 容器" |
| `mcp_docker_build_image` | 构建项目 Docker 镜像 | "构建这个项目的 Docker 镜像" |
| `mcp_docker_fetch_container_logs` | 排查容器运行问题 | "查看 XXX 容器的日志" |
| `mcp_docker_stop_container` | 停止不需要的容器 | "停止 Redis 容器" |
| `mcp_docker_remove_container` | 删除容器 | "删除 XXX 容器" |
| `mcp_docker_list_images` | 查看可用镜像 | "列出所有 Docker 镜像" |
| `mcp_docker_pull_image` | 拉取镜像 | "拉取 nginx:alpine 镜像" |

**Docker MCP 典型使用场景**:
- 启动本地开发服务（Redis、PostgreSQL、MySQL 等）
- 查看容器日志排查问题
- 构建和部署应用镜像
- 管理容器生命周期

### 2.2 Firecrawl MCP

| 工具 | 触发场景 | 使用示例 |
|------|---------|---------|
| `mcp_firecrawl_scrape` | 抓取网页内容、提取结构化数据 | "抓取 HackerNews 首页的热门文章" |
| `mcp_firecrawl_check_crawl_status` | 检查抓取任务进度 | "检查抓取任务状态" |

**Firecrawl MCP 典型使用场景**:
- 抓取网页内容进行分析
- 提取网页中的结构化数据（价格、文章列表等）
- 获取网页的品牌设计信息

### 2.3 Context7 MCP

| 工具 | 触发场景 | 使用示例 |
|------|---------|---------|
| `mcp_context7_resolve-library-id` | 查找技术库的文档 ID | "查找 React 的文档" |
| `mcp_context7_query-docs` | 查询技术文档和代码示例 | "React 19 的 use() hook 怎么用" |

**Context7 MCP 典型使用场景**:
- 查询技术文档（React、Prisma、Tailwind 等）
- 查找 API 用法和代码示例
- 了解框架最新特性

**使用流程**:
1. 先调用 `resolve-library-id` 获取文档 ID
2. 再调用 `query-docs` 查询具体问题

---

## 三、工具选择决策树

```
用户请求
    │
    ├─ 前端开发相关？
    │   ├─ 创建新页面/组件 → frontend-design
    │   ├─ Vue 组件开发 → vue
    │   ├─ 测试编写 → vitest
    │   └─ 构建配置 → vite
    │
    ├─ 后端开发相关？
    │   ├─ 数据库操作 → 直接编写 Prisma 代码
    │   ├─ API 开发 → 直接编写 Express 代码
    │   └─ 技术文档查询 → Context7 MCP
    │
    ├─ 部署运维相关？
    │   ├─ 容器管理 → Docker MCP
    │   ├─ 网页抓取 → Firecrawl MCP
    │   └─ 视觉设计 → canvas-design
    │
    └─ 技能开发？
        └─ skill-creator
```

---

## 四、快速决策表

| 用户意图 | 推荐工具 |
|---------|---------|
| "创建一个新页面" | frontend-design |
| "写一个 Vue 组件" | vue |
| "写单元测试" | vitest |
| "配置 Vite" | vite |
| "设计海报" | canvas-design |
| "创建新 Skill" | skill-creator |
| "启动 Redis 容器" | Docker MCP |
| "查看容器日志" | Docker MCP |
| "抓取网页内容" | Firecrawl MCP |
| "查询 React 文档" | Context7 MCP |
| "Prisma 怎么用" | Context7 MCP |
