import {
  Bot,
  Database,
  Home,
  Palette,
  Settings,
  Wrench,
  X,
} from 'lucide-react';
import type { BackendHealth, NavSection, UltronState } from '../types/ultron';
import { getSceneProfile } from '../scene/animationState';
import { UltronLogo } from './UltronLogo';
import { VoiceWaveform } from './VoiceWaveform';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  ultronState: UltronState;
  health: BackendHealth;
  onRetryConnection: () => void;
  audioLevelRef: React.MutableRefObject<number>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'agents', label: 'Agents', icon: Bot },
  { id: 'memory', label: 'Memory', icon: Database },
  { id: 'tools', label: 'Tools', icon: Wrench },
  { id: 'themes', label: 'Themes', icon: Palette },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  ultronState,
  health,
  onRetryConnection,
  audioLevelRef,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const profile = getSceneProfile(ultronState);
  const isChecking = health.status === 'checking';
  const statusDotColor = isChecking
    ? '#00D9FF'
    : !health.reachable
      ? '#EF4444'
      : health.aiConfigured
        ? '#10B981'
        : '#F59E0B';
  const statusHeading = isChecking
    ? 'Connecting'
    : !health.reachable
      ? 'Offline'
      : ultronState !== 'IDLE'
        ? profile.statusLabel
        : health.aiConfigured
          ? 'Online'
          : 'Key Needed';
  const statusSub = isChecking
    ? 'Checking status...'
    : !health.reachable
      ? 'Click to retry'
      : ultronState !== 'IDLE'
        ? profile.statusSubtext
        : health.aiConfigured
          ? 'Ready to assist...'
          : 'Backend connected';

  const content = (
    <aside
      aria-label="Primary navigation"
      className="h-full w-[224px] xl:w-[238px] shrink-0 flex flex-col justify-between p-3.5 ultron-sidebar-shell rounded-2xl select-none"
      style={{ borderRadius: 'calc(var(--ultron-radius) + 2px)' }}
    >
      {/* Subtle luminous cyan corner brackets */}
      <span aria-hidden="true" className="pointer-events-none absolute -top-[1px] left-5 right-5 h-[2px] bg-gradient-to-r from-transparent via-[var(--ultron-accent)] to-transparent opacity-85" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-[1px] left-5 right-5 h-[2px] bg-gradient-to-r from-transparent via-[var(--ultron-accent)] to-transparent opacity-75" />

      <div>
        <div className="flex items-center justify-between lg:justify-center pt-1 pb-6 relative">
          <button
            type="button"
            onClick={() => {
              onSelectSection('home');
              onCloseMobile();
            }}
            className="flex flex-col items-center gap-1 focus-visible:outline-2 focus-visible:outline-[var(--ultron-accent)] rounded-xl p-1 cursor-pointer"
            aria-label="ULTRON AI Home"
          >
            <UltronLogo
              size={66}
              className="drop-shadow-[0_0_22px_rgba(0,180,255,0.68)] transition-transform duration-200 hover:scale-105"
            />
            <span
              className="font-display text-[26px] font-bold tracking-[0.2em] leading-none bg-clip-text text-transparent mt-0.5"
              style={{
                backgroundImage:
                  'linear-gradient(180deg, #FFFFFF 0%, var(--ultron-highlight) 58%, var(--ultron-primary) 100%)',
                filter: 'drop-shadow(0 0 12px color-mix(in srgb, var(--ultron-accent) 45%, transparent))',
              }}
            >
              ULTRON
            </span>
            <span className="text-[11px] font-medium tracking-[0.26em] text-[var(--ultron-highlight)]/80 uppercase">
              AI Assistant
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden absolute top-1 right-0 p-2 rounded-lg text-[var(--ultron-text-muted)] hover:text-[var(--ultron-text)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-2" aria-label="Main sections">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectSection(id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex items-center gap-3.5 px-4 py-3 text-[15px] font-medium transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--ultron-accent)] ${
                  isActive
                    ? 'ultron-active-nav text-white'
                    : 'text-[var(--ultron-text)]/85 hover:text-white hover:bg-[var(--ultron-primary)]/16 border border-transparent'
                }`}
                style={{ borderRadius: 'calc(var(--ultron-radius) - 1px)' }}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    isActive
                      ? 'text-white drop-shadow-[0_0_10px_rgba(165,232,255,0.9)]'
                      : 'text-[var(--ultron-highlight)]/85 group-hover:text-[var(--ultron-accent)]'
                  }`}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={health.status === 'offline' ? onRetryConnection : () => onSelectSection('conversations')}
        aria-label={
          health.status === 'offline'
            ? 'Backend offline, click to retry connection'
            : `System status ${statusHeading}. Open Conversations workspace.`
        }
        className="w-full text-left p-3 ultron-status-card transition-all duration-200 hover:border-[var(--ultron-accent)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ultron-accent)]"
        style={{ borderRadius: 'calc(var(--ultron-radius) - 1px)' }}
      >
        <div className="flex items-start gap-2.5">
          <span
            className={`w-3.5 h-3.5 rounded-full mt-0.5 shrink-0 ${isChecking ? 'animate-pulse' : ''}`}
            style={{
              backgroundColor: statusDotColor,
              boxShadow: `0 0 12px ${statusDotColor}`,
            }}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="text-[15px] font-semibold text-white truncate leading-tight">
              {statusHeading}
            </div>
            <div className="text-xs text-[var(--ultron-text-muted)] truncate mt-0.5">
              {statusSub}
            </div>
          </div>
        </div>
        <div className="mt-2.5 overflow-hidden">
          <VoiceWaveform
            ultronState={ultronState}
            audioLevelRef={audioLevelRef}
            bars={30}
            height={34}
          />
        </div>
      </button>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block h-full shrink-0">{content}</div>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full p-2">{content}</div>
        </div>
      )}
    </>
  );
}
