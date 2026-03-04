import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import * as api from '../api';

// Mock API
vi.mock('../api', () => ({
  contentApi: {
    stats: vi.fn(),
    trending: vi.fn(),
  },
}));

const mockStats = {
  totalCount: 1000,
  todayCount: 50,
  weekCount: 350,
  sourceStats: [
    { sourceType: 'TWITTER', count: 200 },
    { sourceType: 'WEIBO', count: 150 },
  ],
  sentimentStats: [
    { sentiment: 'POSITIVE', count: 100 },
    { sentiment: 'NEUTRAL', count: 80 },
    { sentiment: 'NEGATIVE', count: 20 },
  ],
};

const mockTrending = [
  {
    id: 'content-1',
    title: 'GPT-5 发布',
    summary: 'OpenAI 发布最新模型',
    sourceUrl: 'https://example.com/1',
    sourceType: 'TWITTER',
    sourceId: '1',
    author: 'OpenAI',
    publishedAt: '2026-01-01T00:00:00.000Z',
    collectedAt: '2026-01-01T00:00:00.000Z',
    relevanceScore: 0.95,
    importanceLevel: 5,
    sentiment: 'POSITIVE' as const,
    keywords: ['GPT', 'AI'],
    isVerified: true,
    topic: null,
    originalText: null,
  },
];

const renderWithRouter = (component: React.ReactNode) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

/**
 * Dashboard 页面测试
 */
describe('Dashboard Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (api.contentApi.stats as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: mockStats,
    });
    (api.contentApi.trending as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: mockTrending,
    });
  });

  it('应该显示加载状态', () => {
    renderWithRouter(<Dashboard />);
    // 骨架屏应该显示
    const skeletons = document.querySelectorAll('.skeleton');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('应该显示统计数据', async () => {
    renderWithRouter(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('1,000')).toBeInTheDocument();
      expect(screen.getByText('50')).toBeInTheDocument();
      expect(screen.getByText('350')).toBeInTheDocument();
    });
  });

  it('应该显示热门内容', async () => {
    renderWithRouter(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('GPT-5 发布')).toBeInTheDocument();
    });
  });

  it('应该显示数据源分布', async () => {
    renderWithRouter(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('TWITTER')).toBeInTheDocument();
      expect(screen.getByText('WEIBO')).toBeInTheDocument();
    });
  });

  it('应该显示情感分析分布', async () => {
    renderWithRouter(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('正面')).toBeInTheDocument();
      expect(screen.getByText('中性')).toBeInTheDocument();
      expect(screen.getByText('负面')).toBeInTheDocument();
    });
  });

  it('应该处理 API 错误', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    (api.contentApi.stats as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('API Error'));

    renderWithRouter(<Dashboard />);

    await waitFor(() => {
      expect(consoleError).toHaveBeenCalled();
    });

    consoleError.mockRestore();
  });

  it('应该显示空状态', async () => {
    (api.contentApi.stats as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: {
        totalCount: 0,
        todayCount: 0,
        weekCount: 0,
        sourceStats: [],
        sentimentStats: [],
      },
    });
    (api.contentApi.trending as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: [],
    });

    renderWithRouter(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('暂无热门内容')).toBeInTheDocument();
    });
  });
});
