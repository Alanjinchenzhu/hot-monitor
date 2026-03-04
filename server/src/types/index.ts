import { z } from 'zod';

/**
 * API 响应格式
 */
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

/**
 * 分页数据格式
 */
export interface PaginatedData<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * 分页查询参数
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationParams = z.infer<typeof paginationSchema>;

/**
 * 用户注册参数
 */
export const registerSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  username: z.string().min(3, '用户名至少3个字符').max(20, '用户名最多20个字符'),
  password: z.string().min(6, '密码至少6个字符').max(100, '密码最多100个字符'),
});

export type RegisterParams = z.infer<typeof registerSchema>;

/**
 * 用户登录参数
 */
export const loginSchema = z.object({
  email: z.string().email('邮箱格式不正确'),
  password: z.string().min(1, '请输入密码'),
});

export type LoginParams = z.infer<typeof loginSchema>;

/**
 * 创建话题参数
 */
export const createTopicSchema = z.object({
  name: z.string().min(1, '话题名称不能为空').max(100, '话题名称最多100个字符'),
  description: z.string().max(500, '描述最多500个字符').optional(),
  keywords: z.array(z.string()).min(1, '至少需要一个关键词'),
  sourceIds: z.array(z.string()).optional(),
});

export type CreateTopicParams = z.infer<typeof createTopicSchema>;

/**
 * 更新话题参数
 */
export const updateTopicSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  keywords: z.array(z.string()).min(1).optional(),
  sourceIds: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export type UpdateTopicParams = z.infer<typeof updateTopicSchema>;

/**
 * 创建通知规则参数
 */
export const createAlertSchema = z.object({
  name: z.string().min(1, '规则名称不能为空').max(100),
  description: z.string().max(500).optional(),
  topicId: z.string().optional(),
  condition: z.object({
    keywords: z.array(z.string()).optional(),
    minRelevanceScore: z.number().min(0).max(1).optional(),
    minImportanceLevel: z.number().int().min(1).max(5).optional(),
    sentiment: z.enum(['POSITIVE', 'NEUTRAL', 'NEGATIVE']).optional(),
    sourceTypes: z.array(z.string()).optional(),
  }),
  channels: z.array(z.enum(['websocket', 'email', 'webhook'])).min(1, '至少选择一个通知渠道'),
  schedule: z.object({
    type: z.enum(['immediate', 'interval', 'scheduled']),
    interval: z.number().int().min(1).optional(), // 分钟
    cron: z.string().optional(), // cron 表达式
  }).optional(),
  webhookUrl: z.string().url().optional(),
});

export type CreateAlertParams = z.infer<typeof createAlertSchema>;

/**
 * 内容查询参数
 */
export const contentQuerySchema = paginationSchema.extend({
  keyword: z.string().optional(),
  sourceType: z.string().optional(),
  topicId: z.string().optional(),
  sentiment: z.enum(['POSITIVE', 'NEUTRAL', 'NEGATIVE']).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  sortBy: z.enum(['collectedAt', 'relevanceScore', 'importanceLevel']).default('collectedAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type ContentQueryParams = z.infer<typeof contentQuerySchema>;
