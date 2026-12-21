import { useMemo, useState } from 'react';
import { Check, Palette, Plus, RotateCcw, Search, Sliders } from 'lucide-react';
import type { ThemeFamily, UltronSettings, UltronTheme } from '../../types/ultron';
import { THEME_FAMILIES } from '../../data/themes';

interface ThemesWorkspaceProps {
  themes: UltronTheme[];
  activeTheme: UltronTheme;
  settings: UltronSettings;
  onSelectTheme: (theme: UltronTheme) => void;
  onUpdateActiveTheme: (patch: Partial<UltronTheme>) => void;
  onCreateCustomTheme: (theme: UltronTheme) => void;
  onUpdateSettings: (patch: Partial<UltronSettings>) => void;
  onResetTheme: () => void;
}

export function ThemesWorkspace({
  themes,
  activeTheme,
  settings,
  onSelectTheme,
  onUpdateActiveTheme,
  onCreateCustomTheme,
  onUpdateSettings,
  onResetTheme,
}: ThemesWorkspaceProps) {
  const [familyFilter, setFamilyFilter] = useState<'all' | ThemeFamily>('all');
  const [modeFilter, setModeFilter] = useState<'all' | 'dark' | 'light'>('all');
  const [query, setQuery] = useState('');
  const [customName, setCustomName] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return themes.filter((t) => {
      if (familyFilter !== 'all' && t.family !== familyFilter) return false;
      if (modeFilter !== 'all' && t.mode !== modeFilter) return false;
      if (q && !t.name.toLowerCase().includes(q) && !t.family.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [themes, familyFilter, modeFilter, query]);

  const handleSaveCustom = () => {
    const name = customName.trim();
    if (!name) return;
    const created: UltronTheme = {
      ...activeTheme,
      id: `custom-${Date.now()}`,
      name,
      custom: true,
    };
    onCreateCustomTheme(created);
    setCustomName('');
    setSavedNotice(`Saved "${name}"`);
    window.setTimeout(() => setSavedNotice(''), 2400);
  };

  return (
    <div className="h-full flex flex-col gap-4 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--ultron-text)]">
            Theme & Appearance Studio
          </h1>
          <p className="text-xs text-[var(--ultron-text-muted)] mt-0.5">
            {themes.length} curated dark & light themes · Active: <span className="text-[var(--ultron-accent)] font-medium">{activeTheme.name}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onResetTheme}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg ultron-glass text-xs text-[var(--ultron-text)] hover:border-[var(--ultron-accent)] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Default</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {(['all', 'dark', 'light'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setModeFilter(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer whitespace-nowrap ${
                modeFilter === m
                  ? 'ultron-active-nav text-white'
                  : 'text-[var(--ultron-text-muted)] hover:text-[var(--ultron-text)] hover:bg-[var(--ultron-primary)]/12'
              }`}
            >
              {m}
            </button>
          ))}
          <select
            value={familyFilter}
            onChange={(e) => setFamilyFilter(e.target.value as 'all' | ThemeFamily)}
            aria-label="Filter by theme family"
            className="ml-1 px-2.5 py-1.5 rounded-lg ultron-glass text-xs text-[var(--ultron-text)] bg-[var(--ultron-bg-secondary)] outline-none cursor-pointer"
          >
            <option value="all">All Families ({THEME_FAMILIES.length})</option>
            {THEME_FAMILIES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-60">
          <Search className="w-4 h-4 text-[var(--ultron-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 108 themes..."
            aria-label="Search themes"
            className="w-full pl-9 pr-3 py-2 rounded-lg ultron-glass text-xs text-[var(--ultron-text)] placeholder:text-[var(--ultron-text-muted)] outline-none focus:border-[var(--ultron-accent)]"
          />
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-4 min-h-0 overflow-hidden">
        {/* Theme Catalog Grid */}
        <div className="xl:col-span-8 overflow-y-auto ultron-scroll pr-1 pb-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map((theme) => {
              const isSelected = theme.id === activeTheme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onSelectTheme(theme)}
                  aria-pressed={isSelected}
                  className={`group text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[var(--ultron-accent)] ring-1 ring-[var(--ultron-accent)]'
                      : 'border-[var(--ultron-border)]/30 hover:border-[var(--ultron-accent)]/70'
                  }`}
                  style={{ backgroundColor: theme.surface }}
                >
                  {/* Visual preview swatch */}
                  <div
                    className="h-14 rounded-lg p-2 flex items-end justify-between relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${theme.bg} 0%, ${theme.bgSecondary} 55%, ${theme.primary}55 100%)`,
                      border: `1px solid ${theme.primary}66`,
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: theme.primary }} />
                      <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: theme.accent }} />
                      <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: theme.secondary }} />
                    </div>
                    {isSelected && (
                      <span
                        className="w-5 h-5 rounded-full flex items-center justify-center text-white"
                        style={{ backgroundColor: theme.primary }}
                      >
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                  <div className="mt-2 min-w-0">
                    <div
                      className="text-xs font-semibold truncate"
                      style={{ color: theme.text }}
                    >
                      {theme.name}
                    </div>
                    <div
                      className="text-[11px] truncate opacity-75"
                      style={{ color: theme.textMuted }}
                    >
                      {theme.family} · {theme.mode}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {filtered.length === 0 && (
            <div className="ultron-glass p-10 text-center text-xs text-[var(--ultron-text-muted)]" style={{ borderRadius: 'var(--ultron-radius)' }}>
              <Palette className="w-8 h-8 mx-auto mb-2 text-[var(--ultron-accent)] opacity-70" />
              No themes match your search.
            </div>
          )}
        </div>

        {/* Customizer Panel */}
        <div className="xl:col-span-4 overflow-y-auto ultron-scroll pb-4">
          <div className="ultron-glass p-4 space-y-4" style={{ borderRadius: 'var(--ultron-radius)' }}>
            <h2 className="font-display text-sm font-semibold text-[var(--ultron-text)] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[var(--ultron-accent)]" />
              <span>Customize Active Theme</span>
            </h2>

            {/* Colors */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              {(
                [
                  ['primary', 'Primary'],
                  ['secondary', 'Secondary'],
                  ['accent', 'Accent'],
                  ['bg', 'Background'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-black/20 border border-[var(--ultron-border)]/20">
                  <span className="text-[var(--ultron-text-muted)]">{label}</span>
                  <input
                    type="color"
                    value={activeTheme[key]}
                    onChange={(e) => onUpdateActiveTheme({ [key]: e.target.value })}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                  />
                </label>
              ))}
            </div>

            {/* Sliders */}
            <div className="space-y-3 text-xs">
              <label className="block">
                <div className="flex justify-between mb-1">
                  <span className="text-[var(--ultron-text-muted)]">Glow Intensity</span>
                  <span className="font-mono-num text-[var(--ultron-text)]">{Math.round(activeTheme.glowIntensity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={activeTheme.glowIntensity}
                  onChange={(e) => onUpdateActiveTheme({ glowIntensity: Number(e.target.value) })}
                  className="w-full accent-[var(--ultron-accent)]"
                />
              </label>

              <label className="block">
                <div className="flex justify-between mb-1">
                  <span className="text-[var(--ultron-text-muted)]">Corner Radius</span>
                  <span className="font-mono-num text-[var(--ultron-text)]">{activeTheme.cornerRadius}px</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={24}
                  step={1}
                  value={activeTheme.cornerRadius}
                  onChange={(e) => onUpdateActiveTheme({ cornerRadius: Number(e.target.value) })}
                  className="w-full accent-[var(--ultron-accent)]"
                />
              </label>

              <label className="block">
                <div className="flex justify-between mb-1">
                  <span className="text-[var(--ultron-text-muted)]">Font Scale</span>
                  <span className="font-mono-num text-[var(--ultron-text)]">{Math.round(activeTheme.fontScale * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.9}
                  max={1.14}
                  step={0.02}
                  value={activeTheme.fontScale}
                  onChange={(e) => onUpdateActiveTheme({ fontScale: Number(e.target.value) })}
                  className="w-full accent-[var(--ultron-accent)]"
                />
              </label>

              <label className="block">
                <div className="flex justify-between mb-1">
                  <span className="text-[var(--ultron-text-muted)]">Animation Speed</span>
                  <span className="font-mono-num text-[var(--ultron-text)]">{activeTheme.animationSpeed.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={1.8}
                  step={0.1}
                  value={activeTheme.animationSpeed}
                  onChange={(e) => onUpdateActiveTheme({ animationSpeed: Number(e.target.value) })}
                  className="w-full accent-[var(--ultron-accent)]"
                />
              </label>
            </div>

            {/* Scene Visual Controls */}
            <div className="pt-2 border-t border-[var(--ultron-border)]/20 space-y-2 text-xs">
              <div className="font-semibold text-[var(--ultron-text)]">Holographic Scene Elements</div>
              {(
                [
                  ['showGuardian', 'Masked Male Guardian'],
                  ['showEagle', 'Cybernetic Eagle'],
                  ['showEarth', 'Holographic Earth'],
                  ['showParticles', 'Neural Particles'],
                  ['reducedEffects', 'Reduced Effects Mode'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between py-1 cursor-pointer">
                  <span className="text-[var(--ultron-text-muted)]">{label}</span>
                  <input
                    type="checkbox"
                    checked={settings[key]}
                    onChange={(e) => onUpdateSettings({ [key]: e.target.checked })}
                    className="accent-[var(--ultron-accent)]"
                  />
                </label>
              ))}
            </div>

            {/* Save as custom preset */}
            <div className="pt-2 border-t border-[var(--ultron-border)]/20 space-y-2">
              <div className="text-xs font-semibold text-[var(--ultron-text)]">Save Custom Preset</div>
              <div className="flex gap-2">
                <input
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Preset name..."
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-black/25 border border-[var(--ultron-border)]/35 text-xs text-[var(--ultron-text)] outline-none focus:border-[var(--ultron-accent)]"
                />
                <button
                  type="button"
                  onClick={handleSaveCustom}
                  disabled={!customName.trim()}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-white disabled:opacity-40 cursor-pointer flex items-center gap-1"
                  style={{ background: 'linear-gradient(135deg, var(--ultron-primary), var(--ultron-accent))' }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </div>
              {savedNotice && <p className="text-[11px] text-emerald-400">{savedNotice}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
