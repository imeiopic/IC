import type { RouteLocationNormalizedLoaded } from 'vue-router';
import { type Auth } from 'firebase/auth';

const IME_AUTH_EMAIL = import.meta.env.VITE_IME_AUTH_EMAIL || 'imeiopic@gmail.com';
const IME_AUTH_PASSWORD = import.meta.env.VITE_IME_AUTH_PASSWORD || 'ime-dashboard-2026';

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
  const path = typeof route.path === 'string' ? route.path : '';
  const name = typeof route.name === 'string' ? route.name : '';
  const normalizedName = name.toLowerCase();

  if (path === '/ime' || path === '/ime/login') {
    return false;
  }

  return path.startsWith('/ime/admin') || normalizedName.includes('imeadmin');
}

function isImeRoute(route: Pick<RouteLocationNormalizedLoaded, 'path' | 'name'>): boolean {
  return isProtectedImeRoute(route);
}

async function ensureImeAuthSession(auth: Auth): Promise<boolean> {
  try {
    const currentUser = auth.currentUser;
    if (currentUser?.email && isImeAuthEmail(currentUser.email)) {
      return true;
    }

    if (currentUser) {
      return true;
    }

    return false;
  } catch (error) {
    console.warn('[IME AUTH] Unable to validate IME session:', error);
    return false;
  }
}

export { IME_AUTH_EMAIL, IME_AUTH_PASSWORD, ensureImeAuthSession, getImeAuthEmail, isImeAuthEmail, isImeRoute, isProtectedImeRoute };
