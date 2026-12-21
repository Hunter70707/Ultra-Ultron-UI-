import { useState } from 'react';
import {
  Bot,
  CheckCircle2,
  GitBranch,
  Layers,
  Pause,
  Play,
  Plus,
  Search,
  Shield,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { AgentTeam, UltronAgent } from '../../types/ultron';
import { filterAgents } from '../../utils/ultronLogic';

interface AgentsWorkspaceProps {
  agents: UltronAgent[];
  teams: AgentTeam[];
  concurrencyCap: number;
  onCreateAgent: (agent: Omit<UltronAgent, 'id' | 'taskHistory' | 'demo'>) => void;
  onToggleStatus: (id: string) => void;
  onUpdateAgent: (id: string, patch: Partial<UltronAgent>) => void;
  onRequestDeleteAgent: (agent: UltronAgent) => void;
  onBumpVersion: (id: string) => void;
  onCloneTemplate: (agent: UltronAgent) => void;
}

type AgentTab = 'all' | 'built-in' | 'custom' | 'council' | 'teams' | 'template';

export function AgentsWorkspace({
  agents,
  teams,
  concurrencyCap,
  onCreateAgent,
  onToggleStatus,
  onUpdateAgent,
  onRequestDeleteAgent,
  onBumpVersion,
  onCloneTemplate,
}: AgentsWorkspaceProps) {
  const [tab, setTab] = useState<AgentTab>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(agents[0]?.id ?? null);
  const [showCreate, setShowCreate] = useState(false);

  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newModel, setNewModel] = useState('gemini-helium');
  const [newCaps, setNewCaps] = useState('Analysis, Planning');
  const [newPrompt, setNewPrompt] = useState('');
  const [newCouncil, setNewCouncil] = useState(false);
  const [formError, setFormError] = useState('');

  const visible =
    tab === 'teams'
      ? []
      : filterAgents(agents, query, tab === 'built-in' || tab === 'custom' || tab === 'template' || tab === 'council' ? tab : 'all');

  const selected = agents.find((a) => a.id === selectedId) ?? visible[0] ?? null;
  const activeCount = agents.filter((a) => a.status === 'active').length;
  const customCount = agents.filter((a) => a.type === 'custom').length;
  const councilCount = agents.filter((a) => a.isCouncilMember).length;

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newRole.trim()) {
      setFormError('Agent name and role are required.');
      return;
    }
    onCreateAgent({
      name: newName.trim(),
      role: newRole.trim(),
      description: newDesc.trim() || `${newRole.trim()} configured in ULTRON AI.`,
      version: '1.0.0',
      type: 'custom',
      status: 'active',
      capabilities: newCaps
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      permissions: {
        files: false,
        browser: false,
        memory: true,
        externalApi: false,
        systemControl: false,
      },
      model: newModel,
      isCouncilMember: newCouncil,
      concurrencyLimit: 2,
      temperatureLabel: 'Balanced',
      systemPrompt: newPrompt.trim() || `Act as ${newRole.trim()} for the user.`,
    });
    setNewName('');
    setNewRole('');
    setNewDesc('');
    setNewPrompt('');
    setNewCouncil(false);
    setFormError('');
    setShowCreate(false);
  };

  const tabs: Array<{ id: AgentTab; label: string }> = [
    { id: 'all', label: 'All Agents' },
    { id: 'built-in', label: 'Built-In' },
    { id: 'custom', label: 'Custom' },
    { id: 'council', label: 'Council' },
    { id: 'teams', label: 'Teams' },
    { id: 'template', label: 'Templates' },
  ];

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--ultron-text)]">
            Agents
          </h1>
          <p className="text-xs text-[var(--ultron-text-muted)] mt-0.5">
            {agents.length} logical agents · {activeCount} active · {customCount} custom · {councilCount} council · Cap {concurrencyCap} concurrent
            <span className="ml-2 opacity-75">(Demo profiles)</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white cursor-pointer whitespace-nowrap"
          style={{ background: 'linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))' }}
        >
          <Plus className="w-4 h-4" />
          <span>Create Agent</span>
        </button>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                tab === t.id
                  ? 'ultron-active-nav text-white'
                  : 'text-[var(--ultron-text-muted)] hover:text-[var(--ultron-text)] hover:bg-[var(--ultron-primary)]/12'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab !== 'teams' && (
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[var(--ultron-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search agents..."
              aria-label="Search agents"
              className="w-full pl-9 pr-3 py-2 rounded-lg ultron-glass text-xs text-[var(--ultron-text)] placeholder:text-[var(--ultron-text-muted)] outline-none focus:border-[var(--ultron-accent)]"
            />
          </div>
        )}
      </div>

      {/* Main Content */}
      {tab === 'teams' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto ultron-scroll pr-1 pb-4">
          {teams.map((team) => {
            const members = agents.filter((a) => team.memberIds.includes(a.id));
            return (
              <div
                key={team.id}
                className="ultron-glass p-5 space-y-3"
                style={{ borderRadius: 'var(--ultron-radius)' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[var(--ultron-text)] flex items-center gap-2">
                      <Users className="w-4 h-4 text-[var(--ultron-accent)]" />
                      <span>{team.name}</span>
                    </h2>
                    <p className="text-xs text-[var(--ultron-text-muted)] mt-1">{team.objective}</p>
                  </div>
                  <span className="text-xs text-[var(--ultron-text-muted)] font-mono-num shrink-0">
                    {members.length} members
                  </span>
                </div>
                <div className="space-y-1.5 pt-2 border-t border-[var(--ultron-border)]/20">
                  {members.map((m) => (
                    <div key={m.id} className="flex items-center justify-between text-xs py-1">
                      <span className="text-[var(--ultron-text)] font-medium">{m.name}</span>
                      <span className="text-[var(--ultron-text-muted)]">
                        {m.id === team.coordinatorId ? 'Coordinator' : m.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-4 min-h-0 overflow-hidden">
          {/* List */}
          <div className="xl:col-span-7 overflow-y-auto ultron-scroll pr-1 pb-4 space-y-2.5">
            {visible.length === 0 ? (
              <div className="ultron-glass p-10 text-center" style={{ borderRadius: 'var(--ultron-radius)' }}>
                <Bot className="w-8 h-8 text-[var(--ultron-accent)] mx-auto mb-2 opacity-70" />
                <p className="text-sm text-[var(--ultron-text)]">No agents match your filter.</p>
                <p className="text-xs text-[var(--ultron-text-muted)] mt-1">
                  Try clearing search or create a new custom specialist agent.
                </p>
              </div>
            ) : (
              visible.map((agent) => {
                const isSelected = selected?.id === agent.id;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => setSelectedId(agent.id)}
                    className={`w-full text-left p-4 transition-all cursor-pointer border ${
                      isSelected
                        ? 'ultron-active-nav'
                        : 'ultron-glass hover:border-[var(--ultron-accent)]/60'
                    }`}
                    style={{ borderRadius: 'var(--ultron-radius)' }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="font-display text-sm font-semibold text-[var(--ultron-text)] truncate">
                            {agent.name}
                          </h2>
                          <span className="text-[11px] font-mono-num text-[var(--ultron-text-muted)]">
                            v{agent.version}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--ultron-accent)] mt-0.5">{agent.role}</p>
                        <p className="text-xs text-[var(--ultron-text-muted)] mt-1.5 line-clamp-2 leading-relaxed">
                          {agent.description}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-[11px] text-[var(--ultron-text-muted)]">
                          <span>{agent.type}</span>
                          <span>·</span>
                          <span>{agent.model}</span>
                          {agent.isCouncilMember && (
                            <>
                              <span>·</span>
                              <span className="text-[var(--ultron-highlight)]">Council</span>
                            </>
                          )}
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-medium shrink-0 ${
                          agent.status === 'active'
                            ? 'text-emerald-400'
                            : agent.status === 'paused'
                              ? 'text-amber-400'
                              : 'text-[var(--ultron-text-muted)]'
                        }`}
                      >
                        {agent.status}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Detail Inspector */}
          <div className="xl:col-span-5 overflow-y-auto ultron-scroll pb-4">
            {selected ? (
              <div className="ultron-glass p-5 space-y-5" style={{ borderRadius: 'var(--ultron-radius)' }}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[var(--ultron-text)]">
                      {selected.name}
                    </h2>
                    <p className="text-xs text-[var(--ultron-accent)] mt-0.5">{selected.role}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {selected.type === 'template' ? (
                      <button
                        type="button"
                        onClick={() => onCloneTemplate(selected)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-white cursor-pointer"
                        style={{ background: 'linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))' }}
                      >
                        Use Template
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleStatus(selected.id)}
                        aria-label={selected.status === 'active' ? `Pause ${selected.name}` : `Activate ${selected.name}`}
                        className="p-2 rounded-lg ultron-glass text-[var(--ultron-text)] hover:border-[var(--ultron-accent)] cursor-pointer"
                      >
                        {selected.status === 'active' ? (
                          <Pause className="w-4 h-4 text-amber-400" />
                        ) : (
                          <Play className="w-4 h-4 text-emerald-400" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onBumpVersion(selected.id)}
                      title="Bump version"
                      aria-label={`Bump version of ${selected.name}`}
                      className="p-2 rounded-lg ultron-glass text-[var(--ultron-text-muted)] hover:text-[var(--ultron-accent)] cursor-pointer"
                    >
                      <GitBranch className="w-4 h-4" />
                    </button>
                    {selected.type !== 'built-in' && (
                      <button
                        type="button"
                        onClick={() => onRequestDeleteAgent(selected)}
                        title="Delete agent"
                        aria-label={`Delete ${selected.name}`}
                        className="p-2 rounded-lg ultron-glass text-[var(--ultron-text-muted)] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[var(--ultron-text)] mb-2 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[var(--ultron-accent)]" />
                    <span>Capabilities</span>
                  </h3>
                  <div className="text-xs text-[var(--ultron-text-muted)] leading-relaxed">
                    {selected.capabilities.join(' · ') || 'None configured'}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[var(--ultron-text)] mb-2 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[var(--ultron-accent)]" />
                    <span>Permissions</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {(Object.keys(selected.permissions) as Array<keyof UltronAgent['permissions']>).map((key) => (
                      <label
                        key={key}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-black/20 border border-[var(--ultron-border)]/20 cursor-pointer"
                      >
                        <span className="capitalize text-[var(--ultron-text)]">
                          {key.replace(/([A-Z])/g, ' $1')}
                        </span>
                        <input
                          type="checkbox"
                          checked={selected.permissions[key]}
                          onChange={(e) =>
                            onUpdateAgent(selected.id, {
                              permissions: {
                                ...selected.permissions,
                                [key]: e.target.checked,
                              },
                            })
                          }
                          className="accent-[var(--ultron-accent)]"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="text-xs font-semibold text-[var(--ultron-text)]">
                      Council Membership
                    </h3>
                    <label className="flex items-center gap-2 text-xs text-[var(--ultron-text-muted)] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selected.isCouncilMember}
                        onChange={(e) =>
                          onUpdateAgent(selected.id, { isCouncilMember: e.target.checked })
                        }
                        className="accent-[var(--ultron-accent)]"
                      />
                      <span>Include in council</span>
                    </label>
                  </div>
                  <p className="text-xs text-[var(--ultron-text-muted)] bg-black/20 p-2.5 rounded-lg leading-relaxed">
                    {selected.systemPrompt}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[var(--ultron-text)] mb-2">
                    Recent Task History
                  </h3>
                  {selected.taskHistory.length === 0 ? (
                    <p className="text-xs text-[var(--ultron-text-muted)]">
                      No task executions logged yet.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {selected.taskHistory.map((log) => (
                        <div key={log.id} className="flex items-start gap-2 text-xs py-1.5 border-b border-[var(--ultron-border)]/15 last:border-0">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                              log.outcome === 'completed' ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[var(--ultron-text)]">{log.summary}</p>
                            <p className="text-[11px] text-[var(--ultron-text-muted)] font-mono-num">
                              {new Date(log.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="ultron-glass p-8 text-center text-xs text-[var(--ultron-text-muted)]" style={{ borderRadius: 'var(--ultron-radius)' }}>
                Select an agent to inspect its configuration and permissions.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Agent Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-label="Create custom agent"
        >
          <form
            onSubmit={handleSubmitCreate}
            className="w-full max-w-lg ultron-glass-strong p-6 space-y-4"
            style={{ borderRadius: 'var(--ultron-radius)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[var(--ultron-text)]">
                Create Custom Agent
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                aria-label="Close modal"
                className="p-1 text-[var(--ultron-text-muted)] hover:text-[var(--ultron-text)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <p className="text-xs text-red-300 bg-red-500/15 border border-red-500/40 px-3 py-2 rounded-lg">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="text-[var(--ultron-text-muted)]">Agent Name *</span>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Cipher Analyst"
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-black/30 border border-[var(--ultron-border)]/40 text-sm text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
                />
              </label>
              <label className="block text-xs">
                <span className="text-[var(--ultron-text-muted)]">Role *</span>
                <input
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="e.g. Data Strategist"
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-black/30 border border-[var(--ultron-border)]/40 text-sm text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
                />
              </label>
            </div>

            <label className="block text-xs">
              <span className="text-[var(--ultron-text-muted)]">Description</span>
              <input
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="What should this agent specialize in?"
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black/30 border border-[var(--ultron-border)]/40 text-sm text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="text-[var(--ultron-text-muted)]">Model</span>
                <select
                  value={newModel}
                  onChange={(e) => setNewModel(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/40 text-sm text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
                >
                  <option value="gemini-helium">gemini-helium</option>
                  <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite</option>
                  <option value="gemini-4-neon">gemini-4-neon</option>
                </select>
              </label>
              <label className="block text-xs">
                <span className="text-[var(--ultron-text-muted)]">Capabilities (comma separated)</span>
                <input
                  value={newCaps}
                  onChange={(e) => setNewCaps(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-black/30 border border-[var(--ultron-border)]/40 text-sm text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
                />
              </label>
            </div>

            <label className="block text-xs">
              <span className="text-[var(--ultron-text-muted)]">System Instructions</span>
              <textarea
                rows={3}
                value={newPrompt}
                onChange={(e) => setNewPrompt(e.target.value)}
                placeholder="Guide tone, constraints, and decision rules..."
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black/30 border border-[var(--ultron-border)]/40 text-sm text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
              />
            </label>

            <label className="flex items-center gap-2 text-xs text-[var(--ultron-text)] cursor-pointer">
              <input
                type="checkbox"
                checked={newCouncil}
                onChange={(e) => setNewCouncil(e.target.checked)}
                className="accent-[var(--ultron-accent)]"
              />
              <span>Add to Agent Council</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-[var(--ultron-border)]/40 text-[var(--ultron-text)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-medium text-white cursor-pointer"
                style={{ background: 'linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))' }}
              >
                Save Agent
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
