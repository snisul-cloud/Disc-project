import type { SessionState } from '../types';

const SESSION_KEY = 'disc-session-v1';
const ADMIN_KEY = 'disc-admin-v1';

export function loadSession(): SessionState | null {
  const raw = sessionStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as SessionState) : null;
}

export function saveSession(session: SessionState) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function saveAdminAuth(groupId: string, groupCode: string) {
  sessionStorage.setItem(ADMIN_KEY, JSON.stringify({ groupId, groupCode }));
}

export function loadAdminAuth(): { groupId: string; groupCode: string } | null {
  const raw = sessionStorage.getItem(ADMIN_KEY);
  return raw ? (JSON.parse(raw) as { groupId: string; groupCode: string }) : null;
}

export function clearAdminAuth() {
  sessionStorage.removeItem(ADMIN_KEY);
}
