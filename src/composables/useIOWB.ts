import { computed, ref } from 'vue';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/firebase';

export type IOWBSector = 'Healthcare' | 'Welfare' | 'Logistics' | 'Ecological Restoration';
export type IOWBStatus = 'Planned' | 'Active' | 'Monitoring' | 'Completed';

export interface IOWBProgram {
  id?: string;
  name: string;
  country: string;
  sector: IOWBSector;
  status: IOWBStatus;
  fundingNeeded: number;
  committed: number;
  progress: number;
  summary: string;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

export interface IOWBFundingRecord {
  id?: string;
  donorName: string;
  entityType: string;
  country: string;
  amount: number;
  sector: IOWBSector;
  status: IOWBStatus;
  recipientCountry: string;
  summary: string;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

const seedPrograms: IOWBProgram[] = [
  {
    id: 'seed-program-uhc',
    name: 'Universal Health Access Expansion',
    country: 'Kenya',
    sector: 'Healthcare',
    status: 'Active',
    fundingNeeded: 4200000,
    committed: 2800000,
    progress: 67,
    summary: 'Primary care delivery and maternal-child health capacity in underserved counties.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'seed-program-safety',
    name: 'Shock-Responsive Cash Transfer',
    country: 'Jordan',
    sector: 'Welfare',
    status: 'Monitoring',
    fundingNeeded: 3100000,
    committed: 1900000,
    progress: 61,
    summary: 'Digital welfare rails for refugee and climate-vulnerable households.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'seed-program-logistics',
    name: 'Cold-Chain Logistics Corridor',
    country: 'Ethiopia',
    sector: 'Logistics',
    status: 'Planned',
    fundingNeeded: 5600000,
    committed: 1600000,
    progress: 29,
    summary: 'Regional warehousing and cold-chain route stabilization for vaccine delivery.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const seedFunding: IOWBFundingRecord[] = [
  {
    id: 'seed-funding-01',
    donorName: 'Global Health Trust',
    entityType: 'Foundation',
    country: 'United States',
    amount: 1500000,
    sector: 'Healthcare',
    status: 'Active',
    recipientCountry: 'Kenya',
    summary: 'Concessional support for maternal, neonatal, and rural clinic expansion.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'seed-funding-02',
    donorName: 'North Horizon Relief',
    entityType: 'NGO',
    country: 'Canada',
    amount: 980000,
    sector: 'Welfare',
    status: 'Monitoring',
    recipientCountry: 'Jordan',
    summary: 'Emergency cash transfer buffer for climate-sensitive households.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const readLocal = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;

  try {
    const value = window.localStorage.getItem(key);
    if (!value) return fallback;
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

const writeLocal = <T>(key: string, value: T) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(value));
};

const isFirebaseConfigured = () => {
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  return Boolean(projectId && projectId !== 'your-project-id');
};

const toNumber = (value: number | string | undefined, fallback = 0) => {
  const parsed = Number(value ?? fallback);
  if (!Number.isFinite(parsed)) return fallback;
  return parsed;
};

export function useIOWB() {
  const programs = ref<IOWBProgram[]>([]);
  const fundingRecords = ref<IOWBFundingRecord[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const syncPrograms = async () => {
    loading.value = true;
    error.value = null;

    try {
      if (!isFirebaseConfigured()) {
        const cached = readLocal('iowb-programs', seedPrograms);
        programs.value = cached;
        loading.value = false;
        return cached;
      }

      const snapshot = await getDocs(query(collection(db, 'iowbPrograms'), orderBy('updatedAt', 'desc')));
      const rows = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Partial<IOWBProgram>),
      })) as IOWBProgram[];

      programs.value = rows.length ? rows : seedPrograms;
      writeLocal('iowb-programs', programs.value);
      return programs.value;
    } catch (firestoreError) {
      console.warn('[useIOWB] Firestore unavailable, using local fallback:', firestoreError);
      const cached = readLocal('iowb-programs', seedPrograms);
      programs.value = cached;
      return cached;
    } finally {
      loading.value = false;
    }
  };

  const syncFunding = async () => {
    loading.value = true;
    error.value = null;

    try {
      if (!isFirebaseConfigured()) {
        const cached = readLocal('iowb-funding', seedFunding);
        fundingRecords.value = cached;
        loading.value = false;
        return cached;
      }

      const snapshot = await getDocs(query(collection(db, 'iowbFunding'), orderBy('updatedAt', 'desc')));
      const rows = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Partial<IOWBFundingRecord>),
      })) as IOWBFundingRecord[];

      fundingRecords.value = rows.length ? rows : seedFunding;
      writeLocal('iowb-funding', fundingRecords.value);
      return fundingRecords.value;
    } catch (firestoreError) {
      console.warn('[useIOWB] Funding Firestore unavailable, using local fallback:', firestoreError);
      const cached = readLocal('iowb-funding', seedFunding);
      fundingRecords.value = cached;
      return cached;
    } finally {
      loading.value = false;
    }
  };

  const createProgram = async (input: Partial<IOWBProgram>) => {
    const payload: Omit<IOWBProgram, 'id'> = {
      name: String(input.name ?? '').trim(),
      country: String(input.country ?? '').trim(),
      sector: (input.sector as IOWBSector) || 'Healthcare',
      status: (input.status as IOWBStatus) || 'Planned',
      fundingNeeded: toNumber(input.fundingNeeded, 0),
      committed: toNumber(input.committed, 0),
      progress: Math.min(100, Math.max(0, toNumber(input.progress, 0))),
      summary: String(input.summary ?? '').trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (!payload.name || !payload.country || !payload.summary) {
      throw new Error('Program name, country, and summary are required.');
    }

    try {
      if (!isFirebaseConfigured()) {
        const next = [
          {
            ...payload,
            id: `local-${Date.now()}`,
          },
          ...programs.value,
        ];
        programs.value = next;
        writeLocal('iowb-programs', next);
        return next[0];
      }

      const docRef = await addDoc(collection(db, 'iowbPrograms'), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const saved: IOWBProgram = {
        id: docRef.id,
        ...payload,
      };
      programs.value = [saved, ...programs.value];
      writeLocal('iowb-programs', programs.value);
      return saved;
    } catch (firestoreError) {
      console.error('[useIOWB] createProgram failed:', firestoreError);
      const next = [{ ...payload, id: `local-${Date.now()}` }, ...programs.value];
      programs.value = next;
      writeLocal('iowb-programs', next);
      return next[0];
    }
  };

  const updateProgram = async (id: string, changes: Partial<IOWBProgram>) => {
    const current = programs.value.find((program) => program.id === id);
    if (!current) return null;

    const nextProgram: IOWBProgram = {
      ...current,
      ...changes,
      updatedAt: new Date().toISOString(),
    };

    try {
      if (isFirebaseConfigured()) {
        await updateDoc(doc(db, 'iowbPrograms', id), {
          ...changes,
          updatedAt: serverTimestamp(),
        });
      }

      programs.value = programs.value.map((program) => (program.id === id ? nextProgram : program));
      writeLocal('iowb-programs', programs.value);
      return nextProgram;
    } catch (firestoreError) {
      console.warn('[useIOWB] updateProgram local fallback:', firestoreError);
      programs.value = programs.value.map((program) => (program.id === id ? nextProgram : program));
      writeLocal('iowb-programs', programs.value);
      return nextProgram;
    }
  };

  const removeProgram = async (id: string) => {
    try {
      if (isFirebaseConfigured()) {
        await deleteDoc(doc(db, 'iowbPrograms', id));
      }
      programs.value = programs.value.filter((program) => program.id !== id);
      writeLocal('iowb-programs', programs.value);
    } catch (firestoreError) {
      console.warn('[useIOWB] removeProgram fallback:', firestoreError);
      programs.value = programs.value.filter((program) => program.id !== id);
      writeLocal('iowb-programs', programs.value);
    }
  };

  const createFundingRecord = async (input: Partial<IOWBFundingRecord>) => {
    const payload: Omit<IOWBFundingRecord, 'id'> = {
      donorName: String(input.donorName ?? '').trim(),
      entityType: String(input.entityType ?? '').trim() || 'Foundation',
      country: String(input.country ?? '').trim(),
      amount: toNumber(input.amount, 0),
      sector: (input.sector as IOWBSector) || 'Healthcare',
      status: (input.status as IOWBStatus) || 'Planned',
      recipientCountry: String(input.recipientCountry ?? '').trim(),
      summary: String(input.summary ?? '').trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (!payload.donorName || !payload.country || !payload.summary || payload.amount <= 0) {
      throw new Error('Donor name, country, amount, and summary are required.');
    }

    try {
      if (!isFirebaseConfigured()) {
        const next = [{ ...payload, id: `local-${Date.now()}` }, ...fundingRecords.value];
        fundingRecords.value = next;
        writeLocal('iowb-funding', next);
        return next[0];
      }

      const docRef = await addDoc(collection(db, 'iowbFunding'), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const saved: IOWBFundingRecord = {
        id: docRef.id,
        ...payload,
      };
      fundingRecords.value = [saved, ...fundingRecords.value];
      writeLocal('iowb-funding', fundingRecords.value);
      return saved;
    } catch (firestoreError) {
      console.error('[useIOWB] createFundingRecord failed:', firestoreError);
      const next = [{ ...payload, id: `local-${Date.now()}` }, ...fundingRecords.value];
      fundingRecords.value = next;
      writeLocal('iowb-funding', next);
      return next[0];
    }
  };

  const totals = computed(() => {
    const totalCommitted = fundingRecords.value.reduce((sum, record) => sum + toNumber(record.amount, 0), 0);
    const totalPrograms = programs.value.length;
    const activePrograms = programs.value.filter((program) => program.status === 'Active').length;
    const averageProgress =
      programs.value.length > 0
        ? Math.round(
            programs.value.reduce((sum, program) => sum + toNumber(program.progress, 0), 0) /
              programs.value.length
          )
        : 0;

    return {
      totalCommitted,
      totalPrograms,
      activePrograms,
      averageProgress,
    };
  });

  return {
    programs,
    fundingRecords,
    loading,
    error,
    totals,
    syncPrograms,
    syncFunding,
    createProgram,
    updateProgram,
    removeProgram,
    createFundingRecord,
  };
}
