---
name: hot-monitor-frontend
description: Hot Monitor 项目前端开发规范。适用于 React 19 + Vite 7 + Tailwind CSS 4 + Aceternity UI 技术栈。当用户要求编写或修改 Hot Monitor 项目前端代码时，必须使用此 skill。
---

# Hot Monitor 前端开发规范

> **重要**: 前端 UI 开发时必须配合使用 **ui-ux-pro-max** skill，该 skill 包含设计系统、配色方案、排版规范等专业 UI 指南。

## 一、技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 19.x | UI 框架 |
| Vite | 7.x | 构建工具 |
| Tailwind CSS | 4.x | 样式框架 |
| Aceternity UI | latest | UI 组件库 |
| Framer Motion | latest | 动画库 |
| Lucide React | latest | 图标库 |

---

## 二、React 组件规范

### 2.1 组件模板

```tsx
/**
 * ContentCard 组件
 * @description 热点内容卡片，展示标题、摘要和来源信息
 */
import { motion } from 'framer-motion';
import { ExternalLink, Clock } from 'lucide-react';

interface ContentCardProps {
  /** 内容数据 */
  content: Content;
  /** 点击回调 */
  onClick?: (content: Content) => void;
}

export function ContentCard({ content, onClick }: ContentCardProps) {
  const handleClick = () => {
    onClick?.(content);
  };

  return (
    <motion.div
      className="group relative overflow-hidden rounded-xl bg-white/80 p-6 shadow-lg backdrop-blur-sm"
      whileHover={{ scale: 1.02 }}
      onClick={handleClick}
    >
      {/* 标题 */}
      <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
        {content.title}
      </h3>
      
      {/* 摘要 */}
      {content.summary && (
        <p className="mt-2 text-sm text-gray-600 line-clamp-3">
          {content.summary}
        </p>
      )}
      
      {/* 元信息 */}
      <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {formatDate(content.collectedAt)}
        </span>
        <a
          href={content.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 hover:text-primary-600"
          onClick={(e) => e.stopPropagation()}
        >
          <ExternalLink className="h-3 w-3" />
          查看原文
        </a>
      </div>
    </motion.div>
  );
}
```

### 2.2 组件文件结构

```tsx
// 1. 导入语句（按顺序分组）
import { useState, useEffect, useCallback } from 'react';  // React 核心
import { motion } from 'framer-motion';                    // 第三方库
import { Clock, ExternalLink } from 'lucide-react';        // 图标
import { Content } from '@/types';                         // 类型定义
import { formatDate } from '@/utils';                      // 工具函数

// 2. 类型定义
interface ContentCardProps { ... }

// 3. 组件实现
export function ContentCard(props: ContentCardProps) { ... }

// 4. 辅助函数（如需要）
function formatDate(date: string): string { ... }
```

---

## 三、Hooks 规范

### 3.1 自定义 Hook 模板

```typescript
/**
 * useContentList Hook
 * @description 管理内容列表的状态和操作
 */
import { useState, useEffect, useCallback } from 'react';
import { getContents } from '@/api/content';

interface UseContentListOptions {
  initialPage?: number;
  pageSize?: number;
}

export function useContentList(options: UseContentListOptions = {}) {
  const { initialPage = 1, pageSize = 20 } = options;
  
  const [contents, setContents] = useState<Content[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(initialPage);
  const [total, setTotal] = useState(0);
  
  const fetchContents = useCallback(async (params: QueryParams) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await getContents({ ...params, pageSize });
      setContents(result.list);
      setTotal(result.total);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('获取内容失败'));
    } finally {
      setLoading(false);
    }
  }, [pageSize]);
  
  useEffect(() => {
    fetchContents({ page });
  }, [page, fetchContents]);
  
  return {
    contents,
    loading,
    error,
    page,
    total,
    setPage,
    refresh: () => fetchContents({ page }),
  };
}
```

### 3.2 Hook 命名规范

| 类型 | 命名 | 示例 |
|------|------|------|
| 数据获取 | useXxxList, useXxxDetail | useContentList, useTopicDetail |
| 表单处理 | useXxxForm | useTopicForm |
| 状态管理 | useXxxState | useModalState |
| 副作用 | useXxxEffect | useScrollEffect |

---

## 四、Tailwind CSS 规范

### 4.1 推荐写法

```tsx
// ✅ 推荐：使用语义化的类名组合
<div className="flex items-center justify-between gap-4">
  <span className="text-sm font-medium text-gray-700">标签</span>
  <span className="text-sm text-gray-500">值</span>
</div>

// ✅ 推荐：响应式设计
<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
  {items.map(item => <Card key={item.id} {...item} />)}
</div>

// ✅ 推荐：状态变体
<button className="bg-primary-600 hover:bg-primary-700 active:bg-primary-800 disabled:bg-gray-300">
  提交
</button>
```

### 4.2 禁止写法

```tsx
// ❌ 避免：内联样式
<div style={{ display: 'flex', gap: '16px' }}>

// ❌ 避免：过度嵌套
<div className="p-4 m-2 mt-4 mb-4 ml-4 mr-4">

// ❌ 避免：重复的类名组合（应提取为组件）
<div className="flex items-center gap-2 text-sm text-gray-600">
<div className="flex items-center gap-2 text-sm text-gray-600">
```

---

## 五、UI 风格约束

### 5.1 严格禁止

- ❌ 蓝紫色霓虹渐变、发光描边
- ❌ 大面积渐变、过多装饰性几何图形
- ❌ 赛博风、暗黑科技风、AI 风格 UI
- ❌ UI 文案中使用 emoji

### 5.2 推荐风格

| 要素 | 要求 |
|------|------|
| 配色 | 黑白灰为主 + 1 个主色点缀 |
| 动效 | 克制，仅保留必要交互反馈 |
| 图标 | 使用 Lucide React SVG 图标 |
| 圆角 | 统一使用 `rounded-xl` (12px) |
| 阴影 | 使用 `shadow-lg` 或 `shadow-xl` |

### 5.3 交互状态处理

```tsx
// 必须处理的状态：loading、empty、error
function ContentList() {
  const { contents, loading, error } = useContentList();

  if (loading) {
    return <ContentSkeleton />;
  }

  if (error) {
    return <ErrorState message={error.message} onRetry={refresh} />;
  }

  if (contents.length === 0) {
    return <EmptyState description="暂无内容" />;
  }

  return (
    <div className="grid gap-4">
      {contents.map(content => (
        <ContentCard key={content.id} content={content} />
      ))}
    </div>
  );
}
```

---

## 六、目录结构

```
frontend/src/
├── api/           # API 请求封装
├── components/    # 通用组件
│   ├── ui/        # 基础 UI 组件
│   └── layout/    # 布局组件
├── hooks/         # 自定义 Hooks
├── pages/         # 页面组件
│   ├── Dashboard/
│   ├── Sources/
│   ├── Topics/
│   ├── Alerts/
│   └── Settings/
├── stores/        # 状态管理
├── types/         # TypeScript 类型
├── utils/         # 工具函数
├── App.tsx
└── main.tsx
```

---

## 七、性能优化

### 7.1 列表渲染

```tsx
// ✅ 使用虚拟列表处理大数据
import { VirtualList } from '@tanstack/react-virtual';

// ✅ 使用 React.memo 避免不必要的重渲染
const ContentCard = React.memo(function ContentCard({ content }: Props) {
  return <div>...</div>;
});
```

### 7.2 懒加载

```tsx
// ✅ 路由懒加载
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Settings = lazy(() => import('@/pages/Settings'));

// ✅ 组件懒加载
const HeavyChart = lazy(() => import('@/components/HeavyChart'));
```

### 7.3 状态优化

```tsx
// ✅ 使用 useMemo 缓存计算结果
const filteredContents = useMemo(() => {
  return contents.filter(c => c.sourceType === activeSource);
}, [contents, activeSource]);

// ✅ 使用 useCallback 缓存回调
const handleClick = useCallback((id: string) => {
  navigate(`/content/${id}`);
}, [navigate]);
```
