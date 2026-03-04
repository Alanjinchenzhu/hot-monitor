import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, MoreVertical, Power, Trash2, Edit, FolderOpen } from 'lucide-react';
import { topicApi, Topic } from '../api';

/**
 * 话题列表页面
 */
export default function Topics() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const res = await topicApi.list();
      setTopics(res.data.list);
    } catch (error) {
      console.error('加载话题失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await topicApi.toggle(id);
      setTopics(topics.map(t => 
        t.id === id ? { ...t, isActive: !t.isActive } : t
      ));
    } catch (error) {
      console.error('切换状态失败:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个话题吗？')) return;
    try {
      await topicApi.delete(id);
      setTopics(topics.filter(t => t.id !== id));
    } catch (error) {
      console.error('删除话题失败:', error);
    }
  };

  const filteredTopics = topics.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">话题监控</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">管理监控话题和关键词</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-medium rounded-lg transition-all shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          新建话题
        </button>
      </div>

      {/* 搜索栏 */}
      <div className="relative animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜索话题或关键词..."
          className="w-full pl-12 pr-4 py-3 bg-[var(--color-bg-card)] border border-[var(--color-border-default)] rounded-xl text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)] transition-colors"
        />
      </div>

      {/* 话题列表 */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 skeleton rounded-xl" />
          ))}
        </div>
      ) : filteredTopics.length === 0 ? (
        <div className="text-center py-16 animate-fade-in">
          <FolderOpen className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-4" />
          <p className="text-[var(--color-text-secondary)]">
            {searchQuery ? '未找到匹配的话题' : '暂无话题，点击上方按钮创建'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTopics.map((topic, index) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              onToggle={handleToggle}
              onDelete={handleDelete}
              delay={index * 0.05}
            />
          ))}
        </div>
      )}

      {/* 创建话题弹窗 */}
      {showCreateModal && (
        <CreateTopicModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={(newTopic) => {
            setTopics([newTopic, ...topics]);
            setShowCreateModal(false);
          }}
        />
      )}
    </div>
  );
}

/**
 * 话题卡片组件
 */
function TopicCard({
  topic,
  onToggle,
  onDelete,
  delay,
}: {
  topic: Topic;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  delay: number;
}) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div
      className={`bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] overflow-hidden animate-fade-in ${
        !topic.isActive ? 'opacity-60' : ''
      }`}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <Link to={`/topics/${topic.id}`} className="flex-1 min-w-0">
            <h3 className="font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-accent-primary)] transition-colors truncate">
              {topic.name}
            </h3>
          </Link>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded hover:bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)]"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-full mt-1 z-20 w-36 py-1 bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] rounded-lg shadow-lg">
                  <Link
                    to={`/topics/${topic.id}`}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-text-primary)]"
                  >
                    <Edit className="w-4 h-4" />
                    编辑
                  </Link>
                  <button
                    onClick={() => {
                      onToggle(topic.id);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-text-primary)]"
                  >
                    <Power className="w-4 h-4" />
                    {topic.isActive ? '禁用' : '启用'}
                  </button>
                  <button
                    onClick={() => {
                      onDelete(topic.id);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-[var(--color-bg-tertiary)]"
                  >
                    <Trash2 className="w-4 h-4" />
                    删除
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {topic.description && (
          <p className="text-sm text-[var(--color-text-secondary)] mt-2 line-clamp-2">
            {topic.description}
          </p>
        )}

        <div className="flex flex-wrap gap-1.5 mt-3">
          {topic.keywords.slice(0, 4).map((keyword) => (
            <span
              key={keyword}
              className="px-2 py-0.5 text-xs rounded bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)]"
            >
              {keyword}
            </span>
          ))}
          {topic.keywords.length > 4 && (
            <span className="px-2 py-0.5 text-xs rounded bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)]">
              +{topic.keywords.length - 4}
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-[var(--color-border-muted)] text-xs text-[var(--color-text-muted)]">
          <span>{topic.contentCount} 条内容</span>
          <span>{topic.alertCount} 条告警</span>
          <span className={`ml-auto ${topic.isActive ? 'text-green-400' : 'text-[var(--color-text-muted)]'}`}>
            {topic.isActive ? '运行中' : '已暂停'}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * 创建话题弹窗
 */
function CreateTopicModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (topic: Topic) => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [keywords, setKeywords] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('请输入话题名称');
      return;
    }

    const keywordList = keywords.split(',').map(k => k.trim()).filter(Boolean);
    if (keywordList.length === 0) {
      setError('请至少输入一个关键词');
      return;
    }

    setIsLoading(true);
    try {
      const res = await topicApi.create({
        name: name.trim(),
        description: description.trim() || undefined,
        keywords: keywordList,
      });
      onSuccess(res.data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] shadow-2xl animate-fade-in">
        <div className="px-6 py-4 border-b border-[var(--color-border-muted)]">
          <h2 className="text-lg font-semibold">创建新话题</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              话题名称 *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：AI 技术动态"
              className="w-full px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              描述
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="话题描述（可选）"
              rows={2}
              className="w-full px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)] resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              关键词 *（逗号分隔）
            </label>
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="例如：GPT, LLM, 大模型"
              className="w-full px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)] transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-medium rounded-lg transition-all disabled:opacity-50"
            >
              {isLoading ? '创建中...' : '创建'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
