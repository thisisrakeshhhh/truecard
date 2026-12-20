import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const QA_DIR = path.resolve(__dirname, '..');
export const ROOT_DIR = path.resolve(QA_DIR, '..');
export const STATE_PATH = path.join(QA_DIR, 'STATE.json');
export const FINDINGS_PATH = path.join(QA_DIR, 'findings.jsonl');

export function updateState({ phase, phaseStatus, group, groupStatus, details = {} }) {
  const state = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
  const now = new Date().toISOString();
  if (phase) {
    state.phases[phase] = { status: phaseStatus || 'done', updatedAt: now };
  }
  if (group) {
    state.groups[group] = { status: groupStatus || 'PASS', updatedAt: now, ...details };
  }
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));
}

export function logFinding({ id, phase, severity, title, page, expected, actual, evidence = {} }) {
  const existing = fs.existsSync(FINDINGS_PATH)
    ? fs.readFileSync(FINDINGS_PATH, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => {
        try { return JSON.parse(l); } catch { return null; }
      }).filter(Boolean)
    : [];
  const nextId = id || `${phase.toUpperCase()}-${existing.filter((f) => f.phase === phase).length + 1}`;
  const entry = {
    id: nextId,
    phase,
    severity,
    title,
    page,
    expected,
    actual,
    evidence,
    timestamp: new Date().toISOString(),
  };
  fs.appendFileSync(FINDINGS_PATH, JSON.stringify(entry) + '\n');
  return entry;
}
