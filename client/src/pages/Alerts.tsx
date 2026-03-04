import { useEffect, useState } from 'react';
import { Plus, Bell, MoreVertical, Power, Trash2, Edit, Clock, Zap } from 'lucide-react';
import { alertApi, Alert } from '../api';

const CHANNEL_LABELS: Record<string, string> = {
  websocket: '浏览器推送',
  email: '邮件通知',
  webhook: 'Webhook',
};

/**
 * 告警规则列表页面
 */
export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      const res = await alertApi.list();
      setAlerts(res.data.list);
    } catch (error) {
      console.error('加载告警规则失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await alertApi.toggle(id);
      setAlerts(alerts.map(a =>
        a.id === id ? { ...a, isActive: !a.isActive } : a
      ));
    } catch (error) {
      console.error('切换状态失败:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个告警规则吗？')) return;
    try {
      await alertApi.delete(id);
      setAlerts(alerts.filter(a => a.id !== id));
    } catch (error) {
      console.error('删除告警规则失败:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">告警规则</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">配置内容监控和通知规则</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-medium rounded-lg transition-all shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          新建规则
        </button>
      </div>

      {/* 告警列表 */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-40 skeleton rounded-xl" />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="text-center py-16 animate-fade-in">
          <Bell className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-4" />
          <p className="text-[var(--color-text-secondary)]">暂无告警规则，点击上方按钮创建</p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert, index) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onToggle={handleToggle}
              onDelete={handleDelete}
              delay={index * 0.05}
            />
          ))}
        </div>
      )}

      {/* 创建告警弹窗 */}
      {showCreateModal && (
        <CreateAlertModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={(newAlert) => {
            setAlerts([newAlert, ...alerts]);
            setShowCreateModal(false);
          }}
        />
      )}
    </div>
  );
}

/**
 * 告警卡片组件
 */
function AlertCard({
  alert,
  onToggle,
  onDelete,
  delay,
}: {
  alert: Alert;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  delay: number;
}) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div
      className={`bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] overflow-hidden animate-fade-in ${
        !alert.isActive ? 'opacity-60' : ''
      }`}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-[var(--color-text-primary)]">{alert.name}</h3>
              <span
                className={`px-2 py-0.5 text-xs rounded ${
                  alert.isActive
                    ? 'bg-green-500/10 text-green-400'
                    : 'bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)]'
                }`}
              >
                {alert.isActive ? '运行中' : '已暂停'}
              </span>
            </div>
            {alert.description && (
              <p className="text-sm text-[var(--color-text-secondary)] mt-1">{alert.description}</p>
            )}
          </div>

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
                  <button
                    onClick={() => {
                      onToggle(alert.id);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-text-primary)]"
                  >
                    <Power className="w-4 h-4" />
                    {alert.isActive ? '禁用' : '启用'}
                  </button>
                  <button
                    onClick={() => {
                      onDelete(alert.id);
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

        {/* 通知渠道 */}
        <div className="flex flex-wrap gap-2 mt-4">
          {alert.channels.map((channel) => (
            <span
              key={channel}
              className="flex items-center gap-1.5 px-3 py-1 bg-[var(--color-bg-tertiary)] rounded-lg text-sm text-[var(--color-text-secondary)]"
            >
              {channel === 'websocket' && <Zap className="w-3.5 h-3.5" />}
              {channel === 'email' && <Bell className="w-3.5 h-3.5" />}
              {CHANNEL_LABELS[channel] || channel}
            </span>
          ))}
        </div>

        {/* 调度信息 */}
        {alert.schedule && (
          <div className="flex items-center gap-2 mt-3 text-xs text-[var(--color-text-muted)]">
            <Clock className="w-3.5 h-3.5" />
            {alert.schedule.type === 'immediate' && '即时推送'}
            {alert.schedule.type === 'interval' && `每 ${alert.schedule.interval} 分钟推送`}
            {alert.schedule.type === 'scheduled' && `定时推送: ${alert.schedule.cron}`}
          </div>
        )}

        {/* 统计 */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-[var(--color-border-muted)] text-xs text-[var(--color-text-muted)]">
          {alert.topic && <span>话题: {alert.topic.name}</span>}
          <span>{alert.notificationCount} 条通知</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 创建告警弹窗
 */
function CreateAlertModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (alert: Alert) => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [channels, setChannels] = useState<string[]>(['websocket']);
  const [scheduleType, setScheduleType] = useState<'immediate' | 'interval' | 'scheduled'>('immediate');
  const [interval, setInterval] = useState(60);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('请输入规则名称');
      return;
    }

    if (channels.length === 0) {
      setError('请至少选择一个通知渠道');
      return;
    }

    setIsLoading(true);
    try {
      const res = await alertApi.create({
        name: name.trim(),
        description: description.trim() || undefined,
        condition: {},
        channels,
        schedule: {
          type: scheduleType,
          interval: scheduleType === 'interval' ? interval : undefined,
        },
      });
      onSuccess(res.data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleChannel = (channel: string) => {
    setChannels(
      channels.includes(channel)
        ? channels.filter(c => c !== channel)
        : [...channels, channel]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] shadow-2xl animate-fade-in">
        <div className="px-6 py-4 border-b border-[var(--color-border-muted)]">
          <h2 className="text-lg font-semibold">创建告警规则</h2>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              规则名称 *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：AI 热点告警"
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
              placeholder="规则描述（可选）"
              rows={2}
              className="w-full px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)] resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              通知渠道 *
            </label>
            <div className="flex flex-wrap gap-2">
              {['websocket', 'email', 'webhook'].map((channel) => (
                <button
                  key={channel}
                  type="button"
                  onClick={() => toggleChannel(channel)}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    channels.includes(channel)
                      ? 'bg-[var(--color-accent-muted)] border-[var(--color-accent-primary)] text-[var(--color-accent-primary)] border'
                      : 'bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)]'
                  }`}
                >
                  {CHANNEL_LABELS[channel]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              推送时间
            </label>
            <div className="space-y-3">
              {[
                { value: 'immediate', label: '即时推送' },
                { value: 'interval', label: '定时推送' },
              ].map((option) => (
                <label key={option.value} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="scheduleType"
                    value={option.value}
                    checked={scheduleType === option.value}
                    onChange={() => setScheduleType(option.value as any)}
                    className="w-4 h-4 accent-[var(--color-accent-primary)]"
                  />
                  <span className="text-[var(--color-text-secondary)]">{option.label}</span>
                </label>
              ))}

              {scheduleType === 'interval' && (
                <div className="flex items-center gap-2 pl-7">
                  <span className="text-sm text-[var(--color-text-muted)]">每</span>
                  <input
                    type="number"
                    value={interval}
                    onChange={(e) => setInterval(Number(e.target.value))}
                    min={1}
                    className="w-20 px-3 py-1.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)]"
                  />
                  <span className="text-sm text-[var(--color-text-muted)]">分钟推送</span>
                </div>
              )}
            </div>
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
