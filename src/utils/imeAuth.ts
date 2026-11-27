import type { RouteLocationNormalizedLoaded } from 'vue-router';
import { type Auth } from 'firebase/auth';

const IME_AUTH_EMAIL = (import.meta.env.VITE_IME_AUTH_EMAIL || 'imeiopic@gmail.com').trim().toLowerCase();
const IME_AUTH_PASSWORD = (import.meta.env.VITE_IME_AUTH_PASSWORD || 'ime-dashboard-2026').trim();

function isImeAuthEmail(email: string | null | undefined): boolean {
  if (!email) {
    return false;
  }

  return email.trim().toLowerCase() === IME_AUTH_EMAIL;
}

function getImeAuthEmail(): string {
  return IME_AUTH_EMAIL;
}

function isProtectedImeRoute(route: Pick<RouteLocationNormalizedLoaded, 'path' | 'name'>): boolean {
  if (!route || !route.path) {
    return false;
  }

  const path = route.path.toLowerCase();
  if (path === '/ime/login' || path === '/ime/login/') {
    return false;
  }

  return path.startsWith('/ime') || route.name?.toString().toLowerCase().includes('ime') || false;
}

function isImeRoute(route: Pick<RouteLocationNormalizedLoaded, 'path' | 'name'>): boolean {
  return route.path.startsWith('/ime') || route.name?.toString().toLowerCase().includes('ime') || false;
}

async function ensureImeAuthSession(auth: Auth): Promise<boolean> {
  try {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      return false;
    }

    return isImeAuthEmail(currentUser.email);
  } catch (error) {
    console.warn('[IME AUTH] Unable to validate IME session:', error);
    return false;
  }
}

export { IME_AUTH_EMAIL, IME_AUTH_PASSWORD, ensureImeAuthSession, getImeAuthEmail, isImeAuthEmail, isImeRoute, isProtectedImeRoute };
