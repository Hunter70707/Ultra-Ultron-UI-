import { useState } from 'react';
import {
  Database,
  Download,
  History,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { MemoryCategory, MemoryEntry, MemoryHistoryItem } from '../../types/ultron';
import { filterMemories } from '../../utils/ultronLogic';

interface MemoryWorkspaceProps {
  entries: MemoryEntry[];
  history: MemoryHistoryItem[];
  autoSave: boolean;
  onToggleAutoSave: (val: boolean) => void;
  onAddMemory: (entry: Omit<MemoryEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateMemory: (id: string, patch: Partial<MemoryEntry>) => void;
  onDeleteMemory: (id: string) => void;
  onRequestClearAll: () => void;
  onExportMemories: () => void;
}

const CATEGORIES: Array<{ id: 'all' | MemoryCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'personal', label: 'Personal' },
  { id: 'conversation', label: 'Conversation' },
  { id: 'long-term', label: 'Long-Term' },
  { id: 'project', label: 'Project' },
  { id: 'knowledge', label: 'Knowledge' },
];

export function MemoryWorkspace({
  entries,
  history,
  autoSave,
  onToggleAutoSave,
  onAddMemory,
  onUpdateMemory,
  onDeleteMemory,
  onRequestClearAll,
  onExportMemories,
}: MemoryWorkspaceProps) {
  const [category, setCategory] = useState<'all' | MemoryCategory>('all');
  const [query, setQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [entryCat, setEntryCat] = useState<MemoryCategory>('personal');
  const [tags, setTags] = useState('');
  const [accessLevel, setAccessLevel] = useState<MemoryEntry['accessLevel']>('full');
  const [formError, setFormError] = useState('');

  const filtered = filterMemories(entries, query, category);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setEntryCat('personal');
    setTags('');
    setAccessLevel('full');
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (entry: MemoryEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setEntryCat(entry.category);
    setTags(entry.tags.join(', '));
    setAccessLevel(entry.accessLevel);
    setFormError('');
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setFormError('Title and memory content are required.');
      return;
    }
    const parsedTags = tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (editingId) {
      onUpdateMemory(editingId, {
        title: title.trim(),
        content: content.trim(),
        category: entryCat,
        tags: parsedTags,
        accessLevel,
      });
    } else {
      onAddMemory({
        title: title.trim(),
        content: content.trim(),
        category: entryCat,
        tags: parsedTags,
        pinned: false,
        accessLevel,
        source: 'Manual Entry',
      });
    }
    setShowModal(false);
  };

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--ultron-text)]">
            Memory Vault
          </h1>
          <p className="text-xs text-[var(--ultron-text-muted)] mt-0.5">
            {entries.length} stored locally in browser · Auto-save {autoSave ? 'enabled' : 'paused'} · Sync ready for future backend
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportMemories}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg ultron-glass text-xs text-[var(--ultron-text)] hover:border-[var(--ultron-accent)] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={onRequestClearAll}
            disabled={entries.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg ultron-glass text-xs text-red-300 hover:border-red-500/60 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Vault</span>
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-white cursor-pointer"
            style={{ background: 'linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))' }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Memory</span>
          </button>
        </div>
      </div>

      {/* Filters */}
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

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="hidden md:flex items-center gap-2 text-xs text-[var(--ultron-text-muted)] cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={autoSave}
              onChange={(e) => onToggleAutoSave(e.target.checked)}
              className="accent-[var(--ultron-accent)]"
            />
            <span>Allow memory recall</span>
          </label>
          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-[var(--ultron-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search memory..."
              aria-label="Search memory"
              className="w-full pl-9 pr-3 py-2 rounded-lg ultron-glass text-xs text-[var(--ultron-text)] placeholder:text-[var(--ultron-text-muted)] outline-none focus:border-[var(--ultron-accent)]"
            />
          </div>
        </div>
      </div>

      {/* Grid + History */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-4 min-h-0 overflow-hidden">
        <div className="xl:col-span-8 overflow-y-auto ultron-scroll pr-1 pb-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="ultron-glass p-10 text-center" style={{ borderRadius: 'var(--ultron-radius)' }}>
              <Database className="w-8 h-8 text-[var(--ultron-accent)] mx-auto mb-2 opacity-70" />
              <p className="text-sm text-[var(--ultron-text)]">No memory entries found.</p>
              <p className="text-xs text-[var(--ultron-text-muted)] mt-1">
                Add personal preferences, project facts, or notes ULTRON should recall.
              </p>
            </div>
          ) : (
            filtered.map((entry) => (
              <div
                key={entry.id}
                className="ultron-glass p-4 space-y-2"
                style={{ borderRadius: 'var(--ultron-radius)' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-sm font-semibold text-[var(--ultron-text)] flex items-center gap-2">
                      {entry.pinned && <Pin className="w-3.5 h-3.5 text-[var(--ultron-accent)]" />}
                      <span className="truncate">{entry.title}</span>
                    </h2>
                    <div className="text-[11px] text-[var(--ultron-text-muted)] mt-0.5">
                      <span className="capitalize">{entry.category}</span>
                      <span> · </span>
                      <span>Access: {entry.accessLevel}</span>
                      <span> · </span>
                      <span>{entry.source}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateMemory(entry.id, { pinned: !entry.pinned })}
                      aria-label={entry.pinned ? `Unpin ${entry.title}` : `Pin ${entry.title}`}
                      className={`p-1.5 rounded-lg hover:bg-white/10 cursor-pointer ${
                        entry.pinned ? 'text-[var(--ultron-accent)]' : 'text-[var(--ultron-text-muted)]'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(entry)}
                      className="px-2 py-1 rounded-lg text-xs text-[var(--ultron-highlight)] hover:bg-white/10 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMemory(entry.id)}
                      aria-label={`Delete memory ${entry.title}`}
                      className="p-1.5 rounded-lg text-[var(--ultron-text-muted)] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[var(--ultron-text)]/90 leading-relaxed">
                  {entry.content}
                </p>
                {entry.tags.length > 0 && (
                  <p className="text-[11px] text-[var(--ultron-accent)]">
                    {entry.tags.map((t) => `#${t}`).join('  ')}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Memory History */}
        <div className="xl:col-span-4 overflow-y-auto ultron-scroll pb-4">
          <div className="ultron-glass p-4 space-y-3" style={{ borderRadius: 'var(--ultron-radius)' }}>
            <h2 className="font-display text-sm font-semibold text-[var(--ultron-text)] flex items-center gap-2">
              <History className="w-4 h-4 text-[var(--ultron-accent)]" />
              <span>Memory History</span>
            </h2>
            <div className="space-y-2">
              {history.slice(0, 12).map((h) => (
                <div
                  key={h.id}
                  className="text-xs pb-2 border-b border-[var(--ultron-border)]/15 last:border-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="capitalize font-medium text-[var(--ultron-highlight)]">
                      {h.action}
                    </span>
                    <span className="text-[11px] text-[var(--ultron-text-muted)] font-mono-num">
                      {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[var(--ultron-text-muted)] mt-0.5 truncate">{h.entryTitle}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Edit memory' : 'Add memory'}
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg ultron-glass-strong p-6 space-y-4"
            style={{ borderRadius: 'var(--ultron-radius)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[var(--ultron-text)]">
                {editingId ? 'Edit Memory Entry' : 'Add Memory Entry'}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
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

            <label className="block text-xs">
              <span className="text-[var(--ultron-text-muted)]">Title *</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Preferred Workspace Layout"
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black/30 border border-[var(--ultron-border)]/40 text-sm text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs">
                <span className="text-[var(--ultron-text-muted)]">Category</span>
                <select
                  value={entryCat}
                  onChange={(e) => setEntryCat(e.target.value as MemoryCategory)}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/40 text-sm text-[var(--ultron-text)] outline-none"
                >
                  <option value="personal">Personal</option>
                  <option value="conversation">Conversation</option>
                  <option value="long-term">Long-Term</option>
                  <option value="project">Project</option>
                  <option value="knowledge">Knowledge</option>
                </select>
              </label>
              <label className="block text-xs">
                <span className="text-[var(--ultron-text-muted)]">Access Level</span>
                <select
                  value={accessLevel}
                  onChange={(e) => setAccessLevel(e.target.value as MemoryEntry['accessLevel'])}
                  className="mt-1 w-full px-3 py-2 rounded-lg bg-[#071326] border border-[var(--ultron-border)]/40 text-sm text-[var(--ultron-text)] outline-none"
                >
                  <option value="full">Full Access</option>
                  <option value="read-only">Read Only</option>
                  <option value="restricted">Restricted</option>
                </select>
              </label>
            </div>

            <label className="block text-xs">
              <span className="text-[var(--ultron-text-muted)]">Content *</span>
              <textarea
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the fact, preference, or context ULTRON should retain..."
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black/30 border border-[var(--ultron-border)]/40 text-sm text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
              />
            </label>

            <label className="block text-xs">
              <span className="text-[var(--ultron-text-muted)]">Tags (comma separated)</span>
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="workflow, desktop, theme"
                className="mt-1 w-full px-3 py-2 rounded-lg bg-black/30 border border-[var(--ultron-border)]/40 text-sm text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-[var(--ultron-border)]/40 text-[var(--ultron-text)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-medium text-white cursor-pointer"
                style={{ background: 'linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))' }}
              >
                Save Memory
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
