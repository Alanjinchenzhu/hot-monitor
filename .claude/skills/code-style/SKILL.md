---
name: code-style
description: 代码风格规范。编写 TypeScript/JavaScript 代码时必须遵循此规范。包括命名规范、注释规范、错误处理模式。用户请求"写代码"、"创建函数"、"添加类"时自动应用此规范。
---

# 代码风格规范

## 一、命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 文件名 | kebab-case | `content-service.ts` |
| 类名 | PascalCase | `ContentService` |
| 函数/变量 | camelCase | `getContents` |
| 常量 | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| 类型/接口 | PascalCase | `ContentItem` |
| 枚举 | PascalCase | `SourceType` |

---

## 二、TypeScript 代码模板

### 2.1 函数注释模板

```typescript
/**
 * 获取热点内容列表
 * @description 分页查询热点内容，支持关键词搜索和来源筛选
 * @param params 查询参数
 * @returns 热点内容分页数据
 */
async function getContents(params: QueryParams): Promise<PaginatedData<Content>> {
  const { page = 1, pageSize = 20, keyword, sourceType } = params;
  
  const where: Prisma.ContentWhereInput = {};
  
  if (keyword) {
    where.OR = [
      { title: { contains: keyword } },
      { summary: { contains: keyword } },
    ];
  }
  
  if (sourceType) {
    where.sourceType = sourceType;
  }
  
  const [list, total] = await Promise.all([
    prisma.content.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { collectedAt: 'desc' },
    }),
    prisma.content.count({ where }),
  ]);
  
  return { list, total, page, pageSize };
}
```

### 2.2 文件头注释模板

```typescript
/**
 * @file content-service.ts
 * @description 热点内容服务层，处理内容的增删改查和 AI 分析
 * @author zjc
 * @date 2026-03-05
 */

// ========== 常量定义 ==========
const DEFAULT_PAGE_SIZE = 20;

// ========== 类型定义 ==========
interface ContentQuery {
  keyword?: string;
  sourceType?: SourceType;
  page?: number;
  pageSize?: number;
}

// ========== 服务实现 ==========
/**
 * 内容服务类
 * @description 提供内容的 CRUD 操作和 AI 分析功能
 */
export class ContentService {
  /**
   * 获取内容详情
   * @param id 内容 ID
   * @returns 内容详情或 null
   */
  async getById(id: string): Promise<Content | null> {
    // 实现逻辑...
  }
}
```

---

## 三、错误处理规范

### 3.1 统一错误类

```typescript
/**
 * 统一错误处理类
 */
class AppError extends Error {
  constructor(
    public message: string,
    public code: string = 'UNKNOWN_ERROR',
    public statusCode: number = 500
  ) {
    super(message);
  }
}

// 使用示例
async function getContent(id: string) {
  const content = await prisma.content.findUnique({ where: { id } });
  
  if (!content) {
    throw new AppError('内容不存在', 'CONTENT_NOT_FOUND', 404);
  }
  
  return content;
}
```

### 3.2 错误码定义

| 错误码 | HTTP 状态码 | 说明 |
|--------|------------|------|
| `CONTENT_NOT_FOUND` | 404 | 内容不存在 |
| `INVALID_PARAMS` | 400 | 参数验证失败 |
| `UNAUTHORIZED` | 401 | 未授权 |
| `FORBIDDEN` | 403 | 禁止访问 |
| `INTERNAL_ERROR` | 500 | 服务器内部错误 |

---

## 四、代码组织规范

### 4.1 文件结构

```typescript
// 1. 导入语句（按类型分组）
import { Router } from 'express';           // 外部依赖
import { prisma } from '@/lib/prisma';      // 内部模块
import { Content } from '@/types/content';  // 类型定义

// 2. 常量定义
const DEFAULT_PAGE_SIZE = 20;

// 3. 类型定义
interface QueryParams { ... }

// 4. 主要实现
export class ContentService { ... }

// 5. 辅助函数
function buildWhereClause() { ... }
```

### 4.2 导出规范

```typescript
// ✅ 推荐：命名导出
export const contentService = { ... };
export type { Content, ContentQuery };

// ✅ 推荐：默认导出（仅用于模块主入口）
export default router;

// ❌ 避免：混合导出
export { service }; export default router;
```

---

## 五、代码质量检查

### 5.1 必须遵循

- 所有函数必须有中文注释说明用途
- 复杂逻辑必须有行内注释解释
- 使用 TypeScript 严格模式
- 避免使用 `any` 类型

### 5.2 禁止事项

- ❌ 禁止在生产代码中使用 `console.log`
- ❌ 禁止硬编码敏感信息（密钥、密码等）
- ❌ 禁止未处理的 Promise rejection
- ❌ 禁止深层嵌套（超过 3 层）
