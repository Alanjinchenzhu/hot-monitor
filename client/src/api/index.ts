const API_BASE = '/api';

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

interface PaginatedData<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * API 请求客户端
 */
class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok || data.code >= 400) {
      throw new Error(data.message || '请求失败');
    }

    return data;
  }

  async get<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async put<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async delete<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const api = new ApiClient();

// 认证 API
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ user: User; token: string }>('/auth/login', { email, password }),

  register: (email: string, username: string, password: string) =>
    api.post<{ user: User; token: string }>('/auth/register', { email, username, password }),

  me: () => api.get<User & { _count: { topics: number; alerts: number } }>('/auth/me'),

  changePassword: (oldPassword: string, newPassword: string) =>
    api.put<null>('/auth/password', { oldPassword, newPassword }),
};

// 话题 API
export const topicApi = {
  list: (page = 1, pageSize = 20) =>
    api.get<PaginatedData<Topic>>(`/topics?page=${page}&pageSize=${pageSize}`),

  get: (id: string) => api.get<Topic>(`/topics/${id}`),

  create: (data: CreateTopicParams) => api.post<Topic>('/topics', data),

  update: (id: string, data: Partial<CreateTopicParams>) =>
    api.put<Topic>(`/topics/${id}`, data),

  delete: (id: string) => api.delete<null>(`/topics/${id}`),

  toggle: (id: string) => api.post<Topic>(`/topics/${id}/toggle`),
};

// 内容 API
export const contentApi = {
  list: (params: ContentQueryParams) => {
    const query = new URLSearchParams(params as Record<string, string>);
    return api.get<PaginatedData<Content>>(`/contents?${query}`);
  },

  get: (id: string) => api.get<Content>(`/contents/${id}`),

  trending: (limit = 10) =>
    api.get<Content[]>(`/contents/trending/list?limit=${limit}`),

  stats: () => api.get<ContentStats>('/contents/stats/overview'),
};

// 告警 API
export const alertApi = {
  list: (page = 1, pageSize = 20) =>
    api.get<PaginatedData<Alert>>(`/alerts?page=${page}&pageSize=${pageSize}`),

  create: (data: CreateAlertParams) => api.post<Alert>('/alerts', data),

  update: (id: string, data: Partial<CreateAlertParams>) =>
    api.put<Alert>(`/alerts/${id}`, data),

  delete: (id: string) => api.delete<null>(`/alerts/${id}`),

  toggle: (id: string) => api.post<Alert>(`/alerts/${id}/toggle`),
};

// 数据源 API
export const sourceApi = {
  list: () => api.get<Source[]>('/sources'),

  status: (type: string) => api.get<SourceStatus>(`/sources/${type}/status`),

  init: () => api.post<{ created: number }>('/sources/init'),
};

// 通知 API
export const notificationApi = {
  list: (params?: { page?: number; status?: string; type?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>);
    return api.get<PaginatedData<Notification>>(`/notifications?${query}`);
  },

  unreadCount: () => api.get<{ count: number }>('/notifications/unread-count'),

  read: (id: string) => api.put<null>(`/notifications/${id}/read`),

  readAll: () => api.put<{ count: number }>('/notifications/read-all'),

  delete: (id: string) => api.delete<null>(`/notifications/${id}`),
};

// 类型定义
export interface User {
  id: string;
  email: string;
  username: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export interface Topic {
  id: string;
  name: string;
  description: string | null;
  keywords: string[];
  isActive: boolean;
  sources: { source: Source }[];
  contentCount: number;
  alertCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Source {
  id: string;
  name: string;
  type: string;
  config: Record<string, unknown>;
  isActive: boolean;
  lastSyncAt: string | null;
  syncStatus: string;
  contentCount: number;
  topicCount: number;
}

export interface SourceStatus {
  type: string;
  name: string;
  isActive: boolean;
  lastSyncAt: string | null;
  syncStatus: string;
  errorMessage: string | null;
}

export interface Content {
  id: string;
  title: string;
  summary: string | null;
  originalText: string | null;
  sourceUrl: string;
  sourceType: string;
  sourceId: string;
  author: string | null;
  publishedAt: string | null;
  collectedAt: string;
  relevanceScore: number | null;
  importanceLevel: number | null;
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | null;
  keywords: string[];
  isVerified: boolean | null;
  topic: { id: string; name: string } | null;
}

export interface ContentStats {
  totalCount: number;
  todayCount: number;
  weekCount: number;
  sourceStats: { sourceType: string; count: number }[];
  sentimentStats: { sentiment: string; count: number }[];
}

export interface Alert {
  id: string;
  name: string;
  description: string | null;
  condition: AlertCondition;
  channels: string[];
  schedule: AlertSchedule | null;
  isActive: boolean;
  topic: { id: string; name: string } | null;
  notificationCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AlertCondition {
  keywords?: string[];
  minRelevanceScore?: number;
  minImportanceLevel?: number;
  sentiment?: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
  sourceTypes?: string[];
}

export interface AlertSchedule {
  type: 'immediate' | 'interval' | 'scheduled';
  interval?: number;
  cron?: string;
}

export interface Notification {
  id: string;
  type: 'WEBSOCKET' | 'EMAIL' | 'WEBHOOK';
  status: 'PENDING' | 'SENT' | 'FAILED';
  content: string;
  error: string | null;
  sentAt: string | null;
  content: { id: string; title: string; sourceType: string } | null;
  alert: { id: string; name: string } | null;
  createdAt: string;
}

export interface CreateTopicParams {
  name: string;
  description?: string;
  keywords: string[];
  sourceIds?: string[];
}

export interface CreateAlertParams {
  name: string;
  description?: string;
  topicId?: string;
  condition: AlertCondition;
  channels: string[];
  schedule?: AlertSchedule;
  webhookUrl?: string;
}

export interface ContentQueryParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  sourceType?: string;
  topicId?: string;
  sentiment?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: string;
}
