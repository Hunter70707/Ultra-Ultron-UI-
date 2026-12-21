import { useState } from 'react';
import {
  Bell,
  ChevronDown,
  Menu,
  Minus,
  RefreshCw,
  Search,
  Square,
  Maximize2,
  X,
} from 'lucide-react';
import type { BackendHealth, NavSection } from '../types/ultron';

const AVATAR_SRC = '/src/assets/images/ultron_user_avatar_1797853820730.jpg';

interface TopBarProps {
  health: BackendHealth;
  unreadCount: number;
  userName: string;
  isMaximized: boolean;
  onOpenMobileMenu: () => void;
  onOpenNotifications: () => void;
  onOpenSearch: () => void;
  onOpenProfile: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onCloseRequest: () => void;
  onRetryHealth: () => void;
  activeSection: NavSection;
}

export function TopBar({
  health,
  unreadCount,
  userName,
  isMaximized,
  activeSection,
  onOpenMobileMenu,
  onOpenNotifications,
  onOpenSearch,
  onOpenProfile,
  onMinimize,
  onToggleMaximize,
  onCloseRequest,
  onRetryHealth,
}: TopBarProps) {
  const [avatarError, setAvatarError] = useState(false);

  const isChecking = health.status === 'checking';
  const statusColor = isChecking
    ? '#00D9FF'
    : !health.reachable
      ? '#EF4444'
      : health.aiConfigured
        ? '#22E568'
        : '#F59E0B';
  const statusText = isChecking
    ? 'Connecting'
    : !health.reachable
      ? 'Offline'
      : health.aiConfigured
        ? 'Online'
        : 'Connected';

  const initial = (userName.trim()[0] || 'H').toUpperCase();

  return (
    <header className="relative z-20 flex items-center justify-between gap-4 px-3 lg:px-5 pt-2 pb-1 shrink-0 select-none">
      {/* Left: mobile menu toggle */}
      <div className="flex items-center gap-2 min-w-0 lg:w-72">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg ultron-glass text-[var(--ultron-text)] hover:border-[var(--ultron-accent)] cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Center: hexagonal glowing status capsule */}
      <div className="ultron-hex-wrap shrink-0">
        <button
          type="button"
          onClick={onRetryHealth}
          title={health.message || 'Check backend connection'}
          aria-label={`Backend status ${statusText}, version ${health.version}. Click to refresh status.`}
          className="ultron-hex-inner gap-2.5 px-7 py-1.5 text-sm font-medium text-white hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
        >
          <span
            className="w-3 h-3 rounded-full shrink-0"
            style={{ backgroundColor: statusColor, boxShadow: `0 0 10px ${statusColor}` }}
            aria-hidden="true"
          />
          <span>{statusText}</span>
          <span className="opacity-35 mx-0.5" aria-hidden="true">|</span>
          <span className="font-mono-num text-[var(--ultron-text)]/85 text-xs">v{health.version}</span>
          {health.status === 'offline' && <RefreshCw className="w-3.5 h-3.5 text-red-400" />}
        </button>
      </div>

      {/* Right: utility & window controls (reference order: bell | search — [] X, avatar sits right below on Home desktop) */}
      <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0 lg:w-72">
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={`Notifications (${unreadCount} unread)`}
          className="relative p-2 rounded-lg text-white/85 hover:text-white hover:bg-[var(--ultron-primary)]/18 transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4 sm:w-[19px] sm:h-[19px]" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        <span className="hidden sm:block h-4 w-px bg-white/30" aria-hidden="true" />

        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Global search (Ctrl+K)"
          title="Search (Ctrl+K)"
          className="p-2 rounded-lg text-white/85 hover:text-white hover:bg-[var(--ultron-primary)]/18 transition-colors cursor-pointer"
        >
          <Search className="w-4 h-4 sm:w-[19px] sm:h-[19px]" />
        </button>

        <div className="hidden sm:flex items-center gap-0.5 ml-1">
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimize window"
            title="Minimize"
            className="p-2 rounded-lg text-white/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMaximize}
            aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
            title={isMaximized ? 'Restore' : 'Maximize'}
            className="p-2 rounded-lg text-white/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isMaximized ? <Maximize2 className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onCloseRequest}
            aria-label="Close window"
            title="Close"
            className="p-2 rounded-lg text-white/85 hover:text-white hover:bg-red-500/80 transition-colors cursor-pointer"
          >
            <X className="w-[18px] h-[18px]" />
          </button>
        </div>

        {/* Profile avatar: always visible on mobile and on secondary desktop workspaces (on desktop Home it renders above the clock) */}
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label={`Open profile menu for ${userName}`}
          className={`${
            activeSection === 'home' ? 'flex lg:hidden' : 'flex'
          } items-center gap-1 pl-0.5 pr-1 py-0.5 rounded-full hover:brightness-110 transition-all cursor-pointer ml-1`}
        >
          <span
            className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center font-display text-xs font-bold text-white border-[1.5px] border-[var(--ultron-accent)] shadow-[0_0_12px_rgba(0,217,255,0.55)]"
            style={{
              background: `linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))`,
            }}
          >
            {!avatarError ? (
              <img
                src={AVATAR_SRC}
                alt={userName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              initial
            )}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-white/80" />
        </button>
      </div>
    </header>
  );
}
