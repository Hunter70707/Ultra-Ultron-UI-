import type { MemoryEntry, UltronAgent, UltronSettings, UltronTool } from '../types/ultron';

export function getDynamicGreeting(
  userName: string,
  date: Date,
  style: UltronSettings['greetingStyle'] = 'dynamic'
): { prefix: string; name: string; subtitle: string } {
  const safeName = userName.trim() || 'Hussan';
  if (style === 'hello') {
    return { prefix: 'Hello,', name: safeName, subtitle: 'How can I help you today?' };
  }
  if (style === 'welcome') {
    return { prefix: 'Welcome back,', name: safeName, subtitle: 'How can I help you today?' };
  }
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return { prefix: 'Good morning,', name: safeName, subtitle: 'How can I help you today?' };
  }
  if (hour >= 12 && hour < 17) {
    return { prefix: 'Good afternoon,', name: safeName, subtitle: 'How can I help you today?' };
  }
  if (hour >= 17 && hour < 22) {
    return { prefix: 'Good evening,', name: safeName, subtitle: 'How can I help you today?' };
  }
  return { prefix: 'Hello,', name: safeName, subtitle: 'How can I help you today?' };
}

export function formatClock(
  date: Date,
  timeFormat: '12h' | '24h' = '12h'
): { time: string; period: string; dateLabel: string } {
  const hours24 = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
  const monthName = date.toLocaleDateString('en-US', { month: 'short' });
  const dayNum = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();

  if (timeFormat === '24h') {
    return {
      time: `${String(hours24).padStart(2, '0')}:${minutes}`,
      period: '',
      dateLabel: `${dayName}, ${monthName} ${dayNum}, ${year}`,
    };
  }
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return {
    time: `${String(hours12).padStart(2, '0')}:${minutes}`,
    period,
    dateLabel: `${dayName}, ${monthName} ${dayNum}, ${year}`,
  };
}

export function filterMemories(
  entries: MemoryEntry[],
  query: string,
  category: string
): MemoryEntry[] {
  const q = query.trim().toLowerCase();
  return entries
    .filter((entry) => {
      const catMatch = category === 'all' || entry.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q) ||
        entry.tags.some((t) => t.toLowerCase().includes(q)) ||
        entry.source.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
}

export function filterAgents(
  agents: UltronAgent[],
  query: string,
  filterType: 'all' | 'built-in' | 'custom' | 'template' | 'council'
): UltronAgent[] {
  const q = query.trim().toLowerCase();
  return agents.filter((agent) => {
    const typeMatch =
      filterType === 'all'
        ? true
        : filterType === 'council'
          ? agent.isCouncilMember
          : agent.type === filterType;
    if (!typeMatch) return false;
    if (!q) return true;
    return (
      agent.name.toLowerCase().includes(q) ||
      agent.role.toLowerCase().includes(q) ||
      agent.description.toLowerCase().includes(q) ||
      agent.capabilities.some((c) => c.toLowerCase().includes(q))
    );
  });
}

export function filterTools(
  tools: UltronTool[],
  query: string,
  category: string
): UltronTool[] {
  const q = query.trim().toLowerCase();
  return tools.filter((tool) => {
    const catMatch = category === 'all' || tool.category === category;
    if (!catMatch) return false;
    if (!q) return true;
    return (
      tool.name.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.capabilities.some((c) => c.toLowerCase().includes(q))
    );
  });
}

export function requiresApproval(
  tool: Pick<UltronTool, 'riskLevel' | 'requiresApproval'>,
  settings: Pick<UltronSettings, 'autonomyLevel' | 'requireApprovalHighRisk'>
): boolean {
  if (settings.autonomyLevel === 'supervised') return true;
  if (tool.riskLevel === 'critical') return true;
  if (tool.riskLevel === 'high' && settings.requireApprovalHighRisk) return true;
  if (tool.requiresApproval && settings.autonomyLevel === 'hybrid') return true;
  return false;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function buildConversationTitle(text: string): string {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'New Conversation';
  return cleaned.length > 42 ? `${cleaned.slice(0, 42).trim()}...` : cleaned;
}

export function safeHexColor(value: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim()) ? value.trim() : fallback;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const valid = safeHexColor(hex, '#087BFF').slice(1);
  return {
    r: parseInt(valid.slice(0, 2), 16),
    g: parseInt(valid.slice(2, 4), 16),
    b: parseInt(valid.slice(4, 6), 16),
  };
}
