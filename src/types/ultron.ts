export type UltronState =
  | 'IDLE'
  | 'LISTENING'
  | 'UNDERSTANDING'
  | 'THINKING'
  | 'PLANNING'
  | 'EXECUTING'
  | 'WAITING_FOR_APPROVAL'
  | 'SPEAKING'
  | 'COMPLETED'
  | 'ERROR'
  | 'OFFLINE';

export type NavSection =
  | 'home'
  | 'agents'
  | 'memory'
  | 'tools'
  | 'themes'
  | 'settings'
  | 'conversations';

export type SettingsCategory =
  | 'general'
  | 'ai-models'
  | 'voice'
  | 'automation'
  | 'computer-control'
  | 'memory-privacy'
  | 'security'
  | 'appearance'
  | 'notifications'
  | 'advanced';

export interface FileAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  dataBase64: string;
  previewUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  attachments?: Array<{ id: string; name: string; mimeType: string; size: number; previewUrl?: string }>;
  error?: boolean;
  model?: string;
  agentName?: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export type AgentStatus = 'active' | 'idle' | 'paused' | 'draft';

export interface AgentTaskLog {
  id: string;
  summary: string;
  timestamp: string;
  outcome: 'completed' | 'pending' | 'rejected';
}

export interface UltronAgent {
  id: string;
  name: string;
  role: string;
  description: string;
  version: string;
  type: 'built-in' | 'custom' | 'template';
  status: AgentStatus;
  capabilities: string[];
  permissions: {
    files: boolean;
    browser: boolean;
    memory: boolean;
    externalApi: boolean;
    systemControl: boolean;
  };
  model: string;
  teamId?: string;
  isCouncilMember: boolean;
  concurrencyLimit: number;
  temperatureLabel: string;
  systemPrompt: string;
  taskHistory: AgentTaskLog[];
  demo: boolean;
}

export interface AgentTeam {
  id: string;
  name: string;
  objective: string;
  memberIds: string[];
  coordinatorId: string;
}

export type MemoryCategory = 'personal' | 'conversation' | 'long-term' | 'project' | 'knowledge';

export interface MemoryEntry {
  id: string;
  title: string;
  content: string;
  category: MemoryCategory;
  tags: string[];
  pinned: boolean;
  accessLevel: 'full' | 'read-only' | 'restricted';
  source: string;
  createdAt: string;
  updatedAt: string;
  demo?: boolean;
}

export interface MemoryHistoryItem {
  id: string;
  action: 'created' | 'updated' | 'deleted' | 'synced' | 'permission-changed';
  entryTitle: string;
  timestamp: string;
}

export type ToolCategory =
  | 'browser'
  | 'files'
  | 'computer'
  | 'automation'
  | 'apis'
  | 'external';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface UltronTool {
  id: string;
  name: string;
  category: ToolCategory;
  description: string;
  connected: boolean;
  enabled: boolean;
  requiresApproval: boolean;
  riskLevel: RiskLevel;
  capabilities: string[];
  lastUsed?: string;
  demo: boolean;
}

export interface ToolExecutionLog {
  id: string;
  toolId: string;
  toolName: string;
  action: string;
  status: 'approved' | 'rejected' | 'completed' | 'failed';
  timestamp: string;
  riskLevel: RiskLevel;
}

export interface PendingApproval {
  id: string;
  action: string;
  requestingAgent: string;
  targetResource: string;
  reason: string;
  riskLevel: RiskLevel;
  requestedAt: string;
  onConfirmActionType: 'tool-run' | 'memory-clear' | 'agent-delete' | 'security-change';
  payload?: Record<string, unknown>;
}

export interface UltronNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  severity: 'info' | 'success' | 'warning' | 'error';
  source?: string;
}

export type ThemeMode = 'dark' | 'light';

export type ThemeFamily =
  | 'Blue Holographic'
  | 'Cyan Neon'
  | 'Purple Futuristic'
  | 'Emerald Cyber'
  | 'Amber Tactical'
  | 'Crimson Core'
  | 'Cinematic Sci-Fi'
  | 'Minimalist Dark'
  | 'Platinum & Light';

export interface UltronTheme {
  id: string;
  name: string;
  family: ThemeFamily;
  mode: ThemeMode;
  bg: string;
  bgSecondary: string;
  surface: string;
  primary: string;
  secondary: string;
  accent: string;
  highlight: string;
  text: string;
  textMuted: string;
  border: string;
  glowIntensity: number; // 0 to 1.5
  transparency: number; // 0.35 to 0.96
  blurPx: number; // 0 to 24
  cornerRadius: number; // 4 to 24
  fontScale: number; // 0.88 to 1.16
  animationSpeed: number; // 0 to 1.8
  custom?: boolean;
}

export interface UltronSettings {
  userName: string;
  greetingStyle: 'dynamic' | 'hello' | 'welcome';
  language: string;
  launchAtStartup: boolean;
  minimizeToTray: boolean;
  timeFormat: '12h' | '24h';
  selectedModel: string;
  modelRouting: 'balanced' | 'fast' | 'deep-reasoning';
  thinkingLevel: 'minimal' | 'low' | 'medium' | 'high';
  contextWindowMode: 'standard' | 'extended' | 'compact';
  voiceName: string;
  voiceRate: number;
  voiceVolume: number;
  wakeWordEnabled: boolean;
  wakeWordPhrase: string;
  pushToTalkKey: string;
  autoSpeakReplies: boolean;
  micDeviceLabel: string;
  audioOutputLabel: string;
  autonomyLevel: 'supervised' | 'hybrid' | 'assisted-auto';
  requireApprovalHighRisk: boolean;
  requireApprovalExternalComms: boolean;
  scheduledTasksEnabled: boolean;
  backgroundTasksEnabled: boolean;
  windowsBridgeEnabled: boolean;
  allowFileRead: boolean;
  allowFileWrite: boolean;
  allowBrowserAutomation: boolean;
  allowDesktopCapture: boolean;
  allowDeviceAccess: boolean;
  memoryAutoSave: boolean;
  retentionDays: number;
  privacyMode: boolean;
  analyticsConsent: boolean;
  sessionLockMinutes: number;
  requireApprovalSensitive: boolean;
  auditLogging: boolean;
  showGuardian: boolean;
  showEagle: boolean;
  showEarth: boolean;
  showParticles: boolean;
  showCitySkyline: boolean;
  reducedEffects: boolean;
  audioReactive: boolean;
  desktopNotifications: boolean;
  voiceNotifications: boolean;
  taskAlerts: boolean;
  errorAlerts: boolean;
  developerMode: boolean;
  diagnosticsEnabled: boolean;
  concurrencyCap: number;
  particleBudget: 'low' | 'balanced' | 'high';
}

export interface BackendHealth {
  reachable: boolean;
  status: 'checking' | 'online' | 'degraded' | 'offline';
  aiConfigured: boolean;
  version: string;
  model: string;
  checkedAt: string;
  message?: string;
}

export interface SecurityAuditEntry {
  id: string;
  event: string;
  actor: string;
  outcome: 'allowed' | 'approved' | 'rejected' | 'blocked';
  timestamp: string;
}
