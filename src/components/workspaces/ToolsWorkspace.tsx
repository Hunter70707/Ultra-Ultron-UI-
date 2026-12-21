import { useEffect, useState } from 'react';
import {
  Activity,
  PlayCircle,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import type { ToolCategory, ToolExecutionLog, UltronTool } from '../../types/ultron';
import { filterTools } from '../../utils/ultronLogic';

interface ToolsWorkspaceProps {
  tools: UltronTool[];
  logs: ToolExecutionLog[];
  initialCategory?: 'all' | ToolCategory;
  onToggleTool: (id: string) => void;
  onToggleApproval: (id: string) => void;
  onRequestRunTool: (tool: UltronTool) => void;
}

const CATEGORIES: Array<{ id: 'all' | ToolCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'browser', label: 'Browser' },
  { id: 'files', label: 'Files' },
  { id: 'computer', label: 'Computer Control' },
  { id: 'automation', label: 'Automation' },
  { id: 'apis', label: 'APIs' },
  { id: 'external', label: 'External' },
];

export function ToolsWorkspace({
  tools,
  logs,
  initialCategory = 'all',
  onToggleTool,
  onToggleApproval,
  onRequestRunTool,
}: ToolsWorkspaceProps) {
  const [category, setCategory] = useState<'all' | ToolCategory>(initialCategory);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const filtered = filterTools(tools, query, category);
  const connectedCount = tools.filter((t) => t.connected).length;

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--ultron-text)]">
          Tools & Integrations
        </h1>
        <p className="text-xs text-[var(--ultron-text-muted)] mt-0.5">
          {connectedCount} connected service · {tools.length - connectedCount} future bridge adapters ready for desktop integration
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer ${
                category === c.id
                  ? 'ultron-active-nav text-white'
                  : 'text-[var(--ultron-text-muted)] hover:text-[var(--ultron-text)] hover:bg-[var(--ultron-primary)]/12'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[var(--ultron-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools..."
            aria-label="Search tools"
            className="w-full pl-9 pr-3 py-2 rounded-lg ultron-glass text-xs text-[var(--ultron-text)] placeholder:text-[var(--ultron-text-muted)] outline-none focus:border-[var(--ultron-accent)]"
          />
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-4 min-h-0 overflow-hidden">
        <div className="xl:col-span-8 overflow-y-auto ultron-scroll pr-1 pb-4 grid grid-cols-1 md:grid-cols-2 gap-3 content-start">
          {filtered.length === 0 ? (
            <div className="md:col-span-2 ultron-glass p-10 text-center" style={{ borderRadius: 'var(--ultron-radius)' }}>
              <Wrench className="w-8 h-8 text-[var(--ultron-accent)] mx-auto mb-2 opacity-70" />
              <p className="text-sm text-[var(--ultron-text)]">No tools match this filter.</p>
            </div>
          ) : (
            filtered.map((tool) => (
              <div
                key={tool.id}
                className="ultron-glass p-4 flex flex-col justify-between gap-3"
                style={{ borderRadius: 'var(--ultron-radius)' }}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-sm font-semibold text-[var(--ultron-text)]">
                        {tool.name}
                      </h2>
                      <p className="text-[11px] text-[var(--ultron-text-muted)] mt-0.5 capitalize">
                        {tool.category} · {tool.connected ? 'Connected' : 'Bridge not attached'} · Risk: {tool.riskLevel}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={tool.enabled}
                      onChange={() => onToggleTool(tool.id)}
                      aria-label={`Enable ${tool.name}`}
                      className="accent-[var(--ultron-accent)] mt-1 cursor-pointer"
                    />
                  </div>
                  <p className="text-xs text-[var(--ultron-text-muted)] leading-relaxed">
                    {tool.description}
                  </p>
                  <p className="text-[11px] text-[var(--ultron-highlight)]/90">
                    {tool.capabilities.join(' · ')}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--ultron-border)]/20">
                  <label className="flex items-center gap-1.5 text-[11px] text-[var(--ultron-text-muted)] cursor-pointer">
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--ultron-accent)]" />
                    <input
                      type="checkbox"
                      checked={tool.requiresApproval}
                      onChange={() => onToggleApproval(tool.id)}
                      className="accent-[var(--ultron-accent)]"
                    />
                    <span>Ask approval</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onRequestRunTool(tool)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--ultron-text)] border border-[var(--ultron-border)]/40 hover:border-[var(--ultron-accent)] hover:bg-[var(--ultron-primary)]/15 cursor-pointer"
                  >
                    <PlayCircle className="w-3.5 h-3.5 text-[var(--ultron-accent)]" />
                    <span>Test Run</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Execution History */}
        <div className="xl:col-span-4 overflow-y-auto ultron-scroll pb-4">
          <div className="ultron-glass p-4 space-y-3" style={{ borderRadius: 'var(--ultron-radius)' }}>
            <h2 className="font-display text-sm font-semibold text-[var(--ultron-text)] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[var(--ultron-accent)]" />
              <span>Execution History</span>
            </h2>
            {logs.length === 0 ? (
              <p className="text-xs text-[var(--ultron-text-muted)] py-4">
                Run a tool check or approve a pending action to see execution logs here.
              </p>
            ) : (
              <div className="space-y-2">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="text-xs pb-2 border-b border-[var(--ultron-border)]/15 last:border-0"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[var(--ultron-text)] truncate">
                        {log.toolName}
                      </span>
                      <span
                        className={`capitalize text-[11px] shrink-0 ${
                          log.status === 'completed' || log.status === 'approved'
                            ? 'text-emerald-400'
                            : log.status === 'rejected'
                              ? 'text-amber-400'
                              : 'text-red-400'
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>
                    <p className="text-[var(--ultron-text-muted)] mt-0.5">{log.action}</p>
                    <p className="text-[11px] text-[var(--ultron-text-muted)] font-mono-num">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · Risk: {log.riskLevel}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
