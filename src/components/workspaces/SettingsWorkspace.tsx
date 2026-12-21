import {
  Bell,
  Cpu,
  Database,
  Eye,
  Monitor,
  Palette,
  RefreshCw,
  Shield,
  Sliders,
  Volume2,
  Zap,
} from 'lucide-react';
import type {
  BackendHealth,
  SecurityAuditEntry,
  SettingsCategory,
  UltronSettings,
  UltronState,
} from '../../types/ultron';

interface SettingsWorkspaceProps {
  settings: UltronSettings;
  activeCategory: SettingsCategory;
  onSelectCategory: (cat: SettingsCategory) => void;
  onUpdateSettings: (patch: Partial<UltronSettings>) => void;
  health: BackendHealth;
  onRefreshHealth: () => void;
  auditLog: SecurityAuditEntry[];
  onPreviewApproval: () => void;
  onPreviewState: (state: UltronState) => void;
  onExportBackup: () => void;
  onResetAll: () => void;
  onOpenThemes: () => void;
}

const CATEGORIES: Array<{ id: SettingsCategory; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'general', label: 'General', icon: Sliders },
  { id: 'ai-models', label: 'AI & Models', icon: Cpu },
  { id: 'voice', label: 'Voice', icon: Volume2 },
  { id: 'automation', label: 'Automation', icon: Zap },
  { id: 'computer-control', label: 'Computer Control', icon: Monitor },
  { id: 'memory-privacy', label: 'Memory & Privacy', icon: Database },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'advanced', label: 'Advanced', icon: Eye },
];

function SettingToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <label className="flex items-start justify-between gap-4 py-3 border-b border-[var(--ultron-border)]/15 last:border-0 cursor-pointer">
      <div className="min-w-0">
        <div className="text-sm font-medium text-[var(--ultron-text)]">{label}</div>
        <div className="text-xs text-[var(--ultron-text-muted)] mt-0.5 leading-relaxed">
          {description}
        </div>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 w-4 h-4 accent-[var(--ultron-accent)] shrink-0 cursor-pointer"
      />
    </label>
  );
}

export function SettingsWorkspace({
  settings,
  activeCategory,
  onSelectCategory,
  onUpdateSettings,
  health,
  onRefreshHealth,
  auditLog,
  onPreviewApproval,
  onPreviewState,
  onExportBackup,
  onResetAll,
  onOpenThemes,
}: SettingsWorkspaceProps) {
  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--ultron-text)]">
          Settings
        </h1>
        <p className="text-xs text-[var(--ultron-text-muted)] mt-0.5">
          Configure personalization, AI routing, voice, permissions, visual effects, and desktop diagnostics.
        </p>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 overflow-hidden">
        {/* Category list */}
        <nav
          aria-label="Settings categories"
          className="lg:col-span-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto ultron-scroll pb-1 lg:pr-1"
        >
          {CATEGORIES.map(({ id, label, icon: Icon }) => {
            const active = id === activeCategory;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectCategory(id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'ultron-active-nav text-white'
                    : 'text-[var(--ultron-text-muted)] hover:text-[var(--ultron-text)] hover:bg-[var(--ultron-primary)]/12'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active category panel */}
        <div
          className="lg:col-span-9 overflow-y-auto ultron-scroll ultron-glass p-5 sm:p-6 space-y-5"
          style={{ borderRadius: 'var(--ultron-radius)' }}
        >
          {activeCategory === 'general' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold text-[var(--ultron-text)]">General</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs">
                  <span className="text-[var(--ultron-text-muted)]">Display Name (Greeting)</span>
                  <input
                    value={settings.userName}
                    onChange={(e) => onUpdateSettings({ userName: e.target.value })}
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-black/25 border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
                  />
                </label>
                <label className="block text-xs">
                  <span className="text-[var(--ultron-text-muted)]">Greeting Style</span>
                  <select
                    value={settings.greetingStyle}
                    onChange={(e) =>
                      onUpdateSettings({ greetingStyle: e.target.value as UltronSettings['greetingStyle'] })
                    }
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] outline-none"
                  >
                    <option value="hello">Hello, Name!</option>
                    <option value="dynamic">Time-aware (Good morning/afternoon/evening)</option>
                    <option value="welcome">Welcome back, Name!</option>
                  </select>
                </label>
                <label className="block text-xs">
                  <span className="text-[var(--ultron-text-muted)]">Time Format</span>
                  <select
                    value={settings.timeFormat}
                    onChange={(e) => onUpdateSettings({ timeFormat: e.target.value as '12h' | '24h' })}
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] outline-none"
                  >
                    <option value="12h">12-hour (AM/PM)</option>
                    <option value="24h">24-hour</option>
                  </select>
                </label>
                <label className="block text-xs">
                  <span className="text-[var(--ultron-text-muted)]">Language</span>
                  <select
                    value={settings.language}
                    onChange={(e) => onUpdateSettings({ language: e.target.value })}
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] outline-none"
                  >
                    <option>English (US)</option>
                    <option>English (UK)</option>
                    <option>Urdu (Latin)</option>
                  </select>
                </label>
              </div>
              <SettingToggle
                label="Launch at System Startup"
                description="Preference stored for future Windows Electron/Tauri packaging."
                checked={settings.launchAtStartup}
                onChange={(val) => onUpdateSettings({ launchAtStartup: val })}
              />
              <SettingToggle
                label="Minimize to System Tray"
                description="Keep ULTRON tucked into a compact dock when closing the main window."
                checked={settings.minimizeToTray}
                onChange={(val) => onUpdateSettings({ minimizeToTray: val })}
              />
            </div>
          )}

          {activeCategory === 'ai-models' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[var(--ultron-text)]">AI & Models</h2>
                <button
                  type="button"
                  onClick={onRefreshHealth}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg ultron-glass text-xs text-[var(--ultron-text)] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[var(--ultron-accent)]" />
                  <span>Check Status</span>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-black/25 border border-[var(--ultron-border)]/25 text-xs space-y-1.5">
                <div className="font-semibold text-[var(--ultron-text)]">
                  Backend Connection: {health.reachable ? (health.aiConfigured ? 'Connected & Ready' : 'Connected (API secret not yet active)') : 'Offline'}
                </div>
                <p className="text-[var(--ultron-text-muted)] leading-relaxed">
                  {health.message || 'Server-side AI requests route through /api/chat.'}
                </p>
                <p className="text-[var(--ultron-text-muted)]">
                  Credentials are managed securely on the server via Settings &gt; Secrets.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs">
                  <span className="text-[var(--ultron-text-muted)]">Primary Reasoning Model</span>
                  <select
                    value={settings.selectedModel}
                    onChange={(e) => onUpdateSettings({ selectedModel: e.target.value })}
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] outline-none"
                  >
                    <option value="gemini-helium">gemini-helium (Fast & Balanced)</option>
                    <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Ultra Low Latency)</option>
                    <option value="gemini-4-neon">gemini-4-neon (Complex Reasoning)</option>
                  </select>
                </label>

                <label className="block text-xs">
                  <span className="text-[var(--ultron-text-muted)]">Thinking Depth</span>
                  <select
                    value={settings.thinkingLevel}
                    onChange={(e) =>
                      onUpdateSettings({ thinkingLevel: e.target.value as UltronSettings['thinkingLevel'] })
                    }
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] outline-none"
                  >
                    <option value="minimal">Minimal</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </label>

                <label className="block text-xs">
                  <span className="text-[var(--ultron-text-muted)]">Model Routing Strategy</span>
                  <select
                    value={settings.modelRouting}
                    onChange={(e) =>
                      onUpdateSettings({ modelRouting: e.target.value as UltronSettings['modelRouting'] })
                    }
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] outline-none"
                  >
                    <option value="balanced">Balanced</option>
                    <option value="fast">Fastest Response</option>
                    <option value="deep-reasoning">Deep Reasoning First</option>
                  </select>
                </label>

                <label className="block text-xs">
                  <span className="text-[var(--ultron-text-muted)]">Context Window Mode</span>
                  <select
                    value={settings.contextWindowMode}
                    onChange={(e) =>
                      onUpdateSettings({ contextWindowMode: e.target.value as UltronSettings['contextWindowMode'] })
                    }
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] outline-none"
                  >
                    <option value="compact">Compact (last 6 messages)</option>
                    <option value="standard">Standard (last 12 messages)</option>
                    <option value="extended">Extended</option>
                  </select>
                </label>
              </div>
            </div>
          )}

          {activeCategory === 'voice' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold text-[var(--ultron-text)]">Voice</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="block">
                  <span className="text-[var(--ultron-text-muted)]">Speaking Speed ({settings.voiceRate.toFixed(1)}x)</span>
                  <input
                    type="range"
                    min={0.7}
                    max={1.5}
                    step={0.1}
                    value={settings.voiceRate}
                    onChange={(e) => onUpdateSettings({ voiceRate: Number(e.target.value) })}
                    className="mt-2 w-full accent-[var(--ultron-accent)]"
                  />
                </label>
                <label className="block">
                  <span className="text-[var(--ultron-text-muted)]">Voice Volume ({Math.round(settings.voiceVolume * 100)}%)</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.voiceVolume}
                    onChange={(e) => onUpdateSettings({ voiceVolume: Number(e.target.value) })}
                    className="mt-2 w-full accent-[var(--ultron-accent)]"
                  />
                </label>
                <label className="block">
                  <span className="text-[var(--ultron-text-muted)]">Wake Word Phrase</span>
                  <input
                    value={settings.wakeWordPhrase}
                    onChange={(e) => onUpdateSettings({ wakeWordPhrase: e.target.value })}
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-black/25 border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)]"
                  />
                </label>
                <label className="block">
                  <span className="text-[var(--ultron-text-muted)]">Push-to-Talk Shortcut</span>
                  <input
                    value={settings.pushToTalkKey}
                    onChange={(e) => onUpdateSettings({ pushToTalkKey: e.target.value })}
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-black/25 border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)]"
                  />
                </label>
              </div>
              <SettingToggle
                label="Auto-Speak AI Replies"
                description="Use browser speech synthesis to read ULTRON responses aloud automatically."
                checked={settings.autoSpeakReplies}
                onChange={(val) => onUpdateSettings({ autoSpeakReplies: val })}
              />
              <SettingToggle
                label="Wake Word Detection (Desktop Bridge)"
                description="Requires background audio service when packaged as a Windows desktop EXE."
                checked={settings.wakeWordEnabled}
                onChange={(val) => onUpdateSettings({ wakeWordEnabled: val })}
              />
            </div>
          )}

          {activeCategory === 'automation' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold text-[var(--ultron-text)]">Automation</h2>
              <label className="block text-xs max-w-xs">
                <span className="text-[var(--ultron-text-muted)]">Autonomy Policy</span>
                <select
                  value={settings.autonomyLevel}
                  onChange={(e) =>
                    onUpdateSettings({ autonomyLevel: e.target.value as UltronSettings['autonomyLevel'] })
                  }
                  className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] outline-none"
                >
                  <option value="supervised">Supervised (Ask for all actions)</option>
                  <option value="hybrid">Hybrid (Recommended)</option>
                  <option value="assisted-auto">Assisted Auto (Critical still asks)</option>
                </select>
              </label>
              <SettingToggle
                label="Require Approval for High-Risk Tasks"
                description="Always prompt before file deletion, system modifications, or high-impact automation."
                checked={settings.requireApprovalHighRisk}
                onChange={(val) => onUpdateSettings({ requireApprovalHighRisk: val })}
              />
              <SettingToggle
                label="Require Approval for External Communications"
                description="Pause outbound emails, messages, and webhook calls for confirmation."
                checked={settings.requireApprovalExternalComms}
                onChange={(val) => onUpdateSettings({ requireApprovalExternalComms: val })}
              />
              <SettingToggle
                label="Scheduled Tasks"
                description="Enable scheduled triggers once the local desktop worker is attached."
                checked={settings.scheduledTasksEnabled}
                onChange={(val) => onUpdateSettings({ scheduledTasksEnabled: val })}
              />
            </div>
          )}

          {activeCategory === 'computer-control' && (
            <div className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-[var(--ultron-text)]">Computer Control</h2>
              <p className="text-xs text-[var(--ultron-text-muted)] pb-2">
                These permissions prepare ULTRON for the future Windows Electron/Tauri IPC bridge. No OS commands execute in the browser preview.
              </p>
              <SettingToggle
                label="Windows Bridge Adapter"
                description="Allow desktop shell IPC communication once packaged as an EXE."
                checked={settings.windowsBridgeEnabled}
                onChange={(val) => onUpdateSettings({ windowsBridgeEnabled: val })}
              />
              <SettingToggle
                label="Read Local Files"
                description="Permit read-only inspection of approved workspace folders."
                checked={settings.allowFileRead}
                onChange={(val) => onUpdateSettings({ allowFileRead: val })}
              />
              <SettingToggle
                label="Write / Modify Local Files"
                description="Allow edits and file organization with confirmation on destructive actions."
                checked={settings.allowFileWrite}
                onChange={(val) => onUpdateSettings({ allowFileWrite: val })}
              />
              <SettingToggle
                label="Browser Automation"
                description="Enable structured tab navigation and page capture permissions."
                checked={settings.allowBrowserAutomation}
                onChange={(val) => onUpdateSettings({ allowBrowserAutomation: val })}
              />
              <SettingToggle
                label="Desktop Screen Context"
                description="Opt-in permission for reading the active window when requested."
                checked={settings.allowDesktopCapture}
                onChange={(val) => onUpdateSettings({ allowDesktopCapture: val })}
              />
            </div>
          )}

          {activeCategory === 'memory-privacy' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold text-[var(--ultron-text)]">Memory & Privacy</h2>
              <SettingToggle
                label="Auto-Save Local Memory"
                description="Store preferences and project facts in your browser's local storage."
                checked={settings.memoryAutoSave}
                onChange={(val) => onUpdateSettings({ memoryAutoSave: val })}
              />
              <SettingToggle
                label="Privacy Mode"
                description="Avoid retaining transient conversation logs beyond the active session."
                checked={settings.privacyMode}
                onChange={(val) => onUpdateSettings({ privacyMode: val })}
              />
              <label className="block text-xs max-w-xs">
                <span className="text-[var(--ultron-text-muted)]">Retention Period (days)</span>
                <input
                  type="number"
                  min={7}
                  max={365}
                  value={settings.retentionDays}
                  onChange={(e) => onUpdateSettings({ retentionDays: Number(e.target.value) || 30 })}
                  className="mt-1.5 w-full px-3 py-2 rounded-lg bg-black/25 border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] font-mono-num"
                />
              </label>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onExportBackup}
                  className="px-4 py-2 rounded-lg ultron-glass text-xs font-medium text-[var(--ultron-text)] hover:border-[var(--ultron-accent)] cursor-pointer"
                >
                  Export Local Data JSON
                </button>
              </div>
            </div>
          )}

          {activeCategory === 'security' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[var(--ultron-text)]">Security</h2>
                <button
                  type="button"
                  onClick={onPreviewApproval}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-amber-500/50 text-amber-200 hover:bg-amber-500/15 cursor-pointer"
                >
                  Preview Approval Modal
                </button>
              </div>
              <SettingToggle
                label="Audit Logging"
                description="Record permission approvals, rejections, and configuration events locally."
                checked={settings.auditLogging}
                onChange={(val) => onUpdateSettings({ auditLogging: val })}
              />
              <SettingToggle
                label="Sensitive Action Confirmation"
                description="Keep approval gates mandatory for destructive or security-sensitive changes."
                checked={settings.requireApprovalSensitive}
                onChange={(val) => onUpdateSettings({ requireApprovalSensitive: val })}
              />

              <div className="pt-2">
                <h3 className="text-xs font-semibold text-[var(--ultron-text)] mb-2">Recent Security Audit Log</h3>
                <div className="space-y-1.5 max-h-56 overflow-y-auto ultron-scroll">
                  {auditLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 text-xs py-2 border-b border-[var(--ultron-border)]/15 last:border-0"
                    >
                      <div className="min-w-0">
                        <span className="text-[var(--ultron-text)]">{entry.event}</span>
                        <span className="text-[var(--ultron-text-muted)]"> · {entry.actor}</span>
                      </div>
                      <span
                        className={`capitalize shrink-0 ${
                          entry.outcome === 'allowed' || entry.outcome === 'approved'
                            ? 'text-emerald-400'
                            : 'text-amber-400'
                        }`}
                      >
                        {entry.outcome}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeCategory === 'appearance' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[var(--ultron-text)]">Appearance</h2>
                <button
                  type="button"
                  onClick={onOpenThemes}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-white cursor-pointer"
                  style={{ background: 'linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))' }}
                >
                  Open Themes Studio
                </button>
              </div>
              <SettingToggle
                label="Show Masked Male Guardian"
                description="Render the central hooded cybernetic guardian avatar in the 3D scene."
                checked={settings.showGuardian}
                onChange={(val) => onUpdateSettings({ showGuardian: val })}
              />
              <SettingToggle
                label="Show Cybernetic Eagle"
                description="Render the articulated eagle companion behind the guardian."
                checked={settings.showEagle}
                onChange={(val) => onUpdateSettings({ showEagle: val })}
              />
              <SettingToggle
                label="Show Holographic Earth"
                description="Display the rotating globe and orbital rings above the guardian's hand."
                checked={settings.showEarth}
                onChange={(val) => onUpdateSettings({ showEarth: val })}
              />
              <SettingToggle
                label="Show Neural Particles"
                description="Ambient floating digital particles reacting to assistant states."
                checked={settings.showParticles}
                onChange={(val) => onUpdateSettings({ showParticles: val })}
              />
              <SettingToggle
                label="Reduced Effects Mode"
                description="Lowers motion intensity and particles for mid-range laptops."
                checked={settings.reducedEffects}
                onChange={(val) => onUpdateSettings({ reducedEffects: val })}
              />
              <SettingToggle
                label="Audio-Reactive Visuals"
                description="Drive waveform and subtle glow response from microphone input levels."
                checked={settings.audioReactive}
                onChange={(val) => onUpdateSettings({ audioReactive: val })}
              />
            </div>
          )}

          {activeCategory === 'notifications' && (
            <div className="space-y-2">
              <h2 className="font-display text-lg font-semibold text-[var(--ultron-text)]">Notifications</h2>
              <SettingToggle
                label="Desktop Notifications"
                description="Show in-app alerts when tasks or approvals require attention."
                checked={settings.desktopNotifications}
                onChange={(val) => onUpdateSettings({ desktopNotifications: val })}
              />
              <SettingToggle
                label="Voice Notifications"
                description="Announce key state changes using speech synthesis."
                checked={settings.voiceNotifications}
                onChange={(val) => onUpdateSettings({ voiceNotifications: val })}
              />
              <SettingToggle
                label="Task Completion Alerts"
                description="Notify when multi-step agent or chat tasks complete."
                checked={settings.taskAlerts}
                onChange={(val) => onUpdateSettings({ taskAlerts: val })}
              />
              <SettingToggle
                label="Error Alerts"
                description="Surface clear human-readable diagnostics when backend calls fail."
                checked={settings.errorAlerts}
                onChange={(val) => onUpdateSettings({ errorAlerts: val })}
              />
            </div>
          )}

          {activeCategory === 'advanced' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-semibold text-[var(--ultron-text)]">Advanced & Diagnostics</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-lg bg-black/25 border border-[var(--ultron-border)]/20">
                  <div className="text-[var(--ultron-text-muted)]">Backend Status</div>
                  <div className="font-semibold text-[var(--ultron-text)] mt-1">
                    {health.reachable ? 'Reachable' : 'Unreachable'} ({health.status})
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-black/25 border border-[var(--ultron-border)]/20">
                  <div className="text-[var(--ultron-text-muted)]">Application Version</div>
                  <div className="font-mono-num font-semibold text-[var(--ultron-text)] mt-1">
                    v{health.version}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="block">
                  <span className="text-[var(--ultron-text-muted)]">Agent Concurrency Cap</span>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    value={settings.concurrencyCap}
                    onChange={(e) => onUpdateSettings({ concurrencyCap: Math.max(1, Number(e.target.value) || 4) })}
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-black/25 border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] font-mono-num"
                  />
                </label>
                <label className="block">
                  <span className="text-[var(--ultron-text-muted)]">Particle Budget</span>
                  <select
                    value={settings.particleBudget}
                    onChange={(e) =>
                      onUpdateSettings({ particleBudget: e.target.value as UltronSettings['particleBudget'] })
                    }
                    className="mt-1.5 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/35 text-sm text-[var(--ultron-text)] outline-none"
                  >
                    <option value="low">Low (Performance)</option>
                    <option value="balanced">Balanced</option>
                    <option value="high">High (Visual Fidelity)</option>
                  </select>
                </label>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--ultron-border)]/20">
                <div className="text-xs font-semibold text-[var(--ultron-text)]">
                  Preview Intelligent UI States
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      'IDLE',
                      'LISTENING',
                      'UNDERSTANDING',
                      'THINKING',
                      'PLANNING',
                      'EXECUTING',
                      'SPEAKING',
                      'COMPLETED',
                      'ERROR',
                      'OFFLINE',
                    ] as UltronState[]
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onPreviewState(st)}
                      className="px-2.5 py-1 rounded-md text-[11px] ultron-glass text-[var(--ultron-text)] hover:border-[var(--ultron-accent)] cursor-pointer"
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--ultron-border)]/20">
                <button
                  type="button"
                  onClick={onExportBackup}
                  className="px-3.5 py-2 rounded-lg ultron-glass text-xs text-[var(--ultron-text)] hover:border-[var(--ultron-accent)] cursor-pointer"
                >
                  Download Backup
                </button>
                <button
                  type="button"
                  onClick={onResetAll}
                  className="px-3.5 py-2 rounded-lg border border-red-500/45 text-xs text-red-300 hover:bg-red-500/15 cursor-pointer"
                >
                  Reset Local Data
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
