import { useEffect, useState } from 'react';
import {
  TrendingUp,
  FileText,
  FolderOpen,
  Bell,
  Activity,
  ExternalLink,
  Clock,
  BarChart3,
} from 'lucide-react';
import { contentApi, Content, ContentStats } from '../api';

/**
 * Dashboard 概览页面
 */
export default function Dashboard() {
  const [stats, setStats] = useState<ContentStats | null>(null);
  const [trending, setTrending] = useState<Content[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, trendingRes] = await Promise.all([
        contentApi.stats(),
        contentApi.trending(5),
      ]);
      setStats(statsRes.data);
      setTrending(trendingRes.data);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 skeleton rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 skeleton rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 页面标题 */}
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold tracking-tight">数据概览</h1>
        <p className="text-[var(--color-text-secondary)] mt-1">监控热点内容，洞察趋势变化</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FileText}
          label="总内容数"
          value={stats?.totalCount || 0}
          color="amber"
          delay={0}
        />
        <StatCard
          icon={Clock}
          label="今日新增"
          value={stats?.todayCount || 0}
          color="green"
          delay={0.1}
        />
        <StatCard
          icon={Activity}
          label="本周采集"
          value={stats?.weekCount || 0}
          color="blue"
          delay={0.2}
        />
        <StatCard
          icon={TrendingUp}
          label="热点内容"
          value={trending.length}
          color="red"
          delay={0.3}
        />
      </div>

      {/* 内容区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 热门内容 */}
        <div className="lg:col-span-2 bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] overflow-hidden animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="px-6 py-4 border-b border-[var(--color-border-muted)] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[var(--color-accent-primary)]" />
              <h2 className="font-semibold">热门内容</h2>
            </div>
            <span className="text-xs text-[var(--color-text-muted)]">最近24小时</span>
          </div>
          <div className="divide-y divide-[var(--color-border-muted)]">
            {trending.length === 0 ? (
              <div className="px-6 py-12 text-center text-[var(--color-text-muted)]">
                暂无热门内容
              </div>
            ) : (
              trending.map((content, index) => (
                <a
                  key={content.id}
                  href={content.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-6 py-4 hover:bg-[var(--color-bg-tertiary)] transition-colors group"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center text-xs font-mono text-[var(--color-accent-primary)]">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-[var(--color-text-primary)] group-hover:text-[var(--color-accent-primary)] transition-colors line-clamp-2">
                        {content.title}
                      </h3>
                      <div className="flex items-center gap-3 mt-2 text-xs text-[var(--color-text-muted)]">
                        <span className="px-2 py-0.5 rounded bg-[var(--color-bg-elevated)]">
                          {content.sourceType}
                        </span>
                        {content.relevanceScore && (
                          <span className="text-[var(--color-accent-primary)]">
                            相关度: {(content.relevanceScore * 100).toFixed(0)}%
                          </span>
                        )}
                        {content.author && <span>作者: {content.author}</span>}
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[var(--color-text-muted)] group-hover:text-[var(--color-accent-primary)] transition-colors flex-shrink-0" />
                  </div>
                </a>
              ))
            )}
          </div>
        </div>

        {/* 数据源分布 */}
        <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] overflow-hidden animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <div className="px-6 py-4 border-b border-[var(--color-border-muted)] flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[var(--color-accent-primary)]" />
            <h2 className="font-semibold">数据源分布</h2>
          </div>
          <div className="p-6">
            {stats?.sourceStats && stats.sourceStats.length > 0 ? (
              <div className="space-y-4">
                {stats.sourceStats.map((item, index) => {
                  const total = stats.sourceStats.reduce((sum, s) => sum + s.count, 0);
                  const percentage = ((item.count / total) * 100).toFixed(1);
                  return (
                    <div key={item.sourceType}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-[var(--color-text-secondary)]">{item.sourceType}</span>
                        <span className="font-mono text-[var(--color-text-primary)]">{item.count}</span>
                      </div>
                      <div className="h-2 bg-[var(--color-bg-elevated)] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center text-[var(--color-text-muted)] py-8">
                暂无数据
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 情感分析 */}
      <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] overflow-hidden animate-fade-in" style={{ animationDelay: '0.6s' }}>
        <div className="px-6 py-4 border-b border-[var(--color-border-muted)] flex items-center gap-2">
          <Activity className="w-5 h-5 text-[var(--color-accent-primary)]" />
          <h2 className="font-semibold">情感分析分布</h2>
          <span className="text-xs text-[var(--color-text-muted)] ml-auto">本周数据</span>
        </div>
        <div className="p-6">
          {stats?.sentimentStats && stats.sentimentStats.length > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              {stats.sentimentStats.map((item) => {
                const colors = {
                  POSITIVE: { bg: 'bg-green-500/10', border: 'border-green-500/20', text: 'text-green-400', label: '正面' },
                  NEUTRAL: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', label: '中性' },
                  NEGATIVE: { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400', label: '负面' },
                };
                const style = colors[item.sentiment as keyof typeof colors] || colors.NEUTRAL;
                return (
                  <div
                    key={item.sentiment}
                    className={`p-4 rounded-xl ${style.bg} border ${style.border}`}
                  >
                    <p className={`text-2xl font-bold ${style.text}`}>{item.count}</p>
                    <p className="text-sm text-[var(--color-text-secondary)] mt-1">{style.label}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center text-[var(--color-text-muted)] py-8">
              暂无数据
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 统计卡片组件
 */
function StatCard({
  icon: Icon,
  label,
  value,
  color,
  delay,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  color: 'amber' | 'green' | 'blue' | 'red';
  delay: number;
}) {
  const colors = {
    amber: 'from-amber-500 to-orange-500',
    green: 'from-green-500 to-emerald-500',
    blue: 'from-blue-500 to-cyan-500',
    red: 'from-red-500 to-pink-500',
  };

  return (
    <div
      className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] p-5 animate-fade-in"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="flex items-center justify-between">
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colors[color]} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <p className="text-2xl font-bold mt-4 font-mono">{value.toLocaleString()}</p>
      <p className="text-sm text-[var(--color-text-secondary)] mt-1">{label}</p>
    </div>
  );
}
