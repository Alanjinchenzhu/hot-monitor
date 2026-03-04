import { vi } from 'vitest';
import type { User, Topic, Content, Alert } from '../api';

/**
 * Mock 用户数据
 */
export const mockUser: User = {
  id: 'user-1',
  email: 'test@example.com',
  username: 'testuser',
  role: 'USER',
  createdAt: '2026-01-01T00:00:00.000Z',
};

/**
 * Mock 话题数据
 */
export const mockTopic: Topic = {
  id: 'topic-1',
  name: 'AI 技术动态',
  description: '关注 AI 领域最新进展',
  keywords: ['GPT', 'LLM', 'AI'],
  isActive: true,
  sources: [],
  contentCount: 10,
  alertCount: 2,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

/**
 * Mock 内容数据
 */
export const mockContent: Content = {
  id: 'content-1',
  title: 'GPT-5 发布：AI 能力再上新台阶',
  summary: 'OpenAI 发布了最新的 GPT-5 模型，性能大幅提升...',
  originalText: null,
  sourceUrl: 'https://example.com/news/1',
  sourceType: 'TWITTER',
  sourceId: 'tweet-123',
  author: 'OpenAI',
  publishedAt: '2026-01-01T12:00:00.000Z',
  collectedAt: '2026-01-01T12:30:00.000Z',
  relevanceScore: 0.95,
  importanceLevel: 5,
  sentiment: 'POSITIVE',
  keywords: ['GPT', 'OpenAI', 'AI'],
  isVerified: true,
  topic: { id: 'topic-1', name: 'AI 技术动态' },
};

/**
 * Mock 告警数据
 */
export const mockAlert: Alert = {
  id: 'alert-1',
  name: 'AI 热点告警',
  description: '监控 AI 相关热点内容',
  condition: {
    minRelevanceScore: 0.8,
    minImportanceLevel: 4,
  },
  channels: ['websocket', 'email'],
  schedule: { type: 'immediate' },
  isActive: true,
  topic: { id: 'topic-1', name: 'AI 技术动态' },
  notificationCount: 5,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

/**
 * Mock API 响应
 */
export function mockApiResponse<T>(data: T, code = 200, message = 'success') {
  return {
    code,
    message,
    data,
    timestamp: Date.now(),
  };
}

/**
 * Mock 分页数据
 */
export function mockPaginatedData<T>(list: T[], total = list.length, page = 1, pageSize = 20) {
  return {
    list,
    total,
    page,
    pageSize,
  };
}

/**
 * 创建 Mock fetch
 */
export function createMockFetch(responses: Record<string, unknown>) {
  return vi.fn().mockImplementation(async (url: string) => {
    const key = Object.keys(responses).find(k => url.includes(k));
    if (key) {
      return {
        ok: true,
        json: async () => responses[key],
      };
    }
    return {
      ok: false,
      status: 404,
      json: async () => ({ code: 404, message: 'Not found' }),
    };
  });
}
