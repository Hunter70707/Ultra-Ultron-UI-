import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildConversationTitle,
  filterAgents,
  filterMemories,
  filterTools,
  formatBytes,
  formatClock,
  getDynamicGreeting,
  hexToRgb,
  requiresApproval,
  safeHexColor,
} from './ultronLogic';
import { ULTRON_THEMES } from '../data/themes';
import { STATE_VISUAL_PROFILES, computeBlinkAmount } from '../scene/animationState';
import { INITIAL_AGENTS, INITIAL_MEMORIES, INITIAL_TOOLS } from '../data/seedData';
import type { UltronState } from '../types/ultron';

test('getDynamicGreeting adapts by time of day and style', () => {
  assert.equal(getDynamicGreeting('Hussan', new Date('2026-12-21T08:30:00'), 'dynamic').prefix, 'Good morning,');
  assert.equal(getDynamicGreeting('Hussan', new Date('2026-12-21T14:00:00'), 'dynamic').prefix, 'Good afternoon,');
  assert.equal(getDynamicGreeting('Hussan', new Date('2026-12-21T19:00:00'), 'dynamic').prefix, 'Good evening,');
  assert.equal(getDynamicGreeting('Hussan', new Date('2026-12-21T03:00:00'), 'hello').prefix, 'Hello,');
  assert.equal(getDynamicGreeting('', new Date('2026-12-21T03:00:00'), 'welcome').name, 'Hussan');
});

test('formatClock handles 12h and 24h formats accurately', () => {
  const c12 = formatClock(new Date('2026-12-21T04:27:00'), '12h');
  assert.equal(c12.time, '04:27');
  assert.equal(c12.period, 'AM');
  const c24 = formatClock(new Date('2026-12-21T16:05:00'), '24h');
  assert.equal(c24.time, '16:05');
  assert.equal(c24.period, '');
});

test('filterMemories prioritizes pinned items and filters by query/category', () => {
  const all = filterMemories(INITIAL_MEMORIES, '', 'all');
  assert.equal(all[0].pinned, true);
  const project = filterMemories(INITIAL_MEMORIES, 'eagle', 'project');
  assert.equal(project.length, 1);
  assert.equal(project[0].id, 'mem-2');
});

test('filterAgents and filterTools match search terms and facets', () => {
  const council = filterAgents(INITIAL_AGENTS, '', 'council');
  assert.ok(council.length >= 2);
  const filesTool = filterTools(INITIAL_TOOLS, 'approval', 'files');
  assert.equal(filesTool.length, 1);
});

test('requiresApproval enforces hybrid autonomy policy strictly', () => {
  assert.equal(
    requiresApproval({ riskLevel: 'critical', requiresApproval: false }, { autonomyLevel: 'assisted-auto', requireApprovalHighRisk: false }),
    true
  );
  assert.equal(
    requiresApproval({ riskLevel: 'high', requiresApproval: true }, { autonomyLevel: 'hybrid', requireApprovalHighRisk: true }),
    true
  );
  assert.equal(
    requiresApproval({ riskLevel: 'low', requiresApproval: false }, { autonomyLevel: 'hybrid', requireApprovalHighRisk: true }),
    false
  );
  assert.equal(
    requiresApproval({ riskLevel: 'low', requiresApproval: false }, { autonomyLevel: 'supervised', requireApprovalHighRisk: false }),
    true
  );
});

test('utility helpers handle formatting and color validation safely', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(buildConversationTitle('  Hello   world  '), 'Hello world');
  assert.equal(safeHexColor('invalid', '#087BFF'), '#087BFF');
  assert.deepEqual(hexToRgb('#087BFF'), { r: 8, g: 123, b: 255 });
});

test('theme studio includes at least 100 unique themes with dark and light variants', () => {
  assert.ok(ULTRON_THEMES.length >= 100);
  const ids = new Set(ULTRON_THEMES.map((t) => t.id));
  assert.equal(ids.size, ULTRON_THEMES.length);
  assert.ok(ULTRON_THEMES.some((t) => t.mode === 'light'));
  assert.ok(ULTRON_THEMES.some((t) => t.mode === 'dark'));
});

test('all 11 ULTRON states have complete visual profiles and smooth blinking', () => {
  const states: UltronState[] = [
    'IDLE',
    'LISTENING',
    'UNDERSTANDING',
    'THINKING',
    'PLANNING',
    'EXECUTING',
    'WAITING_FOR_APPROVAL',
    'SPEAKING',
    'COMPLETED',
    'ERROR',
    'OFFLINE',
  ];
  for (const s of states) {
    assert.ok(STATE_VISUAL_PROFILES[s], `Missing profile for ${s}`);
    assert.ok(STATE_VISUAL_PROFILES[s].statusLabel.length > 0);
  }
  assert.equal(computeBlinkAmount(1.5, 0, 3.0), 0);
  assert.ok(computeBlinkAmount(0.09, 0, 3.0) > 0.8);
});
