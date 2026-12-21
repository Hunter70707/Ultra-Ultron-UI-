import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Database,
  MessageSquare,
  Palette,
  Search,
  Settings,
  ShieldAlert,
  User,
  Wrench,
  X,
} from 'lucide-react';
import type {
  MemoryEntry,
  NavSection,
  PendingApproval,
  UltronAgent,
  UltronNotification,
  UltronTool,
} from '../types/ultron';

/* ────────────────────── APPROVAL MODAL ────────────────────── */

export function ApprovalModal({
  approval,
  onApprove,
  onReject,
}: {
  approval: PendingApproval | null;
  onApprove: () => void;
  onReject: () => void;
}) {
  if (!approval) return null;

  const riskBadgeClass =
    approval.riskLevel === 'critical'
      ? 'text-red-300 border-red-500/60 bg-red-500/15'
      : approval.riskLevel === 'high'
        ? 'text-amber-200 border-amber-500/60 bg-amber-500/15'
        : 'text-sky-200 border-sky-500/60 bg-sky-500/15';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="approval-modal-title"
    >
      <div
        className="w-full max-w-lg ultron-glass-strong p-6 space-y-4"
        style={{ borderRadius: 'var(--ultron-radius)' }}
      >
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="approval-modal-title" className="font-display text-lg font-semibold text-[var(--ultron-text)]">
              Approval Required
            </h2>
            <p className="text-xs text-[var(--ultron-text-muted)] mt-0.5">
              Hybrid autonomy policy paused this sensitive action for your confirmation.
            </p>
          </div>
        </div>

        <div className="space-y-2.5 text-sm border-y border-[var(--ultron-border)]/25 py-3.5">
          <div className="flex justify-between gap-4">
            <span className="text-[var(--ultron-text-muted)]">Action</span>
            <span className="text-right font-medium text-[var(--ultron-text)]">{approval.action}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[var(--ultron-text-muted)]">Requesting Agent</span>
            <span className="text-right text-[var(--ultron-text)]">{approval.requestingAgent}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[var(--ultron-text-muted)]">Target Resource</span>
            <span className="text-right font-mono-num text-xs text-[var(--ultron-highlight)]">
              {approval.targetResource}
            </span>
          </div>
          <div className="flex justify-between gap-4 items-center">
            <span className="text-[var(--ultron-text-muted)]">Risk Level</span>
            <span className={`px-2 py-0.5 rounded border text-xs font-medium uppercase ${riskBadgeClass}`}>
              {approval.riskLevel}
            </span>
          </div>
          <div className="pt-1">
            <span className="text-[var(--ultron-text-muted)] block text-xs mb-1">Reason</span>
            <p className="text-xs text-[var(--ultron-text)] leading-relaxed bg-black/25 p-2.5 rounded-lg">
              {approval.reason}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onReject}
            className="px-4 py-2 rounded-lg text-sm font-medium border border-[var(--ultron-border)]/45 text-[var(--ultron-text)] hover:bg-red-500/20 hover:border-red-500/50 transition-colors cursor-pointer"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={onApprove}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all cursor-pointer flex items-center gap-1.5"
            style={{
              background: 'linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))',
            }}
          >
            <Check className="w-4 h-4" />
            <span>Approve Action</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────── NOTIFICATIONS PANEL ────────────────────── */

export function NotificationsPanel({
  open,
  notifications,
  onClose,
  onMarkAllRead,
  onClearAll,
}: {
  open: boolean;
  notifications: UltronNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Notification center"
        onClick={(e) => e.stopPropagation()}
        className="absolute top-14 right-4 sm:right-6 w-[340px] max-w-[calc(100vw-2rem)] ultron-glass-strong p-4"
        style={{ borderRadius: 'var(--ultron-radius)' }}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[var(--ultron-border)]/25">
          <h2 className="font-display text-sm font-semibold text-[var(--ultron-text)]">
            Notifications
          </h2>
          <div className="flex items-center gap-2 text-xs">
            {notifications.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="text-[var(--ultron-accent)] hover:underline cursor-pointer"
                >
                  Mark read
                </button>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-[var(--ultron-text-muted)] hover:text-[var(--ultron-text)] cursor-pointer"
                >
                  Clear
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="p-1 text-[var(--ultron-text-muted)] hover:text-[var(--ultron-text)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 max-h-72 overflow-y-auto ultron-scroll space-y-2">
          {notifications.length === 0 ? (
            <p className="text-xs text-[var(--ultron-text-muted)] py-6 text-center">
              No notifications right now.
            </p>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3 rounded-lg border text-xs ${
                  n.read
                    ? 'border-[var(--ultron-border)]/20 opacity-75'
                    : 'border-[var(--ultron-accent)]/40 bg-[var(--ultron-primary)]/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--ultron-text)]">{n.title}</span>
                  <span className="text-[11px] text-[var(--ultron-text-muted)] shrink-0">
                    {n.timestamp}
                  </span>
                </div>
                <p className="mt-1 text-[var(--ultron-text-muted)] leading-relaxed">{n.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ────────────────────── PROFILE MENU ────────────────────── */

export function ProfileMenu({
  open,
  userName,
  onClose,
  onNavigate,
}: {
  open: boolean;
  userName: string;
  onClose: () => void;
  onNavigate: (section: NavSection) => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40" onClick={onClose}>
      <div
        role="menu"
        onClick={(e) => e.stopPropagation()}
        className="absolute top-14 right-3 sm:right-5 w-56 ultron-glass-strong p-2"
        style={{ borderRadius: 'var(--ultron-radius)' }}
      >
        <div className="px-3 py-2.5 border-b border-[var(--ultron-border)]/25 mb-1">
          <div className="text-sm font-semibold text-[var(--ultron-text)]">{userName}</div>
          <div className="text-xs text-[var(--ultron-text-muted)]">Local Desktop Profile</div>
        </div>
        {[
          { label: 'Conversations', icon: MessageSquare, section: 'conversations' as NavSection },
          { label: 'Appearance & Themes', icon: Palette, section: 'themes' as NavSection },
          { label: 'Profile Settings', icon: User, section: 'settings' as NavSection },
        ].map(({ label, icon: Icon, section }) => (
          <button
            key={label}
            type="button"
            role="menuitem"
            onClick={() => {
              onNavigate(section);
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[var(--ultron-text)] hover:bg-[var(--ultron-primary)]/18 transition-colors cursor-pointer"
          >
            <Icon className="w-4 h-4 text-[var(--ultron-accent)]" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ────────────────────── GLOBAL SEARCH PALETTE ────────────────────── */

export function GlobalSearchModal({
  open,
  onClose,
  agents,
  memories,
  tools,
  onSelectSection,
}: {
  open: boolean;
  onClose: () => void;
  agents: UltronAgent[];
  memories: MemoryEntry[];
  tools: UltronTool[];
  onSelectSection: (section: NavSection) => void;
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const allQuickNav: Array<{ label: string; section: NavSection; icon: React.ComponentType<{ className?: string }> }> = [
    { label: 'Home Dashboard', section: 'home', icon: User },
    { label: 'Conversations Workspace', section: 'conversations', icon: MessageSquare },
    { label: 'Agents Workspace', section: 'agents', icon: Bot },
    { label: 'Memory Vault', section: 'memory', icon: Database },
    { label: 'Tools & Integrations', section: 'tools', icon: Wrench },
    { label: 'Themes Studio (108 themes)', section: 'themes', icon: Palette },
    { label: 'System Settings', section: 'settings', icon: Settings },
  ];
  const quickNav = allQuickNav.filter((item) => !q || item.label.toLowerCase().includes(q));

  const matchedAgents = q
    ? agents.filter((a) => a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)).slice(0, 4)
    : [];
  const matchedMemories = q
    ? memories.filter((m) => m.title.toLowerCase().includes(q) || m.content.toLowerCase().includes(q)).slice(0, 4)
    : [];
  const matchedTools = q
    ? tools.filter((t) => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)).slice(0, 4)
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global search"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl ultron-glass-strong overflow-hidden"
        style={{ borderRadius: 'var(--ultron-radius)' }}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--ultron-border)]/25">
          <Search className="w-4 h-4 text-[var(--ultron-accent)] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sections, agents, memories, tools..."
            className="flex-1 bg-transparent outline-none text-sm text-[var(--ultron-text)] placeholder:text-[var(--ultron-text-muted)]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 text-[var(--ultron-text-muted)] hover:text-[var(--ultron-text)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto ultron-scroll p-2 space-y-3">
          {quickNav.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-medium text-[var(--ultron-text-muted)]">
                Navigation
              </div>
              {quickNav.map(({ label, section, icon: Icon }) => (
                <button
                  key={section}
                  type="button"
                  onClick={() => {
                    onSelectSection(section);
                    onClose();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[var(--ultron-text)] hover:bg-[var(--ultron-primary)]/18 cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-[var(--ultron-accent)]" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}

          {matchedAgents.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-medium text-[var(--ultron-text-muted)]">
                Agents
              </div>
              {matchedAgents.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => {
                    onSelectSection('agents');
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--ultron-primary)]/18 cursor-pointer"
                >
                  <div className="text-sm text-[var(--ultron-text)]">{a.name}</div>
                  <div className="text-xs text-[var(--ultron-text-muted)]">{a.role}</div>
                </button>
              ))}
            </div>
          )}

          {matchedMemories.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-medium text-[var(--ultron-text-muted)]">
                Memory
              </div>
              {matchedMemories.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onSelectSection('memory');
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--ultron-primary)]/18 cursor-pointer"
                >
                  <div className="text-sm text-[var(--ultron-text)]">{m.title}</div>
                  <div className="text-xs text-[var(--ultron-text-muted)] truncate">{m.content}</div>
                </button>
              ))}
            </div>
          )}

          {matchedTools.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-medium text-[var(--ultron-text-muted)]">
                Tools
              </div>
              {matchedTools.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onSelectSection('tools');
                    onClose();
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--ultron-primary)]/18 cursor-pointer"
                >
                  <div className="text-sm text-[var(--ultron-text)]">{t.name}</div>
                  <div className="text-xs text-[var(--ultron-text-muted)] truncate">{t.description}</div>
                </button>
              ))}
            </div>
          )}

          {quickNav.length === 0 &&
            matchedAgents.length === 0 &&
            matchedMemories.length === 0 &&
            matchedTools.length === 0 && (
              <p className="text-xs text-[var(--ultron-text-muted)] text-center py-6">
                No results found for "{query}".
              </p>
            )}
        </div>
      </div>
    </div>
  );
}

/* ────────────────────── CLOSE CONFIRM MODAL ────────────────────── */

export function CloseConfirmModal({
  open,
  onCancel,
  onMinimizeInstead,
  onResetSession,
}: {
  open: boolean;
  onCancel: () => void;
  onMinimizeInstead: () => void;
  onResetSession: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-label="Close ULTRON window"
    >
      <div
        className="w-full max-w-md ultron-glass-strong p-5 space-y-4"
        style={{ borderRadius: 'var(--ultron-radius)' }}
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-base font-semibold text-[var(--ultron-text)]">
              Close Desktop Window?
            </h2>
            <p className="text-xs text-[var(--ultron-text-muted)] mt-1 leading-relaxed">
              In the browser preview, you can minimize ULTRON to a compact floating dock or reset the active workspace state.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-[var(--ultron-border)]/40 text-[var(--ultron-text)] hover:bg-white/10 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onResetSession}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-red-500/40 text-red-300 hover:bg-red-500/15 cursor-pointer"
          >
            Close & Reset Home
          </button>
          <button
            type="button"
            onClick={onMinimizeInstead}
            className="px-3.5 py-2 rounded-lg text-xs font-medium text-white cursor-pointer"
            style={{ background: 'linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))' }}
          >
            Minimize to Dock
          </button>
        </div>
      </div>
    </div>
  );
}
