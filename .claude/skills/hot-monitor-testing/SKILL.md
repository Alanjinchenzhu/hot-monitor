---
name: hot-monitor-testing
description: Hot Monitor 项目测试规范。适用于 Vitest 测试框架。当用户要求编写或修改测试代码时，必须使用此 skill。触发关键词：写测试、单元测试、vitest、test。
---

# Hot Monitor 测试规范

## 一、测试框架

| 工具 | 用途 |
|------|------|
| Vitest | 测试框架 |
| @testing-library/react | React 组件测试 |
| @vitest/coverage-v8 | 代码覆盖率 |
| msw | API Mock |

---

## 二、测试文件规范

### 2.1 文件命名

| 类型 | 命名 | 示例 |
|------|------|------|
| 单元测试 | `*.test.ts` | `content.service.test.ts` |
| 组件测试 | `*.test.tsx` | `ContentCard.test.tsx` |
| 集成测试 | `*.integration.test.ts` | `api.integration.test.ts` |
| E2E 测试 | `*.e2e.test.ts` | `login.e2e.test.ts` |

### 2.2 文件位置

```
src/
├── services/
│   ├── content.service.ts
│   └── content.service.test.ts    # 测试文件与源文件同级
├── components/
│   ├── ContentCard.tsx
│   └── ContentCard.test.tsx
└── __tests__/
    ├── setup.ts                   # 测试配置
    └── mocks/                     # Mock 文件
```

---

## 三、单元测试模板

### 3.1 Service 测试

```typescript
/**
 * 内容服务测试
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { contentService } from '@/services/content';
import { prisma } from '@/lib/prisma';

// Mock Prisma
vi.mock('@/lib/prisma', () => ({
  prisma: {
    content: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      count: vi.fn(),
    },
  },
}));

describe('ContentService', () => {
  beforeEach(() => {
    // 重置所有 Mock
    vi.clearAllMocks();
  });

  describe('getList', () => {
    it('应该返回分页内容列表', async () => {
      // 准备测试数据
      const mockContents = [
        { id: '1', title: '测试内容1', sourceUrl: 'http://example.com/1', sourceType: 'TWITTER', sourceId: '1' },
        { id: '2', title: '测试内容2', sourceUrl: 'http://example.com/2', sourceType: 'TWITTER', sourceId: '2' },
      ];
      
      vi.mocked(prisma.content.findMany).mockResolvedValue(mockContents);
      vi.mocked(prisma.content.count).mockResolvedValue(2);

      // 执行测试
      const result = await contentService.getList({ page: 1, pageSize: 10 });

      // 验证结果
      expect(result.list).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(prisma.content.findMany).toHaveBeenCalledWith({
        where: {},
        skip: 0,
        take: 10,
        orderBy: { collectedAt: 'desc' },
      });
    });

    it('应该支持关键词搜索', async () => {
      const mockContents = [
        { id: '1', title: '热点新闻', sourceUrl: 'http://example.com/1', sourceType: 'TWITTER', sourceId: '1' },
      ];
      
      vi.mocked(prisma.content.findMany).mockResolvedValue(mockContents);
      vi.mocked(prisma.content.count).mockResolvedValue(1);

      const result = await contentService.getList({ keyword: '热点' });

      expect(result.list).toHaveLength(1);
      expect(result.list[0].title).toBe('热点新闻');
    });
  });

  describe('getById', () => {
    it('应该返回内容详情', async () => {
      const mockContent = { id: '1', title: '测试内容' };
      vi.mocked(prisma.content.findUnique).mockResolvedValue(mockContent as any);

      const result = await contentService.getById('1');

      expect(result).toEqual(mockContent);
    });

    it('内容不存在时应该返回 null', async () => {
      vi.mocked(prisma.content.findUnique).mockResolvedValue(null);

      const result = await contentService.getById('non-existent');

      expect(result).toBeNull();
    });
  });
});
```

### 3.2 Hook 测试

```typescript
/**
 * useContentList Hook 测试
 */
import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useContentList } from '@/hooks/useContentList';
import * as api from '@/api/content';

vi.mock('@/api/content');

describe('useContentList', () => {
  it('应该正确获取内容列表', async () => {
    const mockData = {
      list: [{ id: '1', title: '测试内容' }],
      total: 1,
      page: 1,
      pageSize: 20,
    };
    
    vi.mocked(api.getContents).mockResolvedValue(mockData);

    const { result } = renderHook(() => useContentList());

    // 初始状态
    expect(result.current.loading).toBe(true);

    // 等待数据加载完成
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.contents).toHaveLength(1);
    expect(result.current.total).toBe(1);
  });

  it('应该正确处理错误', async () => {
    vi.mocked(api.getContents).mockRejectedValue(new Error('网络错误'));

    const { result } = renderHook(() => useContentList());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('网络错误');
  });
});
```

---

## 四、组件测试模板

### 4.1 React 组件测试

```typescript
/**
 * ContentCard 组件测试
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ContentCard } from '@/components/ContentCard';

describe('ContentCard', () => {
  const mockContent = {
    id: '1',
    title: '测试标题',
    summary: '测试摘要',
    sourceUrl: 'https://example.com',
    sourceType: 'TWITTER',
    sourceId: 'twitter-1',
    collectedAt: '2026-03-05T00:00:00Z',
  };

  it('应该正确渲染内容标题', () => {
    render(<ContentCard content={mockContent} />);
    
    expect(screen.getByText('测试标题')).toBeInTheDocument();
  });

  it('应该正确渲染摘要', () => {
    render(<ContentCard content={mockContent} />);
    
    expect(screen.getByText('测试摘要')).toBeInTheDocument();
  });

  it('点击时应该触发 onClick 回调', () => {
    const handleClick = vi.fn();
    render(<ContentCard content={mockContent} onClick={handleClick} />);
    
    fireEvent.click(screen.getByText('测试标题'));
    
    expect(handleClick).toHaveBeenCalledWith(mockContent);
  });

  it('没有摘要时不应该渲染摘要区域', () => {
    const contentWithoutSummary = { ...mockContent, summary: null };
    render(<ContentCard content={contentWithoutSummary} />);
    
    expect(screen.queryByText('测试摘要')).not.toBeInTheDocument();
  });
});
```

---

## 五、API Mock 配置

### 5.1 MSW 配置

```typescript
// src/__tests__/mocks/handlers.ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  // 获取内容列表
  http.get('/api/contents', () => {
    return HttpResponse.json({
      code: 200,
      message: 'success',
      data: {
        list: [
          { id: '1', title: '测试内容1' },
          { id: '2', title: '测试内容2' },
        ],
        total: 2,
        page: 1,
        pageSize: 20,
      },
    });
  }),

  // 获取内容详情
  http.get('/api/contents/:id', ({ params }) => {
    return HttpResponse.json({
      code: 200,
      message: 'success',
      data: { id: params.id, title: '测试内容' },
    });
  }),
];
```

### 5.2 测试配置

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/__tests__/',
      ],
    },
  },
});
```

---

## 六、测试命令

```bash
# 运行所有测试
npm run test

# 运行特定文件测试
npm run test content.service.test.ts

# 运行测试并生成覆盖率报告
npm run test:coverage

# 监听模式
npm run test:watch

# 运行 UI 界面
npm run test:ui
```

---

## 七、测试最佳实践

### 7.1 测试原则

| 原则 | 说明 |
|------|------|
| AAA 模式 | Arrange（准备）→ Act（执行）→ Assert（断言） |
| 单一职责 | 每个测试只验证一个功能点 |
| 独立性 | 测试之间互不影响 |
| 可读性 | 测试代码要清晰易懂 |

### 7.2 Mock 使用原则

```typescript
// ✅ 推荐：只 Mock 外部依赖
vi.mock('@/lib/prisma');
vi.mock('@/api/content');

// ❌ 避免：Mock 被测试的模块本身
vi.mock('@/services/content');
```

### 7.3 断言最佳实践

```typescript
// ✅ 推荐：使用语义化断言
expect(result.list).toHaveLength(2);
expect(result.loading).toBe(true);
expect(handleClick).toHaveBeenCalled();

// ❌ 避免：过于宽泛的断言
expect(result).toBeDefined();
expect(result).toBeTruthy();
```
