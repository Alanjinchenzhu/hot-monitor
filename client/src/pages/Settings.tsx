import { useState } from 'react';
import { User, Lock, Database, Bell, Shield, ExternalLink } from 'lucide-react';
import { useAuthStore } from '../stores/auth';
import { authApi } from '../api';

/**
 * 设置页面
 */
export default function Settings() {
  const { user, fetchUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">系统设置</h1>
        <p className="text-[var(--color-text-secondary)] mt-1">管理账户和系统配置</p>
      </div>

      <div className="flex gap-6">
        {/* 侧边导航 */}
        <div className="w-48 flex-shrink-0">
          <nav className="space-y-1">
            {[
              { id: 'profile', icon: User, label: '个人资料' },
              { id: 'security', icon: Lock, label: '安全设置' },
              { id: 'notifications', icon: Bell, label: '通知偏好' },
              { id: 'data', icon: Database, label: '数据管理' },
              { id: 'about', icon: Shield, label: '关于系统' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-left transition-colors ${
                  activeTab === item.id
                    ? 'bg-[var(--color-accent-muted)] text-[var(--color-accent-primary)] font-medium'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)] hover:text-[var(--color-text-primary)]'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        {/* 内容区域 */}
        <div className="flex-1">
          {activeTab === 'profile' && <ProfileSettings user={user} />}
          {activeTab === 'security' && <SecuritySettings />}
          {activeTab === 'notifications' && <NotificationSettings />}
          {activeTab === 'data' && <DataSettings />}
          {activeTab === 'about' && <AboutSettings />}
        </div>
      </div>
    </div>
  );
}

/**
 * 个人资料设置
 */
function ProfileSettings({ user }: { user: any }) {
  return (
    <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] overflow-hidden">
      <div className="px-6 py-4 border-b border-[var(--color-border-muted)]">
        <h2 className="font-semibold">个人资料</h2>
      </div>
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
            <span className="text-2xl font-bold text-white">
              {user?.username?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="font-medium text-lg">{user?.username}</p>
            <p className="text-sm text-[var(--color-text-secondary)]">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              用户名
            </label>
            <input
              type="text"
              value={user?.username || ''}
              disabled
              className="w-full px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-muted)] cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
              邮箱
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-muted)] cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-[var(--color-bg-tertiary)] rounded-lg">
            <p className="text-2xl font-bold font-mono">{user?._count?.topics || 0}</p>
            <p className="text-sm text-[var(--color-text-secondary)]">监控话题</p>
          </div>
          <div className="p-4 bg-[var(--color-bg-tertiary)] rounded-lg">
            <p className="text-2xl font-bold font-mono">{user?._count?.alerts || 0}</p>
            <p className="text-sm text-[var(--color-text-secondary)]">告警规则</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 安全设置
 */
function SecuritySettings() {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: '两次输入的密码不一致' });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: '密码长度至少6个字符' });
      return;
    }

    setIsLoading(true);
    try {
      await authApi.changePassword(oldPassword, newPassword);
      setMessage({ type: 'success', text: '密码修改成功' });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      setMessage({ type: 'error', text: (error as Error).message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] overflow-hidden">
      <div className="px-6 py-4 border-b border-[var(--color-border-muted)]">
        <h2 className="font-semibold">修改密码</h2>
      </div>
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            当前密码
          </label>
          <input
            type="password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
            className="w-full px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            新密码
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={6}
            className="w-full px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)]"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
            确认新密码
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="w-full px-4 py-2.5 bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-primary)] focus:ring-1 focus:ring-[var(--color-accent-primary)]"
          />
        </div>

        {message.text && (
          <div
            className={`p-3 rounded-lg text-sm ${
              message.type === 'error'
                ? 'bg-red-500/10 border border-red-500/20 text-red-400'
                : 'bg-green-500/10 border border-green-500/20 text-green-400'
            }`}
          >
            {message.text}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-medium rounded-lg transition-all disabled:opacity-50"
        >
          {isLoading ? '保存中...' : '保存更改'}
        </button>
      </form>
    </div>
  );
}

/**
 * 通知偏好设置
 */
function NotificationSettings() {
  return (
    <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] overflow-hidden">
      <div className="px-6 py-4 border-b border-[var(--color-border-muted)]">
        <h2 className="font-semibold">通知偏好</h2>
      </div>
      <div className="p-6 space-y-4">
        <p className="text-[var(--color-text-secondary)]">
          通知偏好设置功能即将推出，敬请期待。
        </p>
      </div>
    </div>
  );
}

/**
 * 数据管理设置
 */
function DataSettings() {
  return (
    <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] overflow-hidden">
      <div className="px-6 py-4 border-b border-[var(--color-border-muted)]">
        <h2 className="font-semibold">数据管理</h2>
      </div>
      <div className="p-6 space-y-4">
        <p className="text-[var(--color-text-secondary)]">
          数据管理功能即将推出，敬请期待。
        </p>
      </div>
    </div>
  );
}

/**
 * 关于系统
 */
function AboutSettings() {
  return (
    <div className="bg-[var(--color-bg-card)] rounded-xl border border-[var(--color-border-default)] overflow-hidden">
      <div className="px-6 py-4 border-b border-[var(--color-border-muted)]">
        <h2 className="font-semibold">关于系统</h2>
      </div>
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
            <span className="text-xl font-bold text-white">H</span>
          </div>
          <div>
            <p className="font-semibold text-lg">Hot Monitor</p>
            <p className="text-sm text-[var(--color-text-secondary)]">v1.0.0</p>
          </div>
        </div>

        <p className="text-[var(--color-text-secondary)]">
          AI 驱动的热点内容监控与分发工具。通过智能分析技术，自动识别和追踪互联网热点话题，
          支持多数据源采集、实时推送和自定义告警规则。
        </p>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="p-4 bg-[var(--color-bg-tertiary)] rounded-lg">
            <p className="text-[var(--color-text-muted)]">前端技术</p>
            <p className="text-[var(--color-text-primary)] mt-1">React 19 + Vite 7 + Tailwind CSS 4</p>
          </div>
          <div className="p-4 bg-[var(--color-bg-tertiary)] rounded-lg">
            <p className="text-[var(--color-text-muted)]">后端技术</p>
            <p className="text-[var(--color-text-primary)] mt-1">Express 5 + Prisma + SQLite</p>
          </div>
          <div className="p-4 bg-[var(--color-bg-tertiary)] rounded-lg">
            <p className="text-[var(--color-text-muted)]">AI 服务</p>
            <p className="text-[var(--color-text-primary)] mt-1">OpenRouter API</p>
          </div>
          <div className="p-4 bg-[var(--color-bg-tertiary)] rounded-lg">
            <p className="text-[var(--color-text-muted)]">实时通信</p>
            <p className="text-[var(--color-text-primary)] mt-1">Socket.io</p>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--color-border-muted)]">
          <p className="text-xs text-[var(--color-text-muted)]">
            © 2026 Hot Monitor. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
