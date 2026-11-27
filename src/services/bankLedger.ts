import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '@/firebase';

export type BankStatus = 'ACTIVE' | 'PENDING' | 'HOLD';

export type BankAccount = {
  id: string;
  name: string;
  accountId: string;
  region: string;
  routing: 'ACH' | 'WIRE' | 'SEPA' | 'SWIFT';
  balance: number;
  status: BankStatus;
};

export type BankAuditEntry = {
  id: number;
  time: string;
  message: string;
};

export const DEFAULT_BANK_ACCOUNTS: BankAccount[] = [
  {
    id: 'treasury-us',
    name: 'Treasury US',
    accountId: 'TR-001-USD',
    region: 'New York',
    routing: 'WIRE',
    balance: 420000,
    status: 'ACTIVE',
  },
  {
    id: 'operating-eu',
    name: 'Operating EU',
    accountId: 'EU-004-EUR',
    region: 'Frankfurt',
    routing: 'SEPA',
    balance: 185000,
    status: 'ACTIVE',
  },
  {
    id: 'reserve-uk',
    name: 'Reserve UK',
    accountId: 'UK-116-GBP',
    region: 'London',
    routing: 'SWIFT',
    balance: 274000,
    status: 'PENDING',
  },
];

export const DEFAULT_BANK_AUDIT_LOG: BankAuditEntry[] = [
  { id: 1, time: '08:42', message: 'Treasury US routed $18,500 to reserve allocation.' },
  { id: 2, time: '09:11', message: 'Operating EU received a payout from the global care reserve.' },
  { id: 3, time: '10:03', message: 'Reserve UK approved wire authorization review.' },
];

const STORAGE_KEYS = {
  ledger: 'ime-bank-ledger-v1',
  audit: 'ime-bank-audit-v1',
};

const readJson = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch (error) {
    console.warn(`[BANK_LEDGER] Failed to read ${key}`, error);
    return fallback;
  }
};

export const readStoredBankAccounts = (): BankAccount[] =>
  readJson(STORAGE_KEYS.ledger, DEFAULT_BANK_ACCOUNTS);

export const readStoredAuditLog = (): BankAuditEntry[] =>
  readJson(STORAGE_KEYS.audit, DEFAULT_BANK_AUDIT_LOG);

export const persistBankLedger = async (accounts: BankAccount[], auditLog: BankAuditEntry[]) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEYS.ledger, JSON.stringify(accounts));
    window.localStorage.setItem(STORAGE_KEYS.audit, JSON.stringify(auditLog));
  }

  const userId = auth.currentUser?.uid;
  if (!userId) return;

  try {
    await setDoc(
      doc(db, 'bank-admin', userId),
      {
        accounts,
        auditLog,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (error) {
    console.warn('[BANK_LEDGER] Firestore sync failed; falling back to local persistence.', error);
  }
};

export const hydrateBankLedger = async () => {
  const userId = auth.currentUser?.uid;

  if (userId) {
    try {
      const snapshot = await getDoc(doc(db, 'bank-admin', userId));
      if (snapshot.exists()) {
        const data = snapshot.data() as Partial<{ accounts: BankAccount[]; auditLog: BankAuditEntry[] }>;
        if (Array.isArray(data.accounts) && data.accounts.length > 0) {
          return {
            accounts: data.accounts,
            auditLog: Array.isArray(data.auditLog) && data.auditLog.length > 0 ? data.auditLog : DEFAULT_BANK_AUDIT_LOG,
          };
        }
      }
    } catch (error) {
      console.warn('[BANK_LEDGER] Firestore hydration failed; using local persistence.', error);
    }
  }

  return {
    accounts: readStoredBankAccounts(),
    auditLog: readStoredAuditLog(),
  };
};
