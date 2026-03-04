import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Plus, X, Power } from 'lucide-react';
import { topicApi, sourceApi, Topic, Source } from '../api';

/**
 * 话题详情/编辑页面
 */
export default function TopicDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // 编辑表单
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [newKeyword, setNewKeyword] = useState('');

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [topicRes, sourcesRes] = await Promise.all([
        topicApi.get(id!),
        sourceApi.list(),
      ]);
      setTopic(topicRes.data);
      setName(topicRes.data.name);
      setDescription(topicRes.data.description || '');
      setKeywords(topicRes.data.keywords);
      setSources(sourcesRes.data);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      setKeywords([...keywords, newKeyword.trim()]);
      setNewKeyword('');
    }
  };

  const handleRemoveKeyword = (keyword: string) => {
    setKeywords(keywords.filter(k => k !== keyword));
  };

  const handleSave = async () => {
    if (!name.trim()) return;

    setIsSaving(true);
    try {
      await topicApi.update(id!, {
        name: name.trim(),
        description: description.trim() || undefined,
        keywords,
      });
      navigate('/topics');
    } catch (error) {
      console.error('保存失败:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async () => {
    try {
      const res = await topicApi.toggle(id!);
      setTopic({ ...topic!, isActive: res.data.isActive });
    } catch (error) {
      console.error('切换状态失败:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 skeleton rounded-lg" />
        <div className="h-64 skeleton rounded-xl" />
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="text-center py-16">
        <p className="text-[var(--color-text-muted)]">话题不存在</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* 返回按钮 */}
      <button
        onClick={() => navigate('/topics')}
        className="flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors animate-fade-in"
      >
        <ArrowLeft className="w-4 h-4" />
        返回话题列表
      </button>

      {/* 编辑表单 */}
      <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] overflow-hidden animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="px-6 py-4 border-b border-[var(--color-border-muted)] flex items-center justify-between">
          <h2 className="font-semibold">编辑话题</h2>
          <button
            onClick={handleToggle}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
              topic.isActive
                ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                : 'bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)] border border-[var(--color-border-default)]'
            }`}
          >
            <Power className="w-4 h-4" />
            {topic.isActive ? '运行中' : '已暂停'}
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* 名称 */}
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              话题名称
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)]"
            />
          </div>

          {/* 描述 */}
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              描述
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)] resize-none"
            />
          </div>

          {/* 关键词 */}
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              关键词
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {keywords.map((keyword) => (
                <span
                  key={keyword}
                  className="flex items-center gap-1 px-3 py-1 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-sm"
                >
                  {keyword}
                  <button
                    onClick={() => handleRemoveKeyword(keyword)}
                    className="text-[var(--color-text-muted)] hover:text-red-400"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
                placeholder="输入关键词后按回车添加"
                className="flex-1 px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)]"
              />
              <button
                type="button"
                onClick={handleAddKeyword}
                className="px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg hover:bg-[var(--color-bg-elevated)] transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 统计信息 */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[var(--color-border-muted)]">
            <div className="p-4 bg-[var(--color-bg-tertiary)] rounded-lg">
              <p className="text-2xl font-bold font-mono">{topic.contentCount}</p>
              <p className="text-sm text-[var(--color-text-secondary)]">关联内容</p>
            </div>
            <div className="p-4 bg-[var(--color-bg-tertiary)] rounded-lg">
              <p className="text-2xl font-bold font-mono">{topic.alertCount}</p>
              <p className="text-sm text-[var(--color-text-secondary)]">告警规则</p>
            </div>
          </div>

          {/* 保存按钮 */}
          <div className="flex justify-end pt-4">
            <button
              onClick={handleSave}
              disabled={isSaving || !name.trim()}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-amber-500/20"
            >
              <Save className="w-4 h-4" />
              {isSaving ? '保存中...' : '保存更改'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
