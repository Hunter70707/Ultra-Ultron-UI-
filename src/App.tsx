import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Clock, Maximize2 } from 'lucide-react';
import type {
  BackendHealth,
  ChatMessage,
  Conversation,
  FileAttachment,
  MemoryEntry,
  MemoryHistoryItem,
  NavSection,
  PendingApproval,
  SecurityAuditEntry,
  SettingsCategory,
  ToolCategory,
  ToolExecutionLog,
  UltronAgent,
  UltronNotification,
  UltronSettings,
  UltronState,
  UltronTheme,
  UltronTool,
} from './types/ultron';
import { DEFAULT_THEME_ID, ULTRON_THEMES } from './data/themes';
import {
  DEFAULT_SETTINGS,
  INITIAL_AGENTS,
  INITIAL_AUDIT_LOG,
  INITIAL_CONVERSATIONS,
  INITIAL_MEMORIES,
  INITIAL_MEMORY_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_TEAMS,
  INITIAL_TOOLS,
} from './data/seedData';
import {
  buildConversationTitle,
  formatClock,
  getDynamicGreeting,
  requiresApproval,
} from './utils/ultronLogic';
import { getSceneProfile } from './scene/animationState';
import { LivingUltronBackdrop } from './components/LivingUltronBackdrop';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { ChatBar } from './components/ChatBar';
import {
  ApprovalModal,
  CloseConfirmModal,
  GlobalSearchModal,
  NotificationsPanel,
  ProfileMenu,
} from './components/GlobalOverlays';
import { AgentsWorkspace } from './components/workspaces/AgentsWorkspace';
import { MemoryWorkspace } from './components/workspaces/MemoryWorkspace';
import { ToolsWorkspace } from './components/workspaces/ToolsWorkspace';
import { ThemesWorkspace } from './components/workspaces/ThemesWorkspace';
import { SettingsWorkspace } from './components/workspaces/SettingsWorkspace';
import { ConversationsWorkspace } from './components/workspaces/ConversationsWorkspace';

const STORAGE_KEY = 'ultron_ai_workspace_v1';
const USER_AVATAR_SRC = '/src/assets/images/ultron_user_avatar_1797853820730.jpg';

interface PersistedState {
  settings?: UltronSettings;
  activeThemeId?: string;
  customThemes?: UltronTheme[];
  agents?: UltronAgent[];
  memories?: MemoryEntry[];
  memoryHistory?: MemoryHistoryItem[];
  tools?: UltronTool[];
  conversations?: Conversation[];
  auditLog?: SecurityAuditEntry[];
  hasSentFirstMessage?: boolean;
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PersistedState;
  } catch {
    return {};
  }
}

export default function App() {
  const initial = useMemo(() => loadPersisted(), []);

  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [settingsCategory, setSettingsCategory] = useState<SettingsCategory>('general');
  const [toolsInitialCategory, setToolsInitialCategory] = useState<'all' | ToolCategory>('all');
  const [ultronState, setUltronState] = useState<UltronState>('IDLE');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [settings, setSettings] = useState<UltronSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...(initial.settings ?? {}),
  }));
  const [customThemes, setCustomThemes] = useState<UltronTheme[]>(initial.customThemes ?? []);
  const [activeThemeId, setActiveThemeId] = useState<string>(initial.activeThemeId ?? DEFAULT_THEME_ID);
  const [themeOverride, setThemeOverride] = useState<Partial<UltronTheme>>({});

  const [agents, setAgents] = useState<UltronAgent[]>(initial.agents ?? INITIAL_AGENTS);
  const [teams] = useState(INITIAL_TEAMS);
  const [memories, setMemories] = useState<MemoryEntry[]>(initial.memories ?? INITIAL_MEMORIES);
  const [memoryHistory, setMemoryHistory] = useState<MemoryHistoryItem[]>(
    initial.memoryHistory ?? INITIAL_MEMORY_HISTORY
  );
  const [tools, setTools] = useState<UltronTool[]>(initial.tools ?? INITIAL_TOOLS);
  const [toolLogs, setToolLogs] = useState<ToolExecutionLog[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>(
    initial.conversations?.length ? initial.conversations : INITIAL_CONVERSATIONS
  );
  const [activeConvId, setActiveConvId] = useState<string>(
    initial.conversations?.[0]?.id ?? INITIAL_CONVERSATIONS[0].id
  );
  const [notifications, setNotifications] = useState<UltronNotification[]>(INITIAL_NOTIFICATIONS);
  const [auditLog, setAuditLog] = useState<SecurityAuditEntry[]>(
    initial.auditLog ?? INITIAL_AUDIT_LOG
  );

  // Overlays & window state
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [pendingApproval, setPendingApproval] = useState<PendingApproval | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [hasSentFirstMessage, setHasSentFirstMessage] = useState<boolean>(
    Boolean(initial.hasSentFirstMessage)
  );

  // Live clock
  const [now, setNow] = useState(() => new Date());

  // Chat & voice state
  const [inputValue, setInputValue] = useState('');
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const audioLevelRef = useRef(0);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioRafRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<{ stop?: () => void } | null>(null);

  const [health, setHealth] = useState<BackendHealth>({
    reachable: false,
    status: 'checking',
    aiConfigured: false,
    version: '1.0.0',
    model: 'gemini-helium',
    checkedAt: new Date().toISOString(),
    message: 'Connecting to backend...',
  });

  const allThemes = useMemo(() => [...customThemes, ...ULTRON_THEMES], [customThemes]);
  const activeTheme = useMemo<UltronTheme>(() => {
    const base = allThemes.find((t) => t.id === activeThemeId) ?? ULTRON_THEMES[0];
    return { ...base, ...themeOverride };
  }, [allThemes, activeThemeId, themeOverride]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const addAudit = useCallback(
    (event: string, outcome: SecurityAuditEntry['outcome'], actor = 'User') => {
      if (!settings.auditLogging) return;
      setAuditLog((prev) => [
        { id: `aud-${Date.now()}`, event, actor, outcome, timestamp: new Date().toISOString() },
        ...prev.slice(0, 49),
      ]);
    },
    [settings.auditLogging]
  );

  const addNotification = useCallback(
    (title: string, message: string, severity: UltronNotification['severity'] = 'info') => {
      if (!settings.desktopNotifications) return;
      setNotifications((prev) => [
        {
          id: `n-${Date.now()}`,
          title,
          message,
          severity,
          read: false,
          timestamp: 'Just now',
        },
        ...prev.slice(0, 29),
      ]);
    },
    [settings.desktopNotifications]
  );

  // Sync theme CSS variables and html dark class
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', activeTheme.mode === 'dark');
    root.style.setProperty('--ultron-bg', activeTheme.bg);
    root.style.setProperty('--ultron-bg-secondary', activeTheme.bgSecondary);
    root.style.setProperty('--ultron-surface', activeTheme.surface);
    root.style.setProperty('--ultron-primary', activeTheme.primary);
    root.style.setProperty('--ultron-secondary', activeTheme.secondary);
    root.style.setProperty('--ultron-accent', activeTheme.accent);
    root.style.setProperty('--ultron-highlight', activeTheme.highlight);
    root.style.setProperty('--ultron-text', activeTheme.text);
    root.style.setProperty('--ultron-text-muted', activeTheme.textMuted);
    root.style.setProperty('--ultron-border', activeTheme.border);
    root.style.setProperty('--ultron-glow', String(activeTheme.glowIntensity));
    root.style.setProperty('--ultron-alpha', String(activeTheme.transparency));
    root.style.setProperty('--ultron-blur', `${activeTheme.blurPx}px`);
    root.style.setProperty('--ultron-radius', `${activeTheme.cornerRadius}px`);
    root.style.setProperty('--ultron-font-scale', String(activeTheme.fontScale));
    root.style.setProperty('--ultron-anim-speed', String(activeTheme.animationSpeed));
  }, [activeTheme]);

  // Expose live state attribute for accessibility/diagnostics
  useEffect(() => {
    document.body.setAttribute('data-ultron-state', ultronState);
  }, [ultronState]);

  // Persist user data safely
  useEffect(() => {
    try {
      const payload: PersistedState = {
        settings,
        activeThemeId,
        customThemes,
        agents,
        memories,
        memoryHistory,
        tools,
        conversations,
        auditLog,
        hasSentFirstMessage,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [settings, activeThemeId, customThemes, agents, memories, memoryHistory, tools, conversations, auditLog, hasSentFirstMessage]);

  // Clock ticker (updates every second)
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Backend health check
  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (!res.ok) throw new Error('Health check failed');
      const data = await res.json();
      setHealth({
        reachable: true,
        status: data.aiConfigured ? 'online' : 'degraded',
        aiConfigured: Boolean(data.aiConfigured),
        version: data.version || '1.0.0',
        model: data.model || 'gemini-helium',
        checkedAt: data.checkedAt || new Date().toISOString(),
        message: data.message,
      });
      setUltronState((prev) => (prev === 'OFFLINE' ? 'IDLE' : prev));
    } catch {
      setHealth((prev) => ({
        ...prev,
        reachable: false,
        status: 'offline',
        aiConfigured: false,
        checkedAt: new Date().toISOString(),
        message: 'Unable to reach backend server. Click to retry.',
      }));
      setUltronState('OFFLINE');
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  // Keyboard shortcuts (Ctrl+K global search, Escape closes overlays)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowSearch((prev) => !prev);
      } else if (e.key === 'Escape') {
        setShowSearch(false);
        setShowNotifications(false);
        setShowProfile(false);
        setShowCloseConfirm(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Clean up audio on unmount
  const stopListening = useCallback(() => {
    cancelAnimationFrame(audioRafRef.current);
    audioLevelRef.current = 0;
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    mediaStreamRef.current = null;
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    try {
      recognitionRef.current?.stop?.();
    } catch {
      // ignore
    }
    recognitionRef.current = null;
    setIsListening(false);
    setUltronState((prev) => (prev === 'LISTENING' ? 'IDLE' : prev));
  }, []);

  useEffect(() => {
    return () => {
      stopListening();
      abortRef.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, [stopListening]);

  const toggleMic = async () => {
    if (isListening) {
      stopListening();
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        showToast('Microphone API is unavailable in this browser.');
        setUltronState('ERROR');
        window.setTimeout(() => setUltronState('IDLE'), 2000);
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      const src = ctx.createMediaStreamSource(stream);
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const sampleAudio = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        audioLevelRef.current = Math.min(1, sum / (data.length * 140));
        audioRafRef.current = requestAnimationFrame(sampleAudio);
      };
      sampleAudio();

      // Optional Web Speech API live transcript
      const win = window as unknown as {
        SpeechRecognition?: new () => {
          continuous: boolean;
          interimResults: boolean;
          lang: string;
          onresult: (ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
          start: () => void;
          stop: () => void;
        };
        webkitSpeechRecognition?: new () => {
          continuous: boolean;
          interimResults: boolean;
          lang: string;
          onresult: (ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void;
          start: () => void;
          stop: () => void;
        };
      };
      const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechCtor) {
        const recog = new SpeechCtor();
        recog.continuous = true;
        recog.interimResults = true;
        recog.lang = 'en-US';
        recog.onresult = (ev) => {
          const text = Array.from(ev.results)
            .map((r) => r[0]?.transcript || '')
            .join(' ');
          if (text.trim()) setInputValue(text.trim());
        };
        recog.start();
        recognitionRef.current = recog;
      }

      setIsListening(true);
      setUltronState('LISTENING');
    } catch {
      showToast('Microphone permission denied or unavailable.');
      setUltronState('ERROR');
      window.setTimeout(() => setUltronState('IDLE'), 2200);
    }
  };

  const speakText = useCallback(
    (text: string) => {
      if (!window.speechSynthesis) {
        showToast('Speech synthesis is unavailable in this browser.');
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text.replace(/```[\s\S]*?```/g, 'code block omitted'));
      utter.rate = settings.voiceRate;
      utter.volume = settings.voiceVolume;
      utter.onstart = () => {
        setIsSpeaking(true);
        setUltronState('SPEAKING');
      };
      utter.onend = () => {
        setIsSpeaking(false);
        setUltronState('IDLE');
      };
      utter.onerror = () => {
        setIsSpeaking(false);
        setUltronState('IDLE');
      };
      window.speechSynthesis.speak(utter);
    },
    [settings.voiceRate, settings.voiceVolume, showToast]
  );

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setUltronState((prev) => (prev === 'SPEAKING' ? 'IDLE' : prev));
  }, []);

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    Array.from(fileList)
      .slice(0, 4 - attachments.length)
      .forEach((file) => {
        if (file.size > 6 * 1024 * 1024) {
          showToast(`"${file.name}" exceeds 6 MB limit.`);
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const base64 = result.includes(',') ? result.split(',')[1] : '';
          setAttachments((prev) => [
            ...prev,
            {
              id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: file.name,
              mimeType: file.type || 'text/plain',
              size: file.size,
              dataBase64: base64,
              previewUrl: file.type.startsWith('image/') ? result : undefined,
            },
          ]);
        };
        reader.readAsDataURL(file);
      });
  };

  const sendPrompt = async (overrideText?: string) => {
    const prompt = (overrideText ?? inputValue).trim();
    if (!prompt && attachments.length === 0) return;
    if (isListening) stopListening();

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: prompt || 'Analyze attached files.',
      timestamp: new Date().toISOString(),
      attachments: attachments.map((a) => ({
        id: a.id,
        name: a.name,
        mimeType: a.mimeType,
        size: a.size,
        previewUrl: a.previewUrl,
      })),
    };

    const currentAttachments = [...attachments];
    if (!overrideText) {
      setInputValue('');
      setAttachments([]);
    }

    let targetConvId = activeConvId;
    const existingConv = conversations.find((c) => c.id === activeConvId);
    const historyToSend = (existingConv?.messages ?? [])
      .filter((m) => !m.error)
      .slice(settings.contextWindowMode === 'compact' ? -6 : -12)
      .map((m) => ({ role: m.role, content: m.content }));

    if (!existingConv) {
      const newConv: Conversation = {
        id: `conv-${Date.now()}`,
        title: buildConversationTitle(prompt || 'Attachment Request'),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [userMsg],
      };
      targetConvId = newConv.id;
      setConversations((prev) => [newConv, ...prev]);
      setActiveConvId(newConv.id);
    } else {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                title: c.messages.length <= 1 && c.title === 'New Conversation' ? buildConversationTitle(prompt) : c.title,
                updatedAt: new Date().toISOString(),
                messages: [...c.messages, userMsg],
              }
            : c
        )
      );
    }

    setHasSentFirstMessage(true);
    setActiveSection('conversations');
    setIsGenerating(true);
    setUltronState('THINKING');

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: prompt,
          model: settings.selectedModel,
          thinkingLevel: settings.thinkingLevel,
          userName: settings.userName,
          history: historyToSend,
          attachments: currentAttachments.map((a) => ({
            name: a.name,
            mimeType: a.mimeType,
            dataBase64: a.dataBase64,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      const replyMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: data.reply,
        timestamp: data.completedAt || new Date().toISOString(),
        model: data.model,
        agentName: 'ULTRON AI',
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? { ...c, updatedAt: new Date().toISOString(), messages: [...c.messages, replyMsg] }
            : c
        )
      );

      if (settings.autoSpeakReplies) {
        speakText(data.reply);
      } else {
        setUltronState('COMPLETED');
        window.setTimeout(() => setUltronState((s) => (s === 'COMPLETED' ? 'IDLE' : s)), 1600);
      }
      if (settings.taskAlerts) {
        addNotification('Response Ready', `ULTRON replied in "${existingConv?.title || 'Conversation'}".`, 'success');
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') {
        setUltronState('IDLE');
        return;
      }
      const message =
        err instanceof Error ? err.message : 'Unable to reach AI backend. Please try again.';
      const errMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: message,
        timestamp: new Date().toISOString(),
        error: true,
        agentName: 'ULTRON AI',
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? { ...c, updatedAt: new Date().toISOString(), messages: [...c.messages, errMsg] }
            : c
        )
      );
      setUltronState('ERROR');
      if (settings.errorAlerts) addNotification('AI Request Error', message, 'error');
      window.setTimeout(() => setUltronState((s) => (s === 'ERROR' ? 'IDLE' : s)), 2600);
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  const handleStopGeneration = () => {
    abortRef.current?.abort();
    setIsGenerating(false);
    setUltronState('IDLE');
  };

  const handleRegenerate = (assistantMsg: ChatMessage) => {
    const conv = conversations.find((c) => c.id === activeConvId);
    if (!conv) return;
    const idx = conv.messages.findIndex((m) => m.id === assistantMsg.id);
    if (idx <= 0) return;
    const prevUser = [...conv.messages.slice(0, idx)].reverse().find((m) => m.role === 'user');
    if (prevUser) sendPrompt(prevUser.content);
  };

  const handleQuickAction = (action: 'browser' | 'files' | 'system' | 'explore') => {
    if (action === 'browser') {
      setToolsInitialCategory('browser');
      setActiveSection('tools');
    } else if (action === 'files') {
      setToolsInitialCategory('files');
      setActiveSection('tools');
    } else if (action === 'system') {
      setSettingsCategory('advanced');
      setActiveSection('settings');
    } else {
      setActiveSection('themes');
    }
  };

  // Approval actions
  const triggerApproval = (approval: Omit<PendingApproval, 'id' | 'requestedAt'>) => {
    setUltronState('WAITING_FOR_APPROVAL');
    setPendingApproval({
      ...approval,
      id: `apr-${Date.now()}`,
      requestedAt: new Date().toISOString(),
    });
  };

  const handleApprovePending = () => {
    if (!pendingApproval) return;
    const apr = pendingApproval;
    setPendingApproval(null);

    if (apr.onConfirmActionType === 'memory-clear') {
      setMemories([]);
      setMemoryHistory((prev) => [
        { id: `mh-${Date.now()}`, action: 'deleted', entryTitle: 'Cleared entire vault', timestamp: new Date().toISOString() },
        ...prev,
      ]);
      showToast('Memory vault cleared.');
    } else if (apr.onConfirmActionType === 'agent-delete' && typeof apr.payload?.agentId === 'string') {
      setAgents((prev) => prev.filter((a) => a.id !== apr.payload?.agentId));
      showToast('Agent deleted.');
    } else if (apr.onConfirmActionType === 'tool-run' && typeof apr.payload?.toolId === 'string') {
      const toolId = apr.payload.toolId;
      const toolName = String(apr.payload.toolName || 'Tool');
      setToolLogs((prev) => [
        {
          id: `tl-${Date.now()}`,
          toolId,
          toolName,
          action: apr.action,
          status: 'approved',
          timestamp: new Date().toISOString(),
          riskLevel: apr.riskLevel,
        },
        ...prev.slice(0, 29),
      ]);
      showToast(`${toolName} check approved (no desktop bridge attached).`);
    }

    addAudit(`Approved: ${apr.action}`, 'approved', apr.requestingAgent);
    setUltronState('EXECUTING');
    window.setTimeout(() => setUltronState('IDLE'), 1200);
  };

  const handleRejectPending = () => {
    if (!pendingApproval) return;
    const apr = pendingApproval;
    setPendingApproval(null);
    if (apr.onConfirmActionType === 'tool-run' && typeof apr.payload?.toolId === 'string') {
      const toolId = apr.payload.toolId;
      const toolName = String(apr.payload.toolName || 'Tool');
      setToolLogs((prev) => [
        {
          id: `tl-${Date.now()}`,
          toolId,
          toolName,
          action: apr.action,
          status: 'rejected',
          timestamp: new Date().toISOString(),
          riskLevel: apr.riskLevel,
        },
        ...prev.slice(0, 29),
      ]);
    }
    addAudit(`Rejected: ${apr.action}`, 'rejected', apr.requestingAgent);
    showToast('Action rejected.');
    setUltronState('IDLE');
  };

  const handleExportBackup = () => {
    const blob = new Blob(
      [JSON.stringify({ settings, activeThemeId, customThemes, agents, memories, tools, exportedAt: new Date().toISOString() }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ultron-ai-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Local backup downloaded.');
  };

  const greeting = getDynamicGreeting(settings.userName, now, settings.greetingStyle);
  const clock = formatClock(now, settings.timeFormat);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeProfile = getSceneProfile(ultronState);

  if (isMinimized) {
    return (
      <div
        className="h-screen w-screen flex items-end justify-center pb-8"
        style={{ backgroundColor: 'var(--ultron-bg)' }}
      >
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          className="flex items-center gap-3 px-6 py-3 rounded-full ultron-input-bar text-sm font-medium text-[var(--ultron-text)] cursor-pointer hover:scale-105 transition-transform"
        >
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: health.reachable ? '#10B981' : '#EF4444' }}
          />
          <span className="font-display tracking-widest">ULTRON AI</span>
          <Maximize2 className="w-4 h-4 text-[var(--ultron-accent)]" />
          <span className="text-xs text-[var(--ultron-text-muted)]">Restore</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`h-screen w-screen overflow-hidden flex relative ${
        isMaximized ? 'p-0' : 'p-0 lg:p-2'
      }`}
      style={{
        backgroundColor: 'var(--ultron-bg)',
        color: 'var(--ultron-text)',
      }}
    >
      {/* Living Reference-Matched Holographic Backdrop (stays mounted on Home, softly dimmed behind secondary views) */}
      <div
        className={`fixed inset-0 z-0 transition-opacity duration-500 ${
          activeSection === 'home' ? 'opacity-100' : 'opacity-22 pointer-events-none'
        }`}
        aria-hidden="true"
      >
        <LivingUltronBackdrop
          ultronState={ultronState}
          theme={activeTheme}
          settings={settings}
          audioLevelRef={audioLevelRef}
        />
      </div>

      {/* Outer Glowing Desktop HUD Window Frame */}
      <div
        className={`relative z-10 flex w-full h-full gap-0 lg:gap-2.5 overflow-hidden ${
          isMaximized ? '' : 'lg:rounded-2xl lg:ultron-window-frame lg:p-1.5'
        }`}
      >
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          ultronState={ultronState}
          health={health}
          onRetryConnection={checkHealth}
          audioLevelRef={audioLevelRef}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          <TopBar
            health={health}
            unreadCount={unreadCount}
            userName={settings.userName}
            isMaximized={isMaximized}
            activeSection={activeSection}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenNotifications={() => setShowNotifications((v) => !v)}
            onOpenSearch={() => setShowSearch(true)}
            onOpenProfile={() => setShowProfile((v) => !v)}
            onMinimize={() => setIsMinimized(true)}
            onToggleMaximize={() => {
              setIsMaximized((prev) => !prev);
              if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen?.().catch(() => {});
              } else {
                document.exitFullscreen?.().catch(() => {});
              }
            }}
            onCloseRequest={() => setShowCloseConfirm(true)}
            onRetryHealth={checkHealth}
          />

          <main className="flex-1 relative min-h-0 overflow-hidden px-3 sm:px-5 pb-2.5 sm:pb-3">
            {activeSection === 'home' && (
              <div className="h-full w-full flex flex-col justify-between relative">
                {/* Top-right Avatar + Clock stacked */}
                <div className="flex items-start justify-end gap-4 pt-1">
                  <div className="ml-auto flex flex-col items-end gap-2.5">
                    {/* Desktop glowing circular guardian avatar right above the clock */}
                    <button
                      type="button"
                      onClick={() => setShowProfile((v) => !v)}
                      aria-label={`Open profile menu for ${settings.userName}`}
                      className="hidden lg:flex items-center gap-1.5 group cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ultron-accent)] rounded-full"
                    >
                      <span
                        className="w-[62px] h-[62px] rounded-full overflow-hidden flex items-center justify-center font-display text-lg font-bold text-white border-2 border-[var(--ultron-accent)] transition-transform duration-200 group-hover:scale-105"
                        style={{
                          background: `linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))`,
                          boxShadow:
                            '0 0 22px color-mix(in srgb, var(--ultron-primary) 75%, transparent), 0 0 8px color-mix(in srgb, var(--ultron-accent) 60%, transparent)',
                        }}
                      >
                        {!avatarError ? (
                          <img
                            src={USER_AVATAR_SRC}
                            alt={settings.userName}
                            referrerPolicy="no-referrer"
                            onError={() => setAvatarError(true)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (settings.userName.trim()[0] || 'H').toUpperCase()
                        )}
                      </span>
                      <ChevronDown className="w-4 h-4 text-white/85 group-hover:text-[var(--ultron-accent)] transition-colors" />
                    </button>

                    {/* Hexagonal Live Clock card */}
                    <div className="ultron-hex-wrap">
                      <div className="ultron-hex-inner gap-2.5 px-5 py-2">
                        <Clock className="w-6 h-6 text-[var(--ultron-accent)] shrink-0 drop-shadow-[0_0_8px_rgba(0,217,255,0.65)]" />
                        <div className="text-left leading-tight">
                          <div className="font-mono-num text-sm sm:text-base font-semibold text-white whitespace-nowrap">
                            {clock.time}
                            {clock.period && (
                              <span className="text-[11px] font-medium text-white/80 ml-1">
                                {clock.period}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[var(--ultron-highlight)]/85 whitespace-nowrap">
                            {clock.dateLabel}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right-side Greeting Area positioned right beside the eagle and above the city skyline */}
                <div className="flex-1 flex items-end sm:items-center justify-center sm:justify-end pointer-events-none px-1 pb-5 sm:pb-0 sm:pt-12 sm:pr-2 md:pr-4">
                  <div className="text-center sm:text-right max-w-[380px] pointer-events-auto px-4 py-2 sm:p-0 rounded-2xl bg-[#020711]/55 sm:bg-transparent">
                    {ultronState !== 'IDLE' && (
                      <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full ultron-glass text-xs font-medium text-[var(--ultron-highlight)]">
                        <span>{activeProfile.statusLabel}</span>
                        <span className="text-[var(--ultron-text-muted)]">· {activeProfile.statusSubtext}</span>
                      </div>
                    )}
                    {!hasSentFirstMessage && (
                      <>
                        <h1
                          className="font-display font-bold tracking-tight leading-[1.06] whitespace-nowrap"
                          style={{
                            fontSize: 'clamp(2.05rem, 3.35vw, 3.15rem)',
                            textShadow: '0 4px 28px rgba(0, 0, 0, 0.9)',
                            color: activeTheme.mode === 'light' ? activeTheme.text : '#FFFFFF',
                          }}
                        >
                          {greeting.prefix}{' '}
                          <span
                            className="bg-clip-text text-transparent"
                            style={{
                              backgroundImage: `linear-gradient(90deg, var(--ultron-accent), var(--ultron-highlight), var(--ultron-primary))`,
                              filter:
                                'drop-shadow(0 0 20px color-mix(in srgb, var(--ultron-accent) 68%, transparent))',
                            }}
                          >
                            {greeting.name}!
                          </span>
                        </h1>
                        <p
                          className="mt-1.5 text-sm sm:text-lg font-medium"
                          style={{
                            color: activeTheme.mode === 'light' ? activeTheme.textMuted : '#EBF4FF',
                            textShadow: '0 2px 18px rgba(0, 0, 0, 0.9)',
                          }}
                        >
                          {greeting.subtitle}
                        </p>
                        <div
                          className="mt-3 h-[2.5px] w-44 sm:w-56 mx-auto sm:ml-auto sm:mr-0 rounded-full ultron-underline-sweep"
                          style={{
                            background: `linear-gradient(90deg, transparent, var(--ultron-accent) 55%, var(--ultron-highlight) 100%)`,
                            boxShadow: '0 0 14px color-mix(in srgb, var(--ultron-accent) 85%, transparent)',
                          }}
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </div>
                </div>

                {/* Bottom Floating Hexagonal AI Interaction Bar & Quick Actions */}
                <div className="pt-1 pb-0.5">
                  <ChatBar
                    value={inputValue}
                    onChange={setInputValue}
                    onSend={() => sendPrompt()}
                    onStop={handleStopGeneration}
                    isGenerating={isGenerating}
                    isListening={isListening}
                    onToggleMic={toggleMic}
                    attachments={attachments}
                    onAddFiles={handleAddFiles}
                    onRemoveAttachment={(id) =>
                      setAttachments((prev) => prev.filter((a) => a.id !== id))
                    }
                    ultronState={ultronState}
                    onQuickAction={handleQuickAction}
                    showQuickActions
                  />
                </div>
              </div>
            )}

            {activeSection === 'agents' && (
              <AgentsWorkspace
                agents={agents}
                teams={teams}
                concurrencyCap={settings.concurrencyCap}
                onCreateAgent={(payload) => {
                  setAgents((prev) => [
                    {
                      ...payload,
                      id: `agent-${Date.now()}`,
                      taskHistory: [],
                      demo: false,
                    },
                    ...prev,
                  ]);
                  showToast(`Created agent "${payload.name}".`);
                  addAudit(`Created custom agent ${payload.name}`, 'allowed');
                }}
                onToggleStatus={(id) =>
                  setAgents((prev) =>
                    prev.map((a) =>
                      a.id === id
                        ? { ...a, status: a.status === 'active' ? 'paused' : 'active' }
                        : a
                    )
                  )
                }
                onUpdateAgent={(id, patch) =>
                  setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)))
                }
                onRequestDeleteAgent={(agent) =>
                  triggerApproval({
                    action: `Delete agent "${agent.name}"`,
                    requestingAgent: 'Agents Workspace',
                    targetResource: agent.id,
                    reason: 'Removing an agent permanently clears its local configuration and task history.',
                    riskLevel: 'high',
                    onConfirmActionType: 'agent-delete',
                    payload: { agentId: agent.id },
                  })
                }
                onBumpVersion={(id) =>
                  setAgents((prev) =>
                    prev.map((a) => {
                      if (a.id !== id) return a;
                      const parts = a.version.split('.').map(Number);
                      parts[2] = (parts[2] || 0) + 1;
                      return { ...a, version: parts.join('.') };
                    })
                  )
                }
                onCloneTemplate={(tpl) => {
                  setAgents((prev) => [
                    {
                      ...tpl,
                      id: `agent-${Date.now()}`,
                      name: tpl.name.replace(' Template', ''),
                      type: 'custom',
                      status: 'active',
                      version: '1.0.0',
                      demo: false,
                    },
                    ...prev,
                  ]);
                  showToast(`Created agent from template.`);
                }}
              />
            )}

            {activeSection === 'memory' && (
              <MemoryWorkspace
                entries={memories}
                history={memoryHistory}
                autoSave={settings.memoryAutoSave}
                onToggleAutoSave={(val) => setSettings((s) => ({ ...s, memoryAutoSave: val }))}
                onAddMemory={(entry) => {
                  const ts = new Date().toISOString();
                  setMemories((prev) => [
                    { ...entry, id: `mem-${Date.now()}`, createdAt: ts, updatedAt: ts },
                    ...prev,
                  ]);
                  setMemoryHistory((prev) => [
                    { id: `mh-${Date.now()}`, action: 'created', entryTitle: entry.title, timestamp: ts },
                    ...prev,
                  ]);
                  showToast('Memory entry saved.');
                }}
                onUpdateMemory={(id, patch) => {
                  const ts = new Date().toISOString();
                  setMemories((prev) =>
                    prev.map((m) => (m.id === id ? { ...m, ...patch, updatedAt: ts } : m))
                  );
                  const target = memories.find((m) => m.id === id);
                  if (target) {
                    setMemoryHistory((prev) => [
                      { id: `mh-${Date.now()}`, action: 'updated', entryTitle: patch.title || target.title, timestamp: ts },
                      ...prev,
                    ]);
                  }
                }}
                onDeleteMemory={(id) => {
                  const target = memories.find((m) => m.id === id);
                  setMemories((prev) => prev.filter((m) => m.id !== id));
                  if (target) {
                    setMemoryHistory((prev) => [
                      { id: `mh-${Date.now()}`, action: 'deleted', entryTitle: target.title, timestamp: new Date().toISOString() },
                      ...prev,
                    ]);
                  }
                  showToast('Memory entry removed.');
                }}
                onRequestClearAll={() =>
                  triggerApproval({
                    action: 'Clear entire local Memory Vault',
                    requestingAgent: 'Memory Workspace',
                    targetResource: `${memories.length} memory entries`,
                    reason: 'This destructive action removes all saved preferences, notes, and project memories from local storage.',
                    riskLevel: 'critical',
                    onConfirmActionType: 'memory-clear',
                  })
                }
                onExportMemories={() => {
                  const blob = new Blob([JSON.stringify(memories, null, 2)], {
                    type: 'application/json',
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'ultron-memory-vault.json';
                  a.click();
                  URL.revokeObjectURL(url);
                  showToast('Memory vault exported.');
                }}
              />
            )}

            {activeSection === 'tools' && (
              <ToolsWorkspace
                tools={tools}
                logs={toolLogs}
                initialCategory={toolsInitialCategory}
                onToggleTool={(id) =>
                  setTools((prev) => prev.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t)))
                }
                onToggleApproval={(id) =>
                  setTools((prev) =>
                    prev.map((t) =>
                      t.id === id ? { ...t, requiresApproval: !t.requiresApproval } : t
                    )
                  )
                }
                onRequestRunTool={(tool) => {
                  if (!tool.enabled) {
                    showToast(`Enable "${tool.name}" before running a test check.`);
                    return;
                  }
                  if (requiresApproval(tool, settings)) {
                    triggerApproval({
                      action: `Execute test run: ${tool.name}`,
                      requestingAgent: 'Tools Workspace',
                      targetResource: tool.name,
                      reason: `${tool.riskLevel.toUpperCase()} risk adapter requires explicit user approval under current autonomy policy (${settings.autonomyLevel}).`,
                      riskLevel: tool.riskLevel,
                      onConfirmActionType: 'tool-run',
                      payload: { toolId: tool.id, toolName: tool.name },
                    });
                  } else {
                    setToolLogs((prev) => [
                      {
                        id: `tl-${Date.now()}`,
                        toolId: tool.id,
                        toolName: tool.name,
                        action: tool.connected ? 'Verified live endpoint' : 'Simulated adapter readiness check',
                        status: 'completed',
                        timestamp: new Date().toISOString(),
                        riskLevel: tool.riskLevel,
                      },
                      ...prev.slice(0, 29),
                    ]);
                    if (tool.id === 'tool-gemini-core') checkHealth();
                    showToast(`${tool.name} check completed.`);
                  }
                }}
              />
            )}

            {activeSection === 'themes' && (
              <ThemesWorkspace
                themes={allThemes}
                activeTheme={activeTheme}
                settings={settings}
                onSelectTheme={(t) => {
                  setActiveThemeId(t.id);
                  setThemeOverride({});
                  showToast(`Applied "${t.name}" theme.`);
                }}
                onUpdateActiveTheme={(patch) => setThemeOverride((prev) => ({ ...prev, ...patch }))}
                onCreateCustomTheme={(t) => {
                  setCustomThemes((prev) => [t, ...prev]);
                  setActiveThemeId(t.id);
                  setThemeOverride({});
                }}
                onUpdateSettings={(patch) => setSettings((s) => ({ ...s, ...patch }))}
                onResetTheme={() => {
                  setActiveThemeId(DEFAULT_THEME_ID);
                  setThemeOverride({});
                  showToast('Restored Ultron Core Blue theme.');
                }}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsWorkspace
                settings={settings}
                activeCategory={settingsCategory}
                onSelectCategory={setSettingsCategory}
                onUpdateSettings={(patch) => setSettings((s) => ({ ...s, ...patch }))}
                health={health}
                onRefreshHealth={checkHealth}
                auditLog={auditLog}
                onPreviewApproval={() =>
                  triggerApproval({
                    action: 'Delete 14 temporary log files (Demo Preview)',
                    requestingAgent: 'Aegis Sentinel',
                    targetResource: 'C:\\Users\\Hussan\\Temp\\ultron-logs\\',
                    reason: 'Example high-risk confirmation prompt demonstrating hybrid autonomy security controls.',
                    riskLevel: 'high',
                    onConfirmActionType: 'tool-run',
                    payload: { toolId: 'demo-preview', toolName: 'Security Approval Preview' },
                  })
                }
                onPreviewState={(st) => {
                  setUltronState(st);
                  showToast(`Visual state set to ${st}.`);
                }}
                onExportBackup={handleExportBackup}
                onResetAll={() => {
                  localStorage.removeItem(STORAGE_KEY);
                  setSettings(DEFAULT_SETTINGS);
                  setActiveThemeId(DEFAULT_THEME_ID);
                  setThemeOverride({});
                  setAgents(INITIAL_AGENTS);
                  setMemories(INITIAL_MEMORIES);
                  setMemoryHistory(INITIAL_MEMORY_HISTORY);
                  setTools(INITIAL_TOOLS);
                  setConversations(INITIAL_CONVERSATIONS);
                  setActiveConvId(INITIAL_CONVERSATIONS[0].id);
                  setHasSentFirstMessage(false);
                  showToast('Workspace reset to default state.');
                }}
                onOpenThemes={() => setActiveSection('themes')}
              />
            )}

            {activeSection === 'conversations' && (
              <ConversationsWorkspace
                conversations={conversations}
                activeId={activeConvId}
                onSelectConversation={setActiveConvId}
                onNewConversation={() => {
                  const conv: Conversation = {
                    id: `conv-${Date.now()}`,
                    title: 'New Conversation',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    messages: [],
                  };
                  setConversations((prev) => [conv, ...prev]);
                  setActiveConvId(conv.id);
                }}
                onDeleteConversation={(id) => {
                  setConversations((prev) => {
                    const next = prev.filter((c) => c.id !== id);
                    if (activeConvId === id && next[0]) setActiveConvId(next[0].id);
                    return next;
                  });
                }}
                onSpeakText={speakText}
                onStopSpeaking={stopSpeaking}
                isSpeaking={isSpeaking}
                onRegenerate={handleRegenerate}
                inputValue={inputValue}
                onInputChange={setInputValue}
                onSend={() => sendPrompt()}
                onStop={handleStopGeneration}
                isGenerating={isGenerating}
                isListening={isListening}
                onToggleMic={toggleMic}
                attachments={attachments}
                onAddFiles={handleAddFiles}
                onRemoveAttachment={(id) =>
                  setAttachments((prev) => prev.filter((a) => a.id !== id))
                }
                ultronState={ultronState}
                onQuickAction={handleQuickAction}
              />
            )}
          </main>
        </div>
      </div>

      {/* Global Overlays */}
      <ApprovalModal
        approval={pendingApproval}
        onApprove={handleApprovePending}
        onReject={handleRejectPending}
      />
      <NotificationsPanel
        open={showNotifications}
        notifications={notifications}
        onClose={() => setShowNotifications(false)}
        onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
        onClearAll={() => setNotifications([])}
      />
      <ProfileMenu
        open={showProfile}
        userName={settings.userName}
        onClose={() => setShowProfile(false)}
        onNavigate={setActiveSection}
      />
      <GlobalSearchModal
        open={showSearch}
        onClose={() => setShowSearch(false)}
        agents={agents}
        memories={memories}
        tools={tools}
        onSelectSection={setActiveSection}
      />
      <CloseConfirmModal
        open={showCloseConfirm}
        onCancel={() => setShowCloseConfirm(false)}
        onMinimizeInstead={() => {
          setShowCloseConfirm(false);
          setIsMinimized(true);
        }}
        onResetSession={() => {
          setShowCloseConfirm(false);
          setActiveSection('home');
          setUltronState('IDLE');
          setHasSentFirstMessage(false);
        }}
      />

      {/* Compact Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full ultron-glass-strong text-xs font-medium text-[var(--ultron-text)] pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
