import { describe, expect, it } from 'vitest';
import { IME_AUTH_EMAIL, getImeAuthEmail, isImeAuthEmail, isProtectedImeRoute } from './imeAuth';

describe('IME auth helpers', () => {
  it('recognizes the IME account email', () => {
    expect(isImeAuthEmail('imeiopic@gmail.com')).toBe(true);
    expect(isImeAuthEmail('IMEIOPIC@GMAIL.COM')).toBe(true);
    expect(isImeAuthEmail('someone@example.com')).toBe(false);
  });

  it('returns the configured IME email when present', () => {
    expect(getImeAuthEmail()).toBe(IME_AUTH_EMAIL);
  });

  it('protects the sovereign cockpit while leaving the IME login route public', () => {
    expect(isProtectedImeRoute({ path: '/ime', name: 'Ime' })).toBe(true);
    expect(isProtectedImeRoute({ path: '/ime/admin', name: 'ImeAdmin' })).toBe(true);
    expect(isProtectedImeRoute({ path: '/ime/login', name: 'ImeLogin' })).toBe(false);
  });
});
