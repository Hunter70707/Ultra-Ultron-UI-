import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  MessageSquarePlus,
  RefreshCw,
  Search,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ChatMessage, Conversation, FileAttachment, UltronState } from '../../types/ultron';
import { ChatBar } from '../ChatBar';
import { UltronLogo } from '../UltronLogo';

interface ConversationsWorkspaceProps {
  conversations: Conversation[];
  activeId: string;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  onSpeakText: (text: string) => void;
  onStopSpeaking: () => void;
  isSpeaking: boolean;
  onRegenerate: (message: ChatMessage) => void;
  inputValue: string;
  onInputChange: (val: string) => void;
  onSend: () => void;
  onStop: () => void;
  isGenerating: boolean;
  isListening: boolean;
  onToggleMic: () => void;
  attachments: FileAttachment[];
  onAddFiles: (files: FileList | null) => void;
  onRemoveAttachment: (id: string) => void;
  ultronState: UltronState;
  onQuickAction: (action: 'browser' | 'files' | 'system' | 'explore') => void;
}

function renderMessageContent(content: string) {
  const parts = content.split(/(```[\s\S]*?```)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('```') && part.endsWith('```')) {
      const inner = part.slice(3, -3);
      const nl = inner.indexOf('\n');
      const lang = nl > -1 ? inner.slice(0, nl).trim() : '';
      const code = nl > -1 ? inner.slice(nl + 1) : inner;
      return (
        <pre
          key={idx}
          className="my-2 p-3 rounded-lg bg-[#030A18] border border-[var(--ultron-border)]/35 overflow-x-auto text-xs font-mono-num text-[#CBE8FF]"
        >
          {lang && (
            <div className="text-[10px] text-[var(--ultron-accent)] mb-1.5 uppercase">
              {lang}
            </div>
          )}
          <code>{code}</code>
        </pre>
      );
    }
    return (
      <p key={idx} className="whitespace-pre-wrap leading-relaxed">
        {part}
      </p>
    );
  });
}

export function ConversationsWorkspace({
  conversations,
  activeId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  onSpeakText,
  onStopSpeaking,
  isSpeaking,
  onRegenerate,
  inputValue,
  onInputChange,
  onSend,
  onStop,
  isGenerating,
  isListening,
  onToggleMic,
  attachments,
  onAddFiles,
  onRemoveAttachment,
  ultronState,
  onQuickAction,
}: ConversationsWorkspaceProps) {
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const active = conversations.find((c) => c.id === activeId) ?? conversations[0];
  const filteredConvs = conversations.filter(
    (c) =>
      !search.trim() ||
      c.title.toLowerCase().includes(search.trim().toLowerCase()) ||
      c.messages.some((m) => m.content.toLowerCase().includes(search.trim().toLowerCase()))
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [active?.messages.length, isGenerating]);

  const handleCopy = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-hidden">
      {/* History sidebar */}
      <div
        className="hidden lg:flex lg:col-span-3 flex-col ultron-glass p-3 overflow-hidden"
        style={{ borderRadius: 'var(--ultron-radius)' }}
      >
        <div className="flex items-center justify-between gap-2 pb-3">
          <h2 className="font-display text-sm font-semibold text-[var(--ultron-text)]">
            Conversations
          </h2>
          <button
            type="button"
            onClick={onNewConversation}
            aria-label="Start new conversation"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white cursor-pointer"
            style={{ background: 'linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))' }}
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>

        <div className="relative mb-2.5">
          <Search className="w-3.5 h-3.5 text-[var(--ultron-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chats..."
            aria-label="Search conversations"
            className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-black/25 border border-[var(--ultron-border)]/25 text-xs text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
          />
        </div>

        <div className="flex-1 overflow-y-auto ultron-scroll space-y-1 pr-0.5">
          {filteredConvs.map((conv) => (
            <div
              key={conv.id}
              className={`group flex items-center gap-1 rounded-lg px-2.5 py-2 transition-colors ${
                conv.id === active?.id
                  ? 'ultron-active-nav'
                  : 'hover:bg-[var(--ultron-primary)]/12'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectConversation(conv.id)}
                className="flex-1 text-left min-w-0 cursor-pointer"
              >
                <div className="text-xs font-medium text-[var(--ultron-text)] truncate">
                  {conv.title}
                </div>
                <div className="text-[11px] text-[var(--ultron-text-muted)]">
                  {conv.messages.length} message{conv.messages.length === 1 ? '' : 's'}
                </div>
              </button>
              {conversations.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteConversation(conv.id)}
                  aria-label={`Delete conversation ${conv.title}`}
                  className="opacity-0 group-hover:opacity-100 p-1 text-[var(--ultron-text-muted)] hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Active thread */}
      <div className="lg:col-span-9 flex flex-col min-h-0 overflow-hidden">
        <div className="flex items-center justify-between gap-2 pb-3 shrink-0">
          <div className="min-w-0">
            <h1 className="font-display text-lg font-bold text-[var(--ultron-text)] truncate">
              {active?.title || 'New Conversation'}
            </h1>
            <p className="text-xs text-[var(--ultron-text-muted)]">
              Server-side Gemini reasoning workspace · Shift+Enter for new line
            </p>
          </div>
          <button
            type="button"
            onClick={onNewConversation}
            className="lg:hidden flex items-center gap-1 px-3 py-1.5 rounded-lg ultron-glass text-xs text-[var(--ultron-text)] cursor-pointer shrink-0"
          >
            <MessageSquarePlus className="w-3.5 h-3.5 text-[var(--ultron-accent)]" />
            <span>New</span>
          </button>
        </div>

        <div
          className="flex-1 overflow-y-auto ultron-scroll space-y-4 pr-2 pb-4"
        >
          {active?.messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full ultron-glass flex items-center justify-center shrink-0 mt-1">
                  <UltronLogo size={20} />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[76%] p-4 text-sm space-y-2 ${
                  msg.role === 'user'
                    ? 'bg-[var(--ultron-primary)]/25 border border-[var(--ultron-accent)]/45 text-[var(--ultron-text)]'
                    : msg.error
                      ? 'bg-red-500/12 border border-red-500/45 text-red-100'
                      : 'ultron-glass text-[var(--ultron-text)]'
                }`}
                style={{ borderRadius: 'var(--ultron-radius)' }}
              >
                <div className="flex items-center justify-between gap-4 text-[11px] text-[var(--ultron-text-muted)]">
                  <span className="font-medium text-[var(--ultron-highlight)]">
                    {msg.role === 'user' ? 'You' : msg.agentName || 'ULTRON AI'}
                  </span>
                  <span className="font-mono-num">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {msg.attachments.map((att) => (
                      <div key={att.id} className="flex items-center gap-1.5 text-xs bg-black/25 px-2 py-1 rounded">
                        {att.previewUrl && (
                          <img src={att.previewUrl} alt={att.name} className="w-8 h-8 rounded object-cover" />
                        )}
                        <span className="truncate max-w-[140px]">{att.name}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="text-sm">{renderMessageContent(msg.content)}</div>

                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-3 pt-1 text-[11px] text-[var(--ultron-text-muted)]">
                    <button
                      type="button"
                      onClick={() => handleCopy(msg)}
                      className="flex items-center gap-1 hover:text-[var(--ultron-accent)] cursor-pointer"
                    >
                      {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => (isSpeaking ? onStopSpeaking() : onSpeakText(msg.content))}
                      className="flex items-center gap-1 hover:text-[var(--ultron-accent)] cursor-pointer"
                    >
                      {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{isSpeaking ? 'Stop Voice' : 'Listen'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRegenerate(msg)}
                      disabled={isGenerating}
                      className="flex items-center gap-1 hover:text-[var(--ultron-accent)] disabled:opacity-40 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Regenerate</span>
                    </button>
                    {msg.model && <span className="ml-auto font-mono-num opacity-70">{msg.model}</span>}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isGenerating && (
            <div className="flex items-center gap-3 text-xs text-[var(--ultron-highlight)] pl-1">
              <div className="w-8 h-8 rounded-full ultron-glass flex items-center justify-center">
                <UltronLogo size={20} />
              </div>
              <span>Thinking and synthesizing response...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="pt-2 shrink-0">
          <ChatBar
            value={inputValue}
            onChange={onInputChange}
            onSend={onSend}
            onStop={onStop}
            isGenerating={isGenerating}
            isListening={isListening}
            onToggleMic={onToggleMic}
            attachments={attachments}
            onAddFiles={onAddFiles}
            onRemoveAttachment={onRemoveAttachment}
            ultronState={ultronState}
            onQuickAction={onQuickAction}
            showQuickActions={false}
          />
        </div>
      </div>
    </div>
  );
}
