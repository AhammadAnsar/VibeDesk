/**
 * Shared Lazy-Loaded Bangladesh Bank Scheduled Banks, MFS & BEFTN Routing Service (v2026-01)
 *
 * - Loads full 61 current Bangladesh Bank scheduled banks on demand.
 * - Loads separate 13 current BB-recognized MFS providers on demand.
 * - Loads per-bank verified BEFTN 9-digit routing branch shards strictly by bank ID when needed.
 * - Distinguishes 9-digit BEFTN routing numbers from Bangladesh Bank reporting branch codes
 *   (NEVER pads or converts reporting codes into routing numbers).
 * - Never restricts Agent Banking artificially without an authoritative service-specific roster.
 */

export const BD_BANKS_EDITION = 'v2026-01';
export const BD_BANKS_BASE_URL = `/data/bd-banks/${BD_BANKS_EDITION}`;

export type BankCategory = 'SOCB' | 'SDB' | 'PCB_CONV' | 'PCB_ISLAMI' | 'FCB';

export interface BdScheduledBank {
  id: string;
  nameEn: string;
  nameBn: string;
  category: BankCategory;
  bbPrefix: string;
  status: 'active';
  statusNote?: string;
  hasBranchShard: boolean;
}

export interface BdMfsProvider {
  id: string;
  nameEn: string;
  nameBn: string;
  sponsorBank: string;
  status: 'active';
}

export interface BdBankBranchRecord {
  branchNameEn: string;
  branchNameBn: string;
  districtEn: string;
  districtBn: string;
  routingNumber: string; // Strictly 9 ASCII digits (BEFTN routing number)
}

export interface BdBankBranchShard {
  edition: string;
  bankId: string;
  bankNameEn: string;
  bankNameBn: string;
  noteEn: string;
  noteBn: string;
  branches: BdBankBranchRecord[];
}

export interface BdBanksDataset {
  edition: string;
  effectiveDate: string;
  banks: BdScheduledBank[];
}

export interface BdMfsDataset {
  edition: string;
  effectiveDate: string;
  providers: BdMfsProvider[];
}

export interface BdBanksManifest {
  edition: string;
  effectiveDate: string;
  counts: {
    scheduledBanks: number;
    mfsProviders: number;
    banksWithBranchShards: number;
    verifiedRoutingBranches: number;
  };
  coverageDisclosure: { en: string; bn: string };
}

type JsonFetcher = (url: string, signal?: AbortSignal) => Promise<unknown>;

async function defaultJsonFetcher(url: string, signal?: AbortSignal): Promise<unknown> {
  if (typeof window === 'undefined' && url.startsWith('/data/')) {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const fullPath = path.resolve(process.cwd(), 'public', url.slice(1));
    return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  }
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
  return res.json();
}

let banksCache: BdBanksDataset | null = null;
let mfsCache: BdMfsDataset | null = null;
let manifestCache: BdBanksManifest | null = null;
const branchCache = new Map<string, BdBankBranchShard | null>();

export function clearBankServiceCache(): void {
  banksCache = null;
  mfsCache = null;
  manifestCache = null;
  branchCache.clear();
}

export async function loadScheduledBanks(
  fetcher: JsonFetcher = defaultJsonFetcher
): Promise<BdBanksDataset> {
  if (banksCache) return banksCache;
  banksCache = (await fetcher(`${BD_BANKS_BASE_URL}/banks.json`)) as BdBanksDataset;
  return banksCache;
}

export async function loadMfsProviders(
  fetcher: JsonFetcher = defaultJsonFetcher
): Promise<BdMfsDataset> {
  if (mfsCache) return mfsCache;
  mfsCache = (await fetcher(`${BD_BANKS_BASE_URL}/mfs.json`)) as BdMfsDataset;
  return mfsCache;
}

export async function loadBanksManifest(
  fetcher: JsonFetcher = defaultJsonFetcher
): Promise<BdBanksManifest> {
  if (manifestCache) return manifestCache;
  manifestCache = (await fetcher(`${BD_BANKS_BASE_URL}/manifest.json`)) as BdBanksManifest;
  return manifestCache;
}

export async function loadBranchesForBank(
  bankId: string,
  options?: { signal?: AbortSignal; fetcher?: JsonFetcher }
): Promise<BdBankBranchShard | null> {
  if (!bankId) return null;
  if (branchCache.has(bankId)) return branchCache.get(bankId) ?? null;

  const fetcher = options?.fetcher ?? defaultJsonFetcher;
  const banks = await loadScheduledBanks(fetcher);
  const bank = banks.banks.find((b) => b.id === bankId);
  if (!bank || !bank.hasBranchShard) {
    branchCache.set(bankId, null);
    return null;
  }

  try {
    const shard = (await fetcher(
      `${BD_BANKS_BASE_URL}/branches/${bankId}.json`,
      options?.signal
    )) as BdBankBranchShard;
    branchCache.set(bankId, shard);
    return shard;
  } catch {
    return null;
  }
}

export function findBankByNameOrId(
  banks: BdScheduledBank[],
  nameOrId: string
): BdScheduledBank | undefined {
  const norm = (nameOrId || '').trim().toLowerCase();
  if (!norm) return undefined;
  return banks.find(
    (b) =>
      b.id === norm ||
      b.nameEn.toLowerCase() === norm ||
      b.nameBn === nameOrId.trim()
  );
}

export function searchBranches(
  branches: BdBankBranchRecord[],
  query: string
): BdBankBranchRecord[] {
  const norm = (query || '').trim().toLowerCase();
  if (!norm) return branches;
  return branches.filter(
    (br) =>
      br.branchNameEn.toLowerCase().includes(norm) ||
      br.branchNameBn.includes(query.trim()) ||
      br.districtEn.toLowerCase().includes(norm) ||
      br.districtBn.includes(query.trim()) ||
      br.routingNumber.includes(norm)
  );
}

export interface RoutingValidationResult {
  valid: boolean;
  messageEn?: string;
  messageBn?: string;
}

/**
 * Validates optional manual 9-digit BEFTN routing number (strictly 9 ASCII digits).
 * Never auto-pads shorter Bangladesh Bank reporting branch codes.
 */
export function validateBeftnRoutingNumber(raw: string): RoutingValidationResult {
  const trimmed = (raw || '').trim();
  if (!trimmed) return { valid: true };
  if (!/^\d+$/.test(trimmed)) {
    return {
      valid: false,
      messageEn: 'BEFTN routing number must use ASCII digits (0–9) only.',
      messageBn: 'বিইএফটিএন রাউটিং নম্বর শুধু ইংরেজি অঙ্কে (0–9) হতে হবে।',
    };
  }
  if (trimmed.length !== 9) {
    return {
      valid: false,
      messageEn: `BEFTN routing number must be exactly 9 digits (entered ${trimmed.length}). Do not enter a shorter BB branch code.`,
      messageBn: `বিইএফটিএন রাউটিং নম্বর ঠিক ৯ ডিজিটের হতে হবে (লিখেছেন ${trimmed.length} ডিজিট)। সংক্ষিপ্ত ব্যাংক শাখা কোড বসাবেন না।`,
    };
  }
  return { valid: true };
}
