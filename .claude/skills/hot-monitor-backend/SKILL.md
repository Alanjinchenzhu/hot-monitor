---
name: hot-monitor-backend
description: Hot Monitor 项目后端开发规范。适用于 Express 5 + TypeScript + Prisma + SQLite 技术栈。当用户要求编写或修改 Hot Monitor 项目后端代码时，必须使用此 skill。
---

# Hot Monitor 后端开发规范

## 一、技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Express | 5.x | Web 框架 |
| TypeScript | 5.x | 类型系统 |
| Prisma | 5.x | ORM |
| SQLite | 3.x | 数据库 |
| Socket.io | 4.x | 实时通信 |
| node-cron | 3.x | 任务调度 |
| OpenRouter | - | AI 接口 |

---

## 二、Express 路由规范

### 2.1 路由模板

```typescript
/**
 * 内容路由
 * @description 处理内容相关的 HTTP 请求
 */
import { Router } from 'express';
import { validateRequest } from '@/middleware/validate';
import { contentController } from '@/controllers/content';
import { contentSchema } from '@/validators/content';

const router = Router();

// 获取内容列表
router.get(
  '/',
  validateRequest(contentSchema.query),
  contentController.list
);

// 获取内容详情
router.get(
  '/:id',
  validateRequest(contentSchema.params),
  contentController.getById
);

// 创建内容
router.post(
  '/',
  validateRequest(contentSchema.create),
  contentController.create
);

// 更新内容
router.put(
  '/:id',
  validateRequest(contentSchema.update),
  contentController.update
);

// 删除内容
router.delete(
  '/:id',
  validateRequest(contentSchema.params),
  contentController.delete
);

export default router;
```

### 2.2 路由命名规范

| 操作 | HTTP 方法 | 路径 | 说明 |
|------|----------|------|------|
| 列表 | GET | `/api/contents` | 获取列表 |
| 详情 | GET | `/api/contents/:id` | 获取详情 |
| 创建 | POST | `/api/contents` | 创建资源 |
| 更新 | PUT | `/api/contents/:id` | 完整更新 |
| 部分 | PATCH | `/api/contents/:id` | 部分更新 |
| 删除 | DELETE | `/api/contents/:id` | 删除资源 |

---

## 三、Controller 规范

### 3.1 Controller 模板

```typescript
/**
 * 内容控制器
 */
import { Request, Response, NextFunction } from 'express';
import { contentService } from '@/services/content';

export const contentController = {
  /**
   * 获取内容列表
   */
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await contentService.getList(req.query);
      res.json({
        code: 200,
        message: 'success',
        data: result,
        timestamp: Date.now(),
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * 获取内容详情
   */
  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await contentService.getById(id);
      res.json({
        code: 200,
        message: 'success',
        data: result,
        timestamp: Date.now(),
      });
    } catch (error) {
      next(error);
    }
  },
};
```

### 3.2 响应格式

```typescript
// 成功响应
{
  "code": 200,
  "message": "success",
  "data": { ... },
  "timestamp": 1709600000000
}

// 分页响应
{
  "code": 200,
  "message": "success",
  "data": {
    "list": [...],
    "total": 100,
    "page": 1,
    "pageSize": 20
  },
  "timestamp": 1709600000000
}

// 错误响应
{
  "code": 404,
  "message": "内容不存在",
  "data": null,
  "timestamp": 1709600000000
}
```

---

## 四、Service 规范

### 4.1 Service 模板

```typescript
/**
 * 内容服务
 * @description 处理内容的业务逻辑
 */
import { prisma } from '@/lib/prisma';
import { AppError } from '@/utils/error';

export const contentService = {
  /**
   * 获取内容列表
   */
  async getList(params: QueryParams) {
    const { page = 1, pageSize = 20, keyword, sourceType } = params;
    
    const where = this.buildWhereClause({ keyword, sourceType });
    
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
  },

  /**
   * 构建查询条件
   */
  buildWhereClause(params: { keyword?: string; sourceType?: string }) {
    const where: Prisma.ContentWhereInput = {};
    
    if (params.keyword) {
      where.OR = [
        { title: { contains: params.keyword } },
        { summary: { contains: params.keyword } },
      ];
    }
    
    if (params.sourceType) {
      where.sourceType = params.sourceType as SourceType;
    }
    
    return where;
  },
};
```

---

## 五、Prisma 规范

### 5.1 查询优化

```typescript
// ✅ 推荐：使用事务处理关联操作
async function createTopicWithAlerts(data: CreateTopicDTO) {
  return prisma.$transaction(async (tx) => {
    const topic = await tx.topic.create({
      data: {
        name: data.name,
        keywords: JSON.stringify(data.keywords),
        sources: JSON.stringify(data.sources),
        userId: data.userId,
      },
    });
    
    if (data.alerts) {
      await tx.alert.createMany({
        data: data.alerts.map(alert => ({
          ...alert,
          topicId: topic.id,
          userId: data.userId,
        })),
      });
    }
    
    return topic;
  });
}

// ✅ 推荐：使用 select 优化查询性能
async function getContentSummary(id: string) {
  return prisma.content.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      summary: true,
      sourceType: true,
      collectedAt: true,
    },
  });
}

// ✅ 推荐：批量操作
async function batchCreateContents(contents: Content[]) {
  return prisma.content.createMany({
    data: contents,
    skipDuplicates: true,
  });
}
```

### 5.2 常用查询模式

```typescript
// 分页查询
const list = await prisma.content.findMany({
  where: { sourceType: 'TWITTER' },
  skip: (page - 1) * pageSize,
  take: pageSize,
  orderBy: { collectedAt: 'desc' },
});

// 关联查询
const topicWithAlerts = await prisma.topic.findUnique({
  where: { id },
  include: {
    alerts: true,
    contents: {
      take: 10,
      orderBy: { collectedAt: 'desc' },
    },
  },
});

// 聚合查询
const stats = await prisma.content.groupBy({
  by: ['sourceType'],
  _count: { id: true },
  where: { collectedAt: { gte: startDate } },
});
```

---

## 六、错误处理规范

### 6.1 错误类定义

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

// 预定义错误
export const Errors = {
  NOT_FOUND: (resource: string) => new AppError(`${resource}不存在`, 'NOT_FOUND', 404),
  INVALID_PARAMS: (detail: string) => new AppError(`参数错误: ${detail}`, 'INVALID_PARAMS', 400),
  UNAUTHORIZED: () => new AppError('未授权', 'UNAUTHORIZED', 401),
  FORBIDDEN: () => new AppError('禁止访问', 'FORBIDDEN', 403),
};
```

### 6.2 全局错误处理中间件

```typescript
/**
 * 全局错误处理中间件
 */
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      code: err.statusCode,
      message: err.message,
      data: null,
      timestamp: Date.now(),
    });
  }

  // 未知错误
  console.error('Unhandled error:', err);
  res.status(500).json({
    code: 500,
    message: '服务器内部错误',
    data: null,
    timestamp: Date.now(),
  });
}
```

---

## 七、目录结构

```
backend/src/
├── controllers/    # 控制器
├── services/       # 服务层
├── routes/         # 路由定义
├── middleware/     # 中间件
│   ├── auth.ts     # 认证中间件
│   ├── validate.ts # 验证中间件
│   └── error.ts    # 错误处理
├── validators/     # 请求验证
├── lib/            # 第三方库封装
│   ├── prisma.ts   # Prisma 客户端
│   └── socket.ts   # Socket.io
├── utils/          # 工具函数
├── types/          # 类型定义
├── config/         # 配置文件
└── app.ts          # 应用入口
```

---

## 八、中间件规范

### 8.1 认证中间件

```typescript
/**
 * JWT 认证中间件
 */
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    throw Errors.UNAUTHORIZED();
  }
  
  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch {
    throw Errors.UNAUTHORIZED();
  }
}
```

### 8.2 验证中间件

```typescript
/**
 * 请求验证中间件
 */
export function validateRequest(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    
    if (!result.success) {
      throw Errors.INVALID_PARAMS(result.error.message);
    }
    
    next();
  };
}
```

---

## 九、Socket.io 规范

### 9.1 事件定义

```typescript
// 服务端事件
export const ServerEvents = {
  CONTENT_NEW: 'content:new',
  CONTENT_UPDATE: 'content:update',
  ALERT_TRIGGER: 'alert:trigger',
} as const;

// 客户端事件
export const ClientEvents = {
  SUBSCRIBE_TOPIC: 'subscribe:topic',
  UNSUBSCRIBE_TOPIC: 'unsubscribe:topic',
} as const;
```

### 9.2 推送服务

```typescript
/**
 * 实时推送服务
 */
export const pushService = {
  /**
   * 推送新内容
   */
  pushNewContent(content: Content) {
    io.emit(ServerEvents.CONTENT_NEW, content);
  },

  /**
   * 推送话题更新
   */
  pushToTopic(topicId: string, content: Content) {
    io.to(`topic:${topicId}`).emit(ServerEvents.CONTENT_NEW, content);
  },
};
```
