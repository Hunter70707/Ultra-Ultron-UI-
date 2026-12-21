import { useRef } from 'react';
import {
  AudioLines,
  FolderOpen,
  Mic,
  MicOff,
  Paperclip,
  Send,
  Settings,
  Square,
  Star,
  X,
  Zap,
} from 'lucide-react';
import type { FileAttachment, UltronState } from '../types/ultron';
import { formatBytes } from '../utils/ultronLogic';

interface ChatBarProps {
  value: string;
  onChange: (value: string) => void;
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
  showQuickActions?: boolean;
  placeholder?: string;
}

export function ChatBar({
  value,
  onChange,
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
  showQuickActions = true,
  placeholder = 'Talk or type your request...',
}: ChatBarProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isGenerating && (value.trim() || attachments.length > 0)) {
        onSend();
      }
    }
  };

  const canSend = (value.trim().length > 0 || attachments.length > 0) && !isGenerating;

  return (
    <div className="w-full max-w-[960px] mx-auto px-1 sm:px-3">
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2 px-6">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="flex items-center gap-2 px-2.5 py-1 rounded-lg ultron-glass text-xs text-[var(--ultron-text)]"
            >
              {att.previewUrl && (
                <img
                  src={att.previewUrl}
                  alt={att.name}
                  className="w-5 h-5 rounded object-cover"
                />
              )}
              <span className="max-w-[140px] truncate">{att.name}</span>
              <span className="text-[var(--ultron-text-muted)] font-mono-num">
                {formatBytes(att.size)}
              </span>
              <button
                type="button"
                onClick={() => onRemoveAttachment(att.id)}
                aria-label={`Remove attachment ${att.name}`}
                className="text-[var(--ultron-text-muted)] hover:text-red-400 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="ultron-chat-hex-wrap transition-all duration-200">
        <div className="ultron-chat-hex-inner px-4 sm:px-6 py-2 flex items-center gap-3 sm:gap-4">
          {/* Left: Voice waveform / listening trigger inside glowing circle */}
          <button
            type="button"
            onClick={onToggleMic}
            aria-label={isListening ? 'Stop voice listening' : 'Start voice listening'}
            title={isListening ? 'Stop listening' : 'Voice input'}
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full shrink-0 flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ultron-accent)] ${
              isListening
                ? 'bg-[var(--ultron-accent)] text-[#020711] shadow-[0_0_24px_rgba(0,217,255,0.85)]'
                : 'bg-[var(--ultron-bg-secondary)]/95 text-white border-[1.5px] border-[var(--ultron-accent)] shadow-[0_0_18px_color-mix(in_srgb,var(--ultron-primary)_65%,transparent),inset_0_0_12px_color-mix(in_srgb,var(--ultron-accent)_32%,transparent)] hover:brightness-125'
            }`}
          >
            <AudioLines className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Center: Multiline input */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = `${Math.min(92, e.target.scrollHeight)}px`;
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              isListening
                ? 'Listening... speak now'
                : ultronState === 'OFFLINE'
                  ? 'Offline — check server connection...'
                  : placeholder
            }
            aria-label="Message ULTRON AI"
            className="flex-1 bg-transparent resize-none outline-none text-sm sm:text-base text-white placeholder:text-white/75 leading-relaxed max-h-[92px] py-1.5 ultron-scroll"
          />

          {/* Right: Attachment, divider, Mic, glowing Send circle */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.txt,.md,.json,.csv"
              className="hidden"
              onChange={(e) => {
                onAddFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Attach file"
              title="Attach image or document"
              className="p-2 rounded-full text-white/85 hover:text-[var(--ultron-accent)] hover:bg-[var(--ultron-primary)]/18 transition-colors cursor-pointer"
            >
              <Paperclip className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <span className="hidden sm:block h-6 w-px bg-[var(--ultron-accent)]/35" aria-hidden="true" />

            <button
              type="button"
              onClick={onToggleMic}
              aria-label={isListening ? 'Mute microphone' : 'Activate microphone'}
              title={isListening ? 'Stop microphone' : 'Start microphone'}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isListening
                  ? 'text-red-400 bg-red-500/18 hover:bg-red-500/28'
                  : 'text-white/85 hover:text-[var(--ultron-accent)] hover:bg-[var(--ultron-primary)]/18'
              }`}
            >
              {isListening ? (
                <MicOff className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>

            {isGenerating ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop generation"
                title="Stop generation"
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full shrink-0 flex items-center justify-center bg-red-500/85 hover:bg-red-500 text-white transition-all cursor-pointer"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSend}
                disabled={!canSend}
                aria-label="Send request"
                title="Send (Enter)"
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full shrink-0 flex items-center justify-center text-white transition-all cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed hover:brightness-115 border-[1.5px] border-[var(--ultron-highlight)]/80"
                style={{
                  background: `linear-gradient(135deg, var(--ultron-primary) 0%, var(--ultron-accent) 100%)`,
                  boxShadow:
                    '0 0 22px color-mix(in srgb, var(--ultron-accent) 68%, transparent), inset 0 1px 0 rgba(255,255,255,0.45)',
                }}
              >
                <Send className="w-5 h-5 -translate-x-[1px] translate-y-[0.5px]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {showQuickActions && (
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 text-xs">
          <span className="text-white/85 font-medium mr-1 hidden sm:inline">
            Quick Actions:
          </span>
          <button
            type="button"
            onClick={() => onQuickAction('browser')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full ultron-quick-btn text-white transition-all cursor-pointer whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5 text-white" />
            <span>Open Browser</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('files')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full ultron-quick-btn text-white transition-all cursor-pointer whitespace-nowrap"
          >
            <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Manage Files</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('system')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full ultron-quick-btn text-white transition-all cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-3.5 h-3.5 text-[var(--ultron-highlight)]" />
            <span>System Info</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('explore')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full ultron-quick-btn text-white transition-all cursor-pointer whitespace-nowrap"
          >
            <Star className="w-3.5 h-3.5 text-amber-400" />
            <span>Explore Features</span>
          </button>
        </div>
      )}
    </div>
  );
}
