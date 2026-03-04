import { useEffect, useState } from 'react';
import { ExternalLink, Search, Filter, Clock, User, TrendingUp } from 'lucide-react';
import { contentApi, Content, ContentQueryParams } from '../api';

const SOURCE_TYPE_LABELS: Record<string, string> = {
  TWITTER: 'Twitter',
  WEIBO: '微博',
  HACKERNEWS: 'HackerNews',
  BILIBILI: 'Bilibili',
  REDDIT: 'Reddit',
  ZHIHU: '知乎',
  JUEJIN: '掘金',
  V2EX: 'V2EX',
  RSS: 'RSS',
};

/**
 * 内容列表页面
 */
export default function Contents() {
  const [contents, setContents] = useState<Content[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [params, setParams] = useState<ContentQueryParams>({
    page: 1,
    pageSize: 20,
    sortBy: 'collectedAt',
    sortOrder: 'desc',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadContents();
  }, [params]);

  const loadContents = async () => {
    setIsLoading(true);
    try {
      const res = await contentApi.list(params);
      setContents(res.data.list);
      setTotal(res.data.total);
    } catch (error) {
      console.error('加载内容失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    setParams({ ...params, page: 1, keyword: searchQuery || undefined });
  };

  const totalPages = Math.ceil(total / (params.pageSize || 20));

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">内容库</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">浏览已采集的热点内容</p>
        </div>
        <div className="text-sm text-[var(--color-text-muted)]">
          共 {total.toLocaleString()} 条内容
        </div>
      </div>

      {/* 搜索和筛选 */}
      <div className="flex gap-3 animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="搜索内容..."
            className="w-full pl-12 pr-4 py-3 bg-[var(--color-bg-card)] border border-[var(--color-border-default)] rounded-xl text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)] transition-colors"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-3 rounded-xl border transition-colors ${
            showFilters
              ? 'bg-[var(--color-accent-muted)] border-[var(--color-accent-primary)] text-[var(--color-accent-primary)]'
              : 'bg-[var(--color-bg-card)] border-[var(--color-border-default)] text-[var(--color-text-secondary)]'
          }`}
        >
          <Filter className="w-5 h-5" />
        </button>
      </div>

      {/* 筛选面板 */}
      {showFilters && (
        <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] p-4 animate-fade-in">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-2">数据源</label>
              <select
                value={params.sourceType || ''}
                onChange={(e) => setParams({ ...params, sourceType: e.target.value || undefined, page: 1 })}
                className="w-full px-3 py-2 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)]"
              >
                <option value="">全部</option>
                {Object.entries(SOURCE_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-2">情感</label>
              <select
                value={params.sentiment || ''}
                onChange={(e) => setParams({ ...params, sentiment: e.target.value as any || undefined, page: 1 })}
                className="w-full px-3 py-2 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)]"
              >
                <option value="">全部</option>
                <option value="POSITIVE">正面</option>
                <option value="NEUTRAL">中性</option>
                <option value="NEGATIVE">负面</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-2">排序</label>
              <select
                value={params.sortBy}
                onChange={(e) => setParams({ ...params, sortBy: e.target.value as any, page: 1 })}
                className="w-full px-3 py-2 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)]"
              >
                <option value="collectedAt">采集时间</option>
                <option value="relevanceScore">相关度</option>
                <option value="importanceLevel">重要性</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-[var(--color-text-secondary)] mb-2">顺序</label>
              <select
                value={params.sortOrder}
                onChange={(e) => setParams({ ...params, sortOrder: e.target.value as any, page: 1 })}
                className="w-full px-3 py-2 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)]"
              >
                <option value="desc">降序</option>
                <option value="asc">升序</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* 内容列表 */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-32 skeleton rounded-xl" />
          ))}
        </div>
      ) : contents.length === 0 ? (
        <div className="text-center py-16 animate-fade-in">
          <TrendingUp className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-4" />
          <p className="text-[var(--color-text-secondary)]">暂无内容</p>
        </div>
      ) : (
        <div className="space-y-4">
          {contents.map((content, index) => (
            <ContentCard key={content.id} content={content} delay={index * 0.05} />
          ))}
        </div>
      )}

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 animate-fade-in">
          <button
            onClick={() => setParams({ ...params, page: (params.page || 1) - 1 })}
            disabled={(params.page || 1) <= 1}
            className="px-4 py-2 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--color-bg-tertiary)] transition-colors"
          >
            上一页
          </button>
          <span className="px-4 py-2 text-[var(--color-text-secondary)]">
            {params.page} / {totalPages}
          </span>
          <button
            onClick={() => setParams({ ...params, page: (params.page || 1) + 1 })}
            disabled={(params.page || 1) >= totalPages}
            className="px-4 py-2 rounded-lg bg-[var(--color-bg-card)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--color-bg-tertiary)] transition-colors"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * 内容卡片组件
 */
function ContentCard({ content, delay }: { content: Content; delay: number }) {
  const sentimentColors = {
    POSITIVE: 'text-green-400 bg-green-500/10',
    NEUTRAL: 'text-blue-400 bg-blue-500/10',
    NEGATIVE: 'text-red-400 bg-red-500/10',
  };

  return (
    <a
      href={content.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] p-5 hover:border-[var(--color-accent-primary)]/50 transition-colors group animate-fade-in"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-[var(--color-text-primary)] group-hover:text-[var(--color-accent-primary)] transition-colors line-clamp-2">
            {content.title}
          </h3>

          {content.summary && (
            <p className="text-sm text-[var(--color-text-secondary)] mt-2 line-clamp-2">
              {content.summary}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-[var(--color-text-muted)]">
            <span className="px-2 py-0.5 rounded bg-[var(--color-bg-tertiary)]">
              {SOURCE_TYPE_LABELS[content.sourceType] || content.sourceType}
            </span>

            {content.sentiment && (
              <span className={`px-2 py-0.5 rounded ${sentimentColors[content.sentiment]}`}>
                {content.sentiment === 'POSITIVE' ? '正面' : content.sentiment === 'NEGATIVE' ? '负面' : '中性'}
              </span>
            )}

            {content.relevanceScore !== null && (
              <span className="text-[var(--color-accent-primary)]">
                相关度: {(content.relevanceScore * 100).toFixed(0)}%
              </span>
            )}

            {content.author && (
              <span className="flex items-center gap-1">
                <User className="w-3 h-3" />
                {content.author}
              </span>
            )}

            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {new Date(content.collectedAt).toLocaleDateString()}
            </span>
          </div>

          {content.keywords && content.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {content.keywords.slice(0, 5).map((keyword) => (
                <span
                  key={keyword}
                  className="px-2 py-0.5 text-xs rounded bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)]"
                >
                  {keyword}
                </span>
              ))}
            </div>
          )}
        </div>

        <ExternalLink className="w-5 h-5 text-[var(--color-text-muted)] group-hover:text-[var(--color-accent-primary)] transition-colors flex-shrink-0" />
      </div>
    </a>
  );
}
