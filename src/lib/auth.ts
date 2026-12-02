import type { AdminCredentials } from './types';

export const DEFAULT_ADMIN: AdminCredentials = {
  email: 'admin@harmonyhall.com',
  password: 'admin123',
};

const ADMIN_SESSION_KEY = 'harmony_hall_admin_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface AdminSession {
  loggedIn: boolean;
  email: string;
  timestamp: number;
}

export function loginAdmin(email: string, password: string): boolean {
  const valid =
    email.trim().toLowerCase() === DEFAULT_ADMIN.email.toLowerCase() &&
    password === DEFAULT_ADMIN.password;

  if (!valid) return false;

  if (typeof window !== 'undefined') {
    const session: AdminSession = {
      loggedIn: true,
      email: DEFAULT_ADMIN.email,
      timestamp: Date.now(),
    };
    window.localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
  }
  return true;
}

export function logoutAdmin(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(ADMIN_SESSION_KEY);
  }
}

export function isAdminLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return false;
    const session = JSON.parse(raw) as AdminSession;
    if (!session.loggedIn) return false;
    if (Date.now() - session.timestamp > SESSION_TTL_MS) {
      logoutAdmin();
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function getAdminEmail(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AdminSession;
    return session.email ?? null;
  } catch {
    return null;
  }
}
