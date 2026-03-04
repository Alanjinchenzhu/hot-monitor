---
name: tool-selector
description: 工具选择指南。当需要决定使用哪个 MCP 工具或 Skill 时必须参考此指南。包括 Docker MCP、Firecrawl MCP、Context7 MCP、GitHub MCP、Gitee MCP 的使用时机，以及 frontend-design、vue、vitest、vite、canvas-design、skill-creator 等 Skill 的触发场景。用户询问"用什么工具"、"怎么选择工具"、"什么时候用 X"时自动触发。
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

### 2.4 GitHub MCP

| 工具 | 触发场景 | 使用示例 |
|------|---------|---------|
| `create_repository` | 创建新的 GitHub 仓库 | "在 GitHub 创建一个新仓库" |
| `search_repositories` | 搜索 GitHub 仓库 | "搜索 React 相关的热门仓库" |
| `get_repository` | 获取仓库详细信息 | "查看某个仓库的详情" |
| `fork_repository` | Fork 仓库 | "Fork 这个仓库到我的账号" |
| `create_branch` | 创建分支 | "在仓库中创建新分支" |
| `create_pull_request` | 创建 Pull Request | "提交 PR 到主仓库" |
| `get_pull_request` | 获取 PR 详情 | "查看 PR 的详细信息" |
| `list_commits` | 查看提交历史 | "查看仓库的提交记录" |
| `get_file_contents` | 获取文件内容 | "读取仓库中的某个文件" |
| `push_files` | 推送文件到仓库 | "提交代码到 GitHub" |
| `create_issue` | 创建 Issue | "创建一个 Bug 报告" |
| `list_issues` | 列出 Issues | "查看仓库的 Issue 列表" |
| `update_issue` | 更新 Issue | "修改 Issue 状态" |
| `add_issue_comment` | 添加 Issue 评论 | "在 Issue 下发表评论" |
| `search_issues` | 搜索 Issues | "搜索包含关键词的 Issue" |
| `create_or_update_file` | 创建或更新文件 | "更新仓库中的文件" |
| `get_tree` | 获取目录树 | "查看仓库目录结构" |
| `get_branch` | 获取分支信息 | "查看分支详情" |
| `list_branches` | 列出所有分支 | "查看仓库的所有分支" |
| `get_me` | 获取当前用户信息 | "查看我的 GitHub 账号信息" |

**GitHub MCP 典型使用场景**:
- 创建和管理代码仓库
- 提交代码、创建 PR
- 管理 Issues 和项目协作
- 查看代码历史和分支

**配置要求**:
```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "ghp_xxxx"
      }
    }
  }
}
```

### 2.5 Gitee MCP

| 工具 | 触发场景 | 使用示例 |
|------|---------|---------|
| `create_repository` | 创建新的 Gitee 仓库 | "在 Gitee 创建一个新仓库" |
| `get_repository` | 获取仓库详细信息 | "查看 Gitee 仓库详情" |
| `fork_repository` | Fork 仓库 | "Fork 这个 Gitee 仓库" |
| `create_branch` | 创建分支 | "在 Gitee 仓库中创建分支" |
| `get_file_contents` | 获取文件内容 | "读取 Gitee 仓库中的文件" |
| `create_or_update_file` | 创建或更新文件 | "提交代码到 Gitee" |
| `push_files` | 批量推送文件 | "批量提交多个文件" |
| `list_commits` | 查看提交历史 | "查看 Gitee 仓库的提交记录" |
| `get_branch` | 获取分支信息 | "查看 Gitee 分支详情" |
| `list_branches` | 列出所有分支 | "查看 Gitee 仓库的所有分支" |
| `create_issue` | 创建 Issue | "在 Gitee 创建 Issue" |
| `list_issues` | 列出 Issues | "查看 Gitee 的 Issue 列表" |
| `update_issue` | 更新 Issue | "修改 Gitee Issue 状态" |
| `get_user` | 获取用户信息 | "查看 Gitee 账号信息" |
| `search_repositories` | 搜索仓库 | "搜索 Gitee 上的仓库" |

**Gitee MCP 典型使用场景**:
- 国内代码托管和协作
- 创建和管理 Gitee 仓库
- 提交代码、管理分支
- Issue 跟踪和项目管理

**配置要求**:
```json
{
  "mcpServers": {
    "gitee": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-gitee"],
      "env": {
        "GITEE_ACCESS_TOKEN": "xxxx"
      }
    }
  }
}
```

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
    ├─ Git/代码托管相关？
    │   ├─ GitHub 仓库操作 → GitHub MCP
    │   ├─ Gitee 仓库操作 → Gitee MCP
    │   └─ 双仓库推送 → GitHub MCP + Gitee MCP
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
| "创建 GitHub 仓库" | GitHub MCP |
| "提交代码到 GitHub" | GitHub MCP |
| "创建 Gitee 仓库" | Gitee MCP |
| "提交代码到 Gitee" | Gitee MCP |
| "双仓库推送" | GitHub MCP + Gitee MCP |
| "查看 GitHub PR" | GitHub MCP |
| "创建 Issue" | GitHub MCP / Gitee MCP |

---

## 五、双仓库推送流程

当用户要求"提交代码"或"推送到远程仓库"时：

```
1. 检查本地 Git 状态
   └─ git status

2. 检查远程仓库配置
   └─ git remote -v

3. 如果没有远程仓库
   ├─ GitHub: 使用 GitHub MCP 创建仓库
   └─ Gitee: 使用 Gitee MCP 创建仓库

4. 配置远程仓库
   ├─ git remote add github https://github.com/user/repo.git
   └─ git remote add gitee https://gitee.com/user/repo.git

5. 推送代码
   ├─ git push github main
   └─ git push gitee main
```

---

## 六、Token 获取指南

### GitHub Token

1. 访问 https://github.com/settings/tokens
2. 点击 "Generate new token (classic)"
3. 勾选权限：
   - `repo` (完整仓库访问)
   - `workflow` (GitHub Actions)
   - `user` (用户信息)
4. 生成并保存 Token

### Gitee Token

1. 访问 https://gitee.com/profile/personal_access_tokens
2. 点击 "生成新令牌"
3. 勾选权限：
   - `projects` (项目)
   - `pull_requests` (PR)
   - `issues` (Issue)
4. 生成并保存 Token
