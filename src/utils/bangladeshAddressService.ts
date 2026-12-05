/**
 * Shared Nationwide Bangladesh Address Lookup Service (v2026-01)
 *
 * Single project-wide API serving AdmissionFormView (Institution, Permanent, Present),
 * UpobrittiFormView (Permanent, Present, Academic), and UniversalFormView.
 *
 * Architecture & Privacy:
 * - Lazy-loads static versioned JSON shards from /data/bd-address/v2026-01/ on demand.
 * - Caches immutable public directory data in memory (zero student PII in caches, URLs, or logs).
 * - Indexes by composite globally unique IDs and normalized BN/EN/historical aliases.
 * - Cancels / ignores out-of-order async lookup responses via monotonic request tokens.
 * - Postal service areas are modeled separately from administrative units (many-to-many
 *   unitIds OR explicit upazila-only scope labeled "উপজেলার ডাকঘর" / "Upazila Post Office").
 * - GPS helper is strictly bound to the active address, never stores raw coordinates,
 *   requires explicit disclosure before any external reverse-geocode lookup, and NEVER
 *   overwrites a saved address or manual user edit even if GPS resolves late.
 */

export const BD_ADDRESS_EDITION = 'v2026-01';
export const BD_ADDRESS_BASE_URL = `/data/bd-address/${BD_ADDRESS_EDITION}`;

export interface BdDivisionRecord {
  id: string; // e.g. "bd:20"
  bbsCode: string; // "20"
  nameBn: string;
  nameEn: string;
  aliases: string[];
}

export interface BdDistrictIndexRecord {
  id: string; // e.g. "bd:20:19"
  divisionId: string; // "bd:20"
  bbsCode: string; // "19"
  bbsCompositeCode: string; // "2019"
  nameBn: string;
  nameEn: string;
  aliases: string[];
  lat: number;
  lng: number;
  upazilaCount: number;
  shard: string; // "districts/20-19.json"
}

export interface BdUpazilaRecord {
  id: string; // e.g. "bd:20:19:nangalkot"
  districtId: string;
  divisionId: string;
  nameBn: string;
  nameEn: string;
  areaType: 'upazila' | 'metro_thana';
  hasVerifiedUnits: boolean;
  hasVerifiedPostOffices: boolean;
  aliases: string[];
}

export interface BdAdminUnitRecord {
  id: string; // e.g. "bd:20:19:nangalkot:bangodda"
  upazilaId: string;
  districtId: string;
  nameBn: string;
  nameEn: string;
  unitType: 'union' | 'municipality' | 'city_ward';
  aliases: string[];
}

export interface BdPostOfficeRecord {
  id: string;
  postcode: string; // 4-digit Bangladesh Post code
  nameBn: string;
  nameEn: string;
  districtId: string;
  upazilaId: string;
  scope: 'unit' | 'upazila'; // 'upazila' MUST be labeled "উপজেলার ডাকঘর" / "Upazila Post Office"
  unitIds: string[]; // many-to-many verified unit IDs when scope === 'unit'
}

export interface BdAddressIndex {
  edition: string;
  retrievedDate: string;
  divisions: BdDivisionRecord[];
  districts: BdDistrictIndexRecord[];
}

export interface BdDistrictShard {
  edition: string;
  districtId: string;
  divisionId: string;
  bbsCode: string;
  nameBn: string;
  nameEn: string;
  upazilas: BdUpazilaRecord[];
  units: BdAdminUnitRecord[];
  postOffices: BdPostOfficeRecord[];
}

export interface BdAddressManifest {
  edition: string;
  retrievedDate: string;
  counts: {
    divisions: number;
    districts: number;
    upazilasAndThanas: number;
    metroThanas: number;
    verifiedUnits: number;
    verifiedPostOffices: number;
    unitScopedPostOffices: number;
    upazilaScopedPostOffices: number;
    upazilasWithVerifiedUnits: number;
    upazilasWithoutVerifiedUnits: number;
    upazilasWithPostOffices: number;
    upazilasWithoutPostOffices: number;
  };
  coverageDisclosure: { en: string; bn: string };
}

export interface StructuredAddressValue {
  division: string;
  divisionId?: string;
  district: string;
  districtId?: string;
  upazilaThana: string;
  upazilaId?: string;
  unionMunicipality: string;
  unitId?: string;
  postOfficeCode: string;
  postOfficeId?: string;
  ward: string;
  villageRoad: string;
  houseHolding: string;
}

export type AddressLocale = 'bn' | 'en';

export function normalizePlaceQuery(raw: string): string {
  return (raw || '')
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/\s*(division|district|zila|upazila|thana|union|pourashava|বিভাগ|জেলা|উপজেলা|থানা|ইউনিয়ন|ইউনিয়ন)\s*/gi, ' ')
    .replace(/['’`.,()-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatPlaceLabel(
  item: { nameBn: string; nameEn: string },
  locale: AddressLocale
): string {
  return locale === 'en' ? item.nameEn : item.nameBn;
}

export function formatPostOfficeValue(
  po: BdPostOfficeRecord,
  locale: AddressLocale
): string {
  const name = locale === 'en' ? po.nameEn : po.nameBn;
  return po.postcode ? `${name} (${po.postcode})` : name;
}

function matchesQuery(
  item: { nameBn: string; nameEn: string; aliases?: string[]; bbsCode?: string },
  query: string
): boolean {
  const norm = normalizePlaceQuery(query);
  if (!norm) return true;
  const candidates = [item.nameBn, item.nameEn, ...(item.aliases || []), item.bbsCode || ''];
  return candidates.some((c) => {
    const nc = normalizePlaceQuery(c);
    return nc === norm || nc.includes(norm);
  });
}

function exactOrAliasMatch(
  item: { nameBn: string; nameEn: string; aliases?: string[]; bbsCode?: string; id?: string },
  value: string
): boolean {
  const raw = (value || '').trim();
  if (!raw) return false;
  if (item.id && item.id === raw) return true;
  if (item.bbsCode && item.bbsCode === raw) return true;
  const norm = normalizePlaceQuery(raw);
  if (!norm) return false;
  const candidates = [item.nameBn, item.nameEn, ...(item.aliases || [])];
  return candidates.some((c) => normalizePlaceQuery(c) === norm);
}

// ---------- Versioned In-Memory Public Caches (Shared Across All Tools) ----------

let indexCache: BdAddressIndex | null = null;
let indexPromise: Promise<BdAddressIndex> | null = null;
let manifestCache: BdAddressManifest | null = null;
const districtShardCache = new Map<string, BdDistrictShard>();
const districtShardPromises = new Map<string, Promise<BdDistrictShard>>();

export type JsonFetcher = (url: string, signal?: AbortSignal) => Promise<unknown>;

async function defaultJsonFetcher(url: string, signal?: AbortSignal): Promise<unknown> {
  // Support Node.js test environments where relative /data/... URLs map to public/data/...
  if (typeof window === 'undefined' && url.startsWith('/data/')) {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const fullPath = path.resolve(process.cwd(), 'public', url.slice(1));
    const text = fs.readFileSync(fullPath, 'utf8');
    return JSON.parse(text);
  }
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`Failed to load address shard ${url} (HTTP ${res.status})`);
  }
  return res.json();
}

export function clearAddressServiceCache(): void {
  indexCache = null;
  indexPromise = null;
  manifestCache = null;
  districtShardCache.clear();
  districtShardPromises.clear();
}

export async function loadBdAddressIndex(
  fetcher: JsonFetcher = defaultJsonFetcher
): Promise<BdAddressIndex> {
  if (indexCache) return indexCache;
  if (!indexPromise) {
    indexPromise = (fetcher(`${BD_ADDRESS_BASE_URL}/index.json`) as Promise<BdAddressIndex>)
      .then((data) => {
        indexCache = data;
        return data;
      })
      .catch((err) => {
        indexPromise = null;
        throw err;
      });
  }
  return indexPromise;
}

export async function loadBdAddressManifest(
  fetcher: JsonFetcher = defaultJsonFetcher
): Promise<BdAddressManifest> {
  if (manifestCache) return manifestCache;
  const data = (await fetcher(`${BD_ADDRESS_BASE_URL}/manifest.json`)) as BdAddressManifest;
  manifestCache = data;
  return data;
}

export async function loadDistrictShard(
  districtId: string,
  options?: { signal?: AbortSignal; fetcher?: JsonFetcher }
): Promise<BdDistrictShard | null> {
  if (!districtId) return null;
  const cached = districtShardCache.get(districtId);
  if (cached) return cached;

  const fetcher = options?.fetcher ?? defaultJsonFetcher;
  const idx = await loadBdAddressIndex(fetcher);
  const distMeta = idx.districts.find((d) => d.id === districtId);
  if (!distMeta) return null;

  let inflight = districtShardPromises.get(districtId);
  if (!inflight) {
    inflight = (
      fetcher(`${BD_ADDRESS_BASE_URL}/${distMeta.shard}`, options?.signal) as Promise<BdDistrictShard>
    )
      .then((shard) => {
        districtShardCache.set(districtId, shard);
        districtShardPromises.delete(districtId);
        return shard;
      })
      .catch((err) => {
        districtShardPromises.delete(districtId);
        throw err;
      });
    districtShardPromises.set(districtId, inflight);
  }
  return inflight;
}

// ---------- Synchronous Lookups Against Loaded Index / Shard ----------

export function findDivision(
  index: BdAddressIndex,
  nameOrId: string
): BdDivisionRecord | undefined {
  return index.divisions.find((d) => exactOrAliasMatch(d, nameOrId));
}

export function getDistrictsForDivision(
  index: BdAddressIndex,
  divisionIdOrName?: string
): BdDistrictIndexRecord[] {
  if (!divisionIdOrName || !divisionIdOrName.trim()) return index.districts;
  const div = findDivision(index, divisionIdOrName);
  if (!div) return [];
  return index.districts.filter((d) => d.divisionId === div.id);
}

export function findDistrict(
  index: BdAddressIndex,
  nameOrId: string,
  divisionId?: string
): BdDistrictIndexRecord | undefined {
  const pool = divisionId
    ? index.districts.filter((d) => d.divisionId === divisionId)
    : index.districts;
  return pool.find((d) => exactOrAliasMatch(d, nameOrId));
}

export function searchDivisions(index: BdAddressIndex, query: string): BdDivisionRecord[] {
  return index.divisions.filter((d) => matchesQuery(d, query));
}

export function searchDistricts(
  index: BdAddressIndex,
  query: string,
  divisionId?: string
): BdDistrictIndexRecord[] {
  const pool = divisionId
    ? index.districts.filter((d) => d.divisionId === divisionId)
    : index.districts;
  return pool.filter((d) => matchesQuery(d, query));
}

export function findUpazilaInShard(
  shard: BdDistrictShard,
  nameOrId: string
): BdUpazilaRecord | undefined {
  return shard.upazilas.find((u) => exactOrAliasMatch(u, nameOrId));
}

export function getUnitsForUpazila(
  shard: BdDistrictShard,
  upazilaId: string
): BdAdminUnitRecord[] {
  return shard.units.filter((u) => u.upazilaId === upazilaId);
}

export function findUnitInShard(
  shard: BdDistrictShard,
  upazilaId: string,
  nameOrId: string
): BdAdminUnitRecord | undefined {
  return shard.units.find(
    (u) => u.upazilaId === upazilaId && exactOrAliasMatch(u, nameOrId)
  );
}

export interface PostOfficeLookupResult {
  unitMatched: BdPostOfficeRecord[]; // Verified to serve the chosen union/urban unit
  upazilaLevel: BdPostOfficeRecord[]; // Confirmed at upazila level only -> label "উপজেলার ডাকঘর"
  hasAnyVerified: boolean;
}

/**
 * Returns postal service options without EVER conflating upazila-level post offices
 * into silent union-specific assignments.
 */
export function getPostOfficesForSelection(
  shard: BdDistrictShard,
  upazilaId: string,
  unitId?: string
): PostOfficeLookupResult {
  const inUpazila = shard.postOffices.filter((po) => po.upazilaId === upazilaId);
  if (!unitId) {
    return {
      unitMatched: [],
      upazilaLevel: inUpazila,
      hasAnyVerified: inUpazila.length > 0,
    };
  }
  const unitMatched = inUpazila.filter(
    (po) => po.scope === 'unit' && po.unitIds.includes(unitId)
  );
  const upazilaLevel = inUpazila.filter((po) => po.scope === 'upazila');
  return {
    unitMatched,
    upazilaLevel,
    hasAnyVerified: unitMatched.length > 0 || upazilaLevel.length > 0,
  };
}

// ---------- Safe Cascading Parent Changes (Preserving Typed Details!) ----------

export function cascadeDivisionChange(
  index: BdAddressIndex,
  current: StructuredAddressValue,
  divisionIdOrName: string,
  locale: AddressLocale
): StructuredAddressValue {
  const div = findDivision(index, divisionIdOrName);
  const next: StructuredAddressValue = {
    ...current,
    division: div ? formatPlaceLabel(div, locale) : divisionIdOrName,
    divisionId: div?.id,
  };
  if (div && (current.districtId || current.district)) {
    const existingDist = findDistrict(index, current.districtId || current.district, div.id);
    if (!existingDist) {
      next.district = '';
      next.districtId = undefined;
      next.upazilaThana = '';
      next.upazilaId = undefined;
      next.unionMunicipality = '';
      next.unitId = undefined;
      next.postOfficeCode = '';
      next.postOfficeId = undefined;
    }
  }
  // Preserve houseHolding, villageRoad, and ward!
  return next;
}

export function cascadeDistrictChange(
  index: BdAddressIndex,
  current: StructuredAddressValue,
  districtIdOrName: string,
  locale: AddressLocale,
  shard?: BdDistrictShard | null
): StructuredAddressValue {
  const dist = findDistrict(index, districtIdOrName, current.divisionId) || findDistrict(index, districtIdOrName);
  const next: StructuredAddressValue = {
    ...current,
    district: dist ? formatPlaceLabel(dist, locale) : districtIdOrName,
    districtId: dist?.id,
  };
  if (dist) {
    const parentDiv = index.divisions.find((d) => d.id === dist.divisionId);
    if (parentDiv) {
      next.division = formatPlaceLabel(parentDiv, locale);
      next.divisionId = parentDiv.id;
    }
    // Reset incompatible upazila/unit/post office if district actually changed
    if (current.districtId && current.districtId !== dist.id) {
      next.upazilaThana = '';
      next.upazilaId = undefined;
      next.unionMunicipality = '';
      next.unitId = undefined;
      next.postOfficeCode = '';
      next.postOfficeId = undefined;
    } else if (shard && current.upazilaThana) {
      const validUpz = findUpazilaInShard(shard, current.upazilaId || current.upazilaThana);
      if (!validUpz) {
        next.upazilaThana = '';
        next.upazilaId = undefined;
        next.unionMunicipality = '';
        next.unitId = undefined;
        next.postOfficeCode = '';
        next.postOfficeId = undefined;
      }
    }
  }
  return next;
}

export function cascadeUpazilaChange(
  shard: BdDistrictShard | null,
  current: StructuredAddressValue,
  upazilaIdOrName: string,
  locale: AddressLocale
): StructuredAddressValue {
  const upz = shard ? findUpazilaInShard(shard, upazilaIdOrName) : undefined;
  const next: StructuredAddressValue = {
    ...current,
    upazilaThana: upz ? formatPlaceLabel(upz, locale) : upazilaIdOrName,
    upazilaId: upz?.id,
  };
  if (upz && current.upazilaId && current.upazilaId !== upz.id) {
    next.unionMunicipality = '';
    next.unitId = undefined;
    next.postOfficeCode = '';
    next.postOfficeId = undefined;
  } else if (upz && shard && current.unionMunicipality) {
    const validUnit = findUnitInShard(shard, upz.id, current.unitId || current.unionMunicipality);
    if (!validUnit && shard.units.some((u) => u.upazilaId === upz.id)) {
      next.unionMunicipality = '';
      next.unitId = undefined;
    }
  }
  return next;
}

// ---------- Legacy Free-Text Profile Migration (Non-Destructive) ----------

export interface LegacyMigrationReport {
  migrated: StructuredAddressValue;
  matchedFields: string[];
  ambiguousOrUnmatched: string[];
}

/**
 * Resolves verifiable administrative IDs from legacy free-text profiles (e.g., saved school
 * profiles or old drafts) WITHOUT overwriting ambiguous or unverified text.
 */
export async function migrateLegacyAddress(
  legacy: Partial<StructuredAddressValue>,
  locale: AddressLocale = 'bn',
  fetcher: JsonFetcher = defaultJsonFetcher
): Promise<LegacyMigrationReport> {
  const index = await loadBdAddressIndex(fetcher);
  const migrated: StructuredAddressValue = {
    division: legacy.division || '',
    divisionId: legacy.divisionId,
    district: legacy.district || '',
    districtId: legacy.districtId,
    upazilaThana: legacy.upazilaThana || '',
    upazilaId: legacy.upazilaId,
    unionMunicipality: legacy.unionMunicipality || '',
    unitId: legacy.unitId,
    postOfficeCode: legacy.postOfficeCode || '',
    postOfficeId: legacy.postOfficeId,
    ward: legacy.ward || '',
    villageRoad: legacy.villageRoad || '',
    houseHolding: legacy.houseHolding || '',
  };

  const matchedFields: string[] = [];
  const ambiguousOrUnmatched: string[] = [];

  // 1. Division
  let div = migrated.divisionId
    ? index.divisions.find((d) => d.id === migrated.divisionId)
    : migrated.division
      ? findDivision(index, migrated.division)
      : undefined;

  if (div) {
    migrated.divisionId = div.id;
    matchedFields.push('division');
  } else if (migrated.division.trim()) {
    ambiguousOrUnmatched.push('division');
  }

  // 2. District
  const dist = migrated.districtId
    ? index.districts.find((d) => d.id === migrated.districtId)
    : migrated.district
      ? findDistrict(index, migrated.district, div?.id) || findDistrict(index, migrated.district)
      : undefined;

  if (dist) {
    migrated.districtId = dist.id;
    matchedFields.push('district');
    if (!div) {
      div = index.divisions.find((d) => d.id === dist.divisionId);
      if (div) {
        migrated.divisionId = div.id;
        if (!migrated.division.trim()) {
          migrated.division = formatPlaceLabel(div, locale);
        }
        matchedFields.push('division');
      }
    }
  } else if (migrated.district.trim()) {
    ambiguousOrUnmatched.push('district');
  }

  // 3. Upazila, Union, Post Office (only if district matched unambiguously!)
  if (dist) {
    const shard = await loadDistrictShard(dist.id, { fetcher });
    if (shard) {
      const upz = migrated.upazilaId
        ? shard.upazilas.find((u) => u.id === migrated.upazilaId)
        : migrated.upazilaThana
          ? findUpazilaInShard(shard, migrated.upazilaThana)
          : undefined;
      if (upz) {
        migrated.upazilaId = upz.id;
        matchedFields.push('upazilaThana');

        if (migrated.unionMunicipality.trim()) {
          const unit = findUnitInShard(shard, upz.id, migrated.unitId || migrated.unionMunicipality);
          if (unit) {
            migrated.unitId = unit.id;
            matchedFields.push('unionMunicipality');
          } else {
            ambiguousOrUnmatched.push('unionMunicipality');
          }
        }

        if (migrated.postOfficeCode.trim()) {
          const normPo = normalizePlaceQuery(migrated.postOfficeCode.replace(/\(\d{4}\)/g, ''));
          const codeMatch = migrated.postOfficeCode.match(/\b(\d{4})\b/)?.[1];
          const poCandidates = shard.postOffices.filter((po) => po.upazilaId === upz.id);
          const matchedPo = poCandidates.find(
            (po) =>
              (codeMatch && po.postcode === codeMatch && (!normPo || normalizePlaceQuery(po.nameBn) === normPo || normalizePlaceQuery(po.nameEn) === normPo)) ||
              (normPo && (normalizePlaceQuery(po.nameBn) === normPo || normalizePlaceQuery(po.nameEn) === normPo))
          );
          if (matchedPo) {
            migrated.postOfficeId = matchedPo.id;
            matchedFields.push('postOfficeCode');
          } else {
            ambiguousOrUnmatched.push('postOfficeCode');
          }
        }
      } else if (migrated.upazilaThana.trim()) {
        ambiguousOrUnmatched.push('upazilaThana');
      }
    }
  }

  return { migrated, matchedFields, ambiguousOrUnmatched };
}

// ---------- Active-Address GPS Resolution (Strict Precedence & Privacy Guards) ----------

export interface GpsAddressCandidate {
  divisionId: string;
  divisionBn: string;
  divisionEn: string;
  districtId: string;
  districtBn: string;
  districtEn: string;
  upazilaId?: string;
  upazilaBn?: string;
  upazilaEn?: string;
  distanceKm?: number;
}

export interface GpsResolutionOutcome {
  ok: boolean;
  origin: 'offline-centroid' | 'external-nominatim' | 'error';
  accuracyMeters?: number;
  weakAccuracy?: boolean;
  uncertainBoundary?: boolean;
  primary?: GpsAddressCandidate;
  candidates: GpsAddressCandidate[];
  errorCode?:
    | 'INSECURE_CONTEXT'
    | 'UNSUPPORTED'
    | 'PERMISSION_DENIED'
    | 'TIMEOUT'
    | 'POSITION_UNAVAILABLE'
    | 'OUTSIDE_BANGLADESH'
    | 'EXTERNAL_FAILED'
    | 'OFFLINE';
  messageEn: string;
  messageBn: string;
}

const BD_BOUNDS = { minLat: 20.45, maxLat: 26.75, minLng: 88.0, maxLng: 92.75 };

export function isInsideBangladeshBounds(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= BD_BOUNDS.minLat &&
    lat <= BD_BOUNDS.maxLat &&
    lng >= BD_BOUNDS.minLng &&
    lng <= BD_BOUNDS.maxLng
  );
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function resolveCoordinatesOffline(
  index: BdAddressIndex,
  lat: number,
  lng: number,
  accuracyMeters?: number
): GpsResolutionOutcome {
  if (!isInsideBangladeshBounds(lat, lng)) {
    return {
      ok: false,
      origin: 'error',
      accuracyMeters,
      candidates: [],
      errorCode: 'OUTSIDE_BANGLADESH',
      messageEn: 'Detected location appears outside Bangladesh. Please choose or type the address manually.',
      messageBn: 'শনাক্তকৃত অবস্থান বাংলাদেশের বাইরে মনে হচ্ছে। অনুগ্রহ করে ঠিকানাটি নিজে বেছে নিন বা লিখুন।',
    };
  }

  const ranked: GpsAddressCandidate[] = index.districts
    .map((dist) => {
      const div = index.divisions.find((d) => d.id === dist.divisionId)!;
      return {
        divisionId: div.id,
        divisionBn: div.nameBn,
        divisionEn: div.nameEn,
        districtId: dist.id,
        districtBn: dist.nameBn,
        districtEn: dist.nameEn,
        distanceKm: Number(haversineKm(lat, lng, dist.lat, dist.lng).toFixed(1)),
      };
    })
    .sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));

  const primary = ranked[0];
  const second = ranked[1];
  const weakAccuracy = typeof accuracyMeters === 'number' && accuracyMeters > 1500;
  const uncertainBoundary =
    Boolean(second && Math.abs((second.distanceKm ?? 0) - (primary.distanceKm ?? 0)) <= 14) ||
    weakAccuracy;

  return {
    ok: true,
    origin: 'offline-centroid',
    accuracyMeters,
    weakAccuracy,
    uncertainBoundary,
    primary,
    candidates: uncertainBoundary ? ranked.slice(0, 3) : [primary],
    messageEn: uncertainBoundary
      ? 'Near a district boundary (offline centroid estimate). Please select the correct district below.'
      : 'Suggested division and district offline. Please confirm and select upazila, union, and post office.',
    messageBn: uncertainBoundary
      ? 'অবস্থানটি জেলার সীমানার কাছাকাছি (অফলাইন আনুমানিক কেন্দ্রবিন্দু)। নিচ থেকে সঠিক জেলা বেছে নিন।'
      : 'অফলাইন হিসাব থেকে বিভাগ ও জেলা সাজেশন পাওয়া গেছে। উপজেলা, ইউনিয়ন ও ডাকঘর যাচাই করে নিন।',
  };
}

/**
 * Authorized external coordinate lookup via OpenStreetMap Nominatim — invoked ONLY
 * after explicit disclosure that coordinates (NEVER student names/IDs) are sent externally.
 * Maps response strictly back to verified dataset IDs.
 */
export async function resolveCoordinatesWithNominatim(
  index: BdAddressIndex,
  lat: number,
  lng: number,
  options?: { accuracyMeters?: number; fetchFn?: typeof fetch; shardFetcher?: JsonFetcher }
): Promise<GpsResolutionOutcome> {
  const accuracyMeters = options?.accuracyMeters;
  if (!isInsideBangladeshBounds(lat, lng)) {
    return resolveCoordinatesOffline(index, lat, lng, accuracyMeters);
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ...resolveCoordinatesOffline(index, lat, lng, accuracyMeters),
      errorCode: 'OFFLINE',
      messageEn: 'Device is offline. Showing offline district suggestion; manual entry remains available.',
      messageBn: 'ডিভাইস অফলাইনে আছে। অফলাইন জেলা সাজেশন দেখানো হচ্ছে; হাতে লেখার সুযোগ খোলা আছে।',
    };
  }

  const fetchFn = options?.fetchFn ?? fetch;
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat.toFixed(5)
    )}&lon=${encodeURIComponent(lng.toFixed(5))}&zoom=10&addressdetails=1&accept-language=bn,en`;
    const res = await fetchFn(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = (await res.json()) as { address?: Record<string, string | undefined> };
    const addr = payload.address || {};

    const rawDist = addr.state_district || addr.county || addr.city || '';
    const dist = findDistrict(index, rawDist);
    if (!dist) return resolveCoordinatesOffline(index, lat, lng, accuracyMeters);

    const div = index.divisions.find((d) => d.id === dist.divisionId)!;
    const shard = await loadDistrictShard(dist.id, { fetcher: options?.shardFetcher });
    const rawUpz = addr.county || addr.suburb || addr.town || addr.municipality || '';
    const upz = shard && rawUpz ? findUpazilaInShard(shard, rawUpz) : undefined;

    const primary: GpsAddressCandidate = {
      divisionId: div.id,
      divisionBn: div.nameBn,
      divisionEn: div.nameEn,
      districtId: dist.id,
      districtBn: dist.nameBn,
      districtEn: dist.nameEn,
      upazilaId: upz?.id,
      upazilaBn: upz?.nameBn,
      upazilaEn: upz?.nameEn,
    };

    return {
      ok: true,
      origin: 'external-nominatim',
      accuracyMeters,
      weakAccuracy: typeof accuracyMeters === 'number' && accuracyMeters > 1500,
      uncertainBoundary: false,
      primary,
      candidates: [primary],
      messageEn: 'Area matched to official Bangladesh administrative IDs. Please verify and complete remaining fields.',
      messageBn: 'প্রাপ্ত অবস্থান সরকারি প্রশাসনিক তালিকার সাথে মিলানো হয়েছে। বাকি ঘরগুলো যাচাই করে নিন।',
    };
  } catch {
    return {
      ...resolveCoordinatesOffline(index, lat, lng, accuracyMeters),
      messageEn: 'External lookup unavailable; showing offline district suggestion instead.',
      messageBn: 'অনলাইন লুকআপ পাওয়া যায়নি; অফলাইন জেলা সাজেশন দেখানো হচ্ছে।',
    };
  }
}

/**
 * Safe merge of GPS suggestion ONLY into empty, non-manually-edited fields of the ACTIVE address.
 * An existing saved address OR any manual edit ALWAYS wins even when GPS resolves late.
 */
export function mergeGpsCandidateSafely(
  current: StructuredAddressValue,
  candidate: GpsAddressCandidate,
  manuallyEditedFields: ReadonlySet<string>,
  locale: AddressLocale
): StructuredAddressValue {
  // If user already has a saved/typed district or edited division/district, NEVER override it
  const next = { ...current };
  if (!manuallyEditedFields.has('division') && !next.division.trim()) {
    next.division = locale === 'en' ? candidate.divisionEn : candidate.divisionBn;
    next.divisionId = candidate.divisionId;
  }
  if (!manuallyEditedFields.has('district') && !next.district.trim()) {
    // Only fill district if division is compatible
    if (!next.divisionId || next.divisionId === candidate.divisionId) {
      next.district = locale === 'en' ? candidate.districtEn : candidate.districtBn;
      next.districtId = candidate.districtId;
    }
  }
  if (
    candidate.upazilaId &&
    !manuallyEditedFields.has('upazilaThana') &&
    !next.upazilaThana.trim() &&
    (!next.districtId || next.districtId === candidate.districtId)
  ) {
    next.upazilaThana = locale === 'en' ? candidate.upazilaEn || '' : candidate.upazilaBn || '';
    next.upazilaId = candidate.upazilaId;
  }
  return next;
}
