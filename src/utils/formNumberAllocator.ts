/**
 * Atomic Local Application Form Number Allocator (`EIIN-Year-001`)
 *
 * Uses an IndexedDB readwrite transaction keyed by `EIIN::academicYear` and a stable
 * `draftId` so:
 * - Preview shows the next candidate (`peekNextFormNumber`) without burning numbers.
 * - First final output (Print / Filled PDF download) commits the sequence atomically
 *   per `EIIN + academicYear + draftId`.
 * - Reloading, reprinting, retrying, or downloading again for the same `draftId`
 *   ALWAYS reuses the already-committed form number.
 * - Starting a new application ("Next Student") generates a fresh `draftId` and receives
 *   the next sequential number.
 * - Multi-tab conflict protection: if another tab claimed the previewed candidate first,
 *   the IndexedDB transaction assigns the actual next unused number before output.
 * - Manual overrides are explicitly supported and checked for local duplicates.
 * - Honest scope disclosure: local-only uniqueness on this browser/device; NEVER claims
 *   cross-device uniqueness without a server. If IndexedDB is unavailable, returns a clear
 *   warning while keeping manual numbering fully usable.
 */

export const FORM_SEQ_DB_NAME = 'vibedesk_admission_sequences_v1';
export const FORM_SEQ_DB_VERSION = 1;
const STORE_COUNTERS = 'counters';
const STORE_DRAFTS = 'drafts';
const STORE_USED_NUMBERS = 'used_numbers';

export interface CounterRecord {
  scopeKey: string; // `${eiin}::${academicYear}`
  lastSeq: number;
  updatedAt: number;
}

export interface DraftAllocationRecord {
  draftKey: string; // `${draftId}::${scopeKey}`
  draftId: string;
  scopeKey: string;
  formNo: string;
  seq: number;
  mode: 'auto' | 'manual';
  committedAt: number;
}

export interface UsedNumberRecord {
  usedKey: string; // `${scopeKey}::${formNo}`
  scopeKey: string;
  formNo: string;
  draftId: string;
  committedAt: number;
}

export interface FormNumberResult {
  ok: boolean;
  formNo: string;
  pendingEiin?: boolean;
  committed: boolean;
  reassignedFromCandidate?: boolean;
  duplicateWarning?: boolean;
  storageUnavailable?: boolean;
  messageEn?: string;
  messageBn?: string;
}

export function createStableDraftId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `draft-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function normalizeEiinForNumbering(rawEiin: string): string {
  return (rawEiin || '')
    .replace(/[০-৯]/g, (ch) => String('০১২৩৪৫৬৭৮৯'.indexOf(ch)))
    .replace(/[^\d]/g, '')
    .trim();
}

export function formatApplicationFormNumber(
  eiin: string,
  academicYear: string,
  seq: number
): string {
  const cleanEiin = normalizeEiinForNumbering(eiin);
  const cleanYear = (academicYear || '').replace(/[^\d]/g, '').slice(0, 4);
  if (!cleanEiin || !cleanYear) return '';
  const padded = String(Math.max(1, Math.floor(seq))).padStart(3, '0');
  return `${cleanEiin}-${cleanYear}-${padded}`;
}

export function makeScopeKey(eiin: string, academicYear: string): string {
  const cleanEiin = normalizeEiinForNumbering(eiin);
  const cleanYear = (academicYear || '').replace(/[^\d]/g, '').slice(0, 4);
  if (!cleanEiin || !cleanYear) return '';
  return `${cleanEiin}::${cleanYear}`;
}

// ---------- Persistence Backend Interface (IndexedDB in Browser + In-Memory Store for Tests) ----------

export interface SequenceStoreAdapter {
  isAvailable: () => boolean;
  peekNext: (eiin: string, academicYear: string, draftId: string) => Promise<FormNumberResult>;
  commitAuto: (
    eiin: string,
    academicYear: string,
    draftId: string,
    candidateSeen?: string
  ) => Promise<FormNumberResult>;
  commitManual: (
    eiin: string,
    academicYear: string,
    draftId: string,
    manualFormNo: string
  ) => Promise<FormNumberResult>;
  checkDuplicate: (
    eiin: string,
    academicYear: string,
    formNo: string,
    excludeDraftId?: string
  ) => Promise<{ isDuplicate: boolean; storageUnavailable?: boolean }>;
}

/**
 * Pure in-memory atomic adapter (for Node.js unit tests and deterministic multi-tab simulations).
 */
export function createMemorySequenceStore(): SequenceStoreAdapter {
  const counters = new Map<string, CounterRecord>();
  const drafts = new Map<string, DraftAllocationRecord>();
  const used = new Map<string, UsedNumberRecord>();

  return {
    isAvailable: () => true,

    async peekNext(eiin, academicYear, draftId) {
      const scopeKey = makeScopeKey(eiin, academicYear);
      if (!scopeKey) {
        return {
          ok: true,
          formNo: '',
          pendingEiin: true,
          committed: false,
          messageEn: 'Enter institution EIIN to enable automatic form numbering, or switch to manual mode.',
          messageBn: 'স্বয়ংক্রিয় ফরম নম্বরের জন্য প্রতিষ্ঠানের EIIN লিখুন, অথবা ম্যানুয়াল মোডে নম্বর দিন।',
        };
      }
      const existing = drafts.get(`${draftId}::${scopeKey}`);
      if (existing) {
        return { ok: true, formNo: existing.formNo, committed: true };
      }
      let nextSeq = (counters.get(scopeKey)?.lastSeq ?? 0) + 1;
      let candidate = formatApplicationFormNumber(eiin, academicYear, nextSeq);
      while (used.has(`${scopeKey}::${candidate}`)) {
        nextSeq += 1;
        candidate = formatApplicationFormNumber(eiin, academicYear, nextSeq);
      }
      return { ok: true, formNo: candidate, committed: false };
    },

    async commitAuto(eiin, academicYear, draftId, candidateSeen) {
      const scopeKey = makeScopeKey(eiin, academicYear);
      if (!scopeKey) {
        return { ok: true, formNo: '', pendingEiin: true, committed: false };
      }
      const draftKey = `${draftId}::${scopeKey}`;
      const existing = drafts.get(draftKey);
      if (existing) {
        return { ok: true, formNo: existing.formNo, committed: true };
      }

      let nextSeq = (counters.get(scopeKey)?.lastSeq ?? 0) + 1;
      let assigned = formatApplicationFormNumber(eiin, academicYear, nextSeq);
      while (used.has(`${scopeKey}::${assigned}`)) {
        nextSeq += 1;
        assigned = formatApplicationFormNumber(eiin, academicYear, nextSeq);
      }

      const now = Date.now();
      counters.set(scopeKey, { scopeKey, lastSeq: nextSeq, updatedAt: now });
      drafts.set(draftKey, {
        draftKey,
        draftId,
        scopeKey,
        formNo: assigned,
        seq: nextSeq,
        mode: 'auto',
        committedAt: now,
      });
      used.set(`${scopeKey}::${assigned}`, {
        usedKey: `${scopeKey}::${assigned}`,
        scopeKey,
        formNo: assigned,
        draftId,
        committedAt: now,
      });

      const reassigned = Boolean(candidateSeen && candidateSeen !== assigned);
      return {
        ok: true,
        formNo: assigned,
        committed: true,
        reassignedFromCandidate: reassigned,
        messageEn: reassigned
          ? `Previous candidate ${candidateSeen} was claimed by another application; assigned ${assigned}.`
          : undefined,
        messageBn: reassigned
          ? `পূর্ববর্তী নম্বর ${candidateSeen} অন্য আবেদনে ব্যবহৃত হয়েছে; নতুন নম্বর ${assigned} নির্ধারিত হলো।`
          : undefined,
      };
    },

    async commitManual(eiin, academicYear, draftId, manualFormNo) {
      const trimmed = (manualFormNo || '').trim();
      const scopeKey = makeScopeKey(eiin, academicYear) || `manual::${academicYear || 'any'}`;
      if (!trimmed) {
        return { ok: true, formNo: '', committed: false };
      }
      const existingUsed = used.get(`${scopeKey}::${trimmed}`);
      const duplicate = Boolean(existingUsed && existingUsed.draftId !== draftId);
      const now = Date.now();
      used.set(`${scopeKey}::${trimmed}`, {
        usedKey: `${scopeKey}::${trimmed}`,
        scopeKey,
        formNo: trimmed,
        draftId,
        committedAt: now,
      });
      drafts.set(`${draftId}::${scopeKey}`, {
        draftKey: `${draftId}::${scopeKey}`,
        draftId,
        scopeKey,
        formNo: trimmed,
        seq: 0,
        mode: 'manual',
        committedAt: now,
      });
      return {
        ok: true,
        formNo: trimmed,
        committed: true,
        duplicateWarning: duplicate,
        messageEn: duplicate
          ? `Warning: Form number "${trimmed}" was already used locally on this device.`
          : undefined,
        messageBn: duplicate
          ? `সতর্কতা: "${trimmed}" ফরম নম্বরটি এই ডিভাইসে আগেই ব্যবহৃত হয়েছে।`
          : undefined,
      };
    },

    async checkDuplicate(eiin, academicYear, formNo, excludeDraftId) {
      const trimmed = (formNo || '').trim();
      if (!trimmed) return { isDuplicate: false };
      const scopeKey = makeScopeKey(eiin, academicYear) || `manual::${academicYear || 'any'}`;
      const rec = used.get(`${scopeKey}::${trimmed}`);
      return { isDuplicate: Boolean(rec && rec.draftId !== excludeDraftId) };
    },
  };
}

// ---------- Real Browser IndexedDB Adapter ----------

function openSequenceDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(FORM_SEQ_DB_NAME, FORM_SEQ_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_COUNTERS)) {
        db.createObjectStore(STORE_COUNTERS, { keyPath: 'scopeKey' });
      }
      if (!db.objectStoreNames.contains(STORE_DRAFTS)) {
        db.createObjectStore(STORE_DRAFTS, { keyPath: 'draftKey' });
      }
      if (!db.objectStoreNames.contains(STORE_USED_NUMBERS)) {
        db.createObjectStore(STORE_USED_NUMBERS, { keyPath: 'usedKey' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

function idbGet<T>(store: IDBObjectStore, key: IDBValidKey): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

function idbPut(store: IDBObjectStore, value: unknown): Promise<void> {
  return new Promise((resolve, reject) => {
    const req = store.put(value);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

const STORAGE_UNAVAILABLE_MSG = {
  messageEn:
    'Local sequence storage (IndexedDB) is unavailable in this browser. Switch to manual form numbering to continue.',
  messageBn:
    'এই ব্রাউজারে লোকাল সিকোয়েন্স স্টোরেজ (IndexedDB) চালু নেই। ফরম নম্বর দিতে ম্যানুয়াল মোড ব্যবহার করুন।',
};

export const browserFormNumberStore: SequenceStoreAdapter = {
  isAvailable: () => typeof indexedDB !== 'undefined',

  async peekNext(eiin, academicYear, draftId) {
    const scopeKey = makeScopeKey(eiin, academicYear);
    if (!scopeKey) {
      return {
        ok: true,
        formNo: '',
        pendingEiin: true,
        committed: false,
        messageEn: 'Enter institution EIIN to enable automatic form numbering, or use manual entry.',
        messageBn: 'স্বয়ংক্রিয় ফরম নম্বরের জন্য প্রতিষ্ঠানের EIIN লিখুন, অথবা ম্যানুয়াল মোডে লিখুন।',
      };
    }

    try {
      const db = await openSequenceDb();
      try {
        const tx = db.transaction([STORE_COUNTERS, STORE_DRAFTS, STORE_USED_NUMBERS], 'readonly');
        const draftsStore = tx.objectStore(STORE_DRAFTS);
        const countersStore = tx.objectStore(STORE_COUNTERS);
        const usedStore = tx.objectStore(STORE_USED_NUMBERS);

        const existing = await idbGet<DraftAllocationRecord>(draftsStore, `${draftId}::${scopeKey}`);
        if (existing) {
          return { ok: true, formNo: existing.formNo, committed: true };
        }

        const counter = await idbGet<CounterRecord>(countersStore, scopeKey);
        let nextSeq = (counter?.lastSeq ?? 0) + 1;
        let candidate = formatApplicationFormNumber(eiin, academicYear, nextSeq);
        // Skip any manually entered number colliding with the sequence
        while (await idbGet<UsedNumberRecord>(usedStore, `${scopeKey}::${candidate}`)) {
          nextSeq += 1;
          candidate = formatApplicationFormNumber(eiin, academicYear, nextSeq);
        }
        return { ok: true, formNo: candidate, committed: false };
      } finally {
        db.close();
      }
    } catch {
      return {
        ok: false,
        formNo: '',
        committed: false,
        storageUnavailable: true,
        ...STORAGE_UNAVAILABLE_MSG,
      };
    }
  },

  async commitAuto(eiin, academicYear, draftId, candidateSeen) {
    const scopeKey = makeScopeKey(eiin, academicYear);
    if (!scopeKey) {
      return { ok: true, formNo: '', pendingEiin: true, committed: false };
    }

    try {
      const db = await openSequenceDb();
      try {
        const tx = db.transaction([STORE_COUNTERS, STORE_DRAFTS, STORE_USED_NUMBERS], 'readwrite');
        const draftsStore = tx.objectStore(STORE_DRAFTS);
        const countersStore = tx.objectStore(STORE_COUNTERS);
        const usedStore = tx.objectStore(STORE_USED_NUMBERS);

        const draftKey = `${draftId}::${scopeKey}`;
        const existing = await idbGet<DraftAllocationRecord>(draftsStore, draftKey);
        if (existing) {
          return { ok: true, formNo: existing.formNo, committed: true };
        }

        const counter = await idbGet<CounterRecord>(countersStore, scopeKey);
        let nextSeq = (counter?.lastSeq ?? 0) + 1;
        let assigned = formatApplicationFormNumber(eiin, academicYear, nextSeq);
        while (await idbGet<UsedNumberRecord>(usedStore, `${scopeKey}::${assigned}`)) {
          nextSeq += 1;
          assigned = formatApplicationFormNumber(eiin, academicYear, nextSeq);
        }

        const now = Date.now();
        await idbPut(countersStore, { scopeKey, lastSeq: nextSeq, updatedAt: now } satisfies CounterRecord);
        await idbPut(draftsStore, {
          draftKey,
          draftId,
          scopeKey,
          formNo: assigned,
          seq: nextSeq,
          mode: 'auto',
          committedAt: now,
        } satisfies DraftAllocationRecord);
        await idbPut(usedStore, {
          usedKey: `${scopeKey}::${assigned}`,
          scopeKey,
          formNo: assigned,
          draftId,
          committedAt: now,
        } satisfies UsedNumberRecord);

        await new Promise<void>((resolve, reject) => {
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
          tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
        });

        const reassigned = Boolean(candidateSeen && candidateSeen !== assigned);
        return {
          ok: true,
          formNo: assigned,
          committed: true,
          reassignedFromCandidate: reassigned,
          messageEn: reassigned
            ? `Candidate ${candidateSeen} was claimed by another draft; assigned ${assigned}.`
            : undefined,
          messageBn: reassigned
            ? `${candidateSeen} নম্বরটি অন্য আবেদনে নেওয়া হয়েছে; নতুন নম্বর ${assigned} নির্ধারিত হলো।`
            : undefined,
        };
      } finally {
        db.close();
      }
    } catch {
      return {
        ok: false,
        formNo: candidateSeen || '',
        committed: false,
        storageUnavailable: true,
        ...STORAGE_UNAVAILABLE_MSG,
      };
    }
  },

  async commitManual(eiin, academicYear, draftId, manualFormNo) {
    const trimmed = (manualFormNo || '').trim();
    if (!trimmed) return { ok: true, formNo: '', committed: false };
    const scopeKey = makeScopeKey(eiin, academicYear) || `manual::${academicYear || 'any'}`;

    try {
      const db = await openSequenceDb();
      try {
        const tx = db.transaction([STORE_DRAFTS, STORE_USED_NUMBERS], 'readwrite');
        const draftsStore = tx.objectStore(STORE_DRAFTS);
        const usedStore = tx.objectStore(STORE_USED_NUMBERS);

        const existingUsed = await idbGet<UsedNumberRecord>(usedStore, `${scopeKey}::${trimmed}`);
        const duplicate = Boolean(existingUsed && existingUsed.draftId !== draftId);
        const now = Date.now();

        await idbPut(usedStore, {
          usedKey: `${scopeKey}::${trimmed}`,
          scopeKey,
          formNo: trimmed,
          draftId,
          committedAt: now,
        } satisfies UsedNumberRecord);
        await idbPut(draftsStore, {
          draftKey: `${draftId}::${scopeKey}`,
          draftId,
          scopeKey,
          formNo: trimmed,
          seq: 0,
          mode: 'manual',
          committedAt: now,
        } satisfies DraftAllocationRecord);

        await new Promise<void>((resolve, reject) => {
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });

        return {
          ok: true,
          formNo: trimmed,
          committed: true,
          duplicateWarning: duplicate,
          messageEn: duplicate
            ? `Warning: Form number "${trimmed}" was already used on this device.`
            : undefined,
          messageBn: duplicate
            ? `সতর্কতা: "${trimmed}" ফরম নম্বরটি এই ডিভাইসে আগে ব্যবহৃত হয়েছে।`
            : undefined,
        };
      } finally {
        db.close();
      }
    } catch {
      return {
        ok: true,
        formNo: trimmed,
        committed: false,
        storageUnavailable: true,
        ...STORAGE_UNAVAILABLE_MSG,
      };
    }
  },

  async checkDuplicate(eiin, academicYear, formNo, excludeDraftId) {
    const trimmed = (formNo || '').trim();
    if (!trimmed) return { isDuplicate: false };
    const scopeKey = makeScopeKey(eiin, academicYear) || `manual::${academicYear || 'any'}`;
    try {
      const db = await openSequenceDb();
      try {
        const tx = db.transaction([STORE_USED_NUMBERS], 'readonly');
        const rec = await idbGet<UsedNumberRecord>(
          tx.objectStore(STORE_USED_NUMBERS),
          `${scopeKey}::${trimmed}`
        );
        return { isDuplicate: Boolean(rec && rec.draftId !== excludeDraftId) };
      } finally {
        db.close();
      }
    } catch {
      return { isDuplicate: false, storageUnavailable: true };
    }
  },
};
