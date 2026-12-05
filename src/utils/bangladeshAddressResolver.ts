/**
 * Decoupled Bangladesh Address Resolution & Geolocation Helper
 *
 * Strictly separated from the UI editor so lookups, parent-ID filtering,
 * offline centroid matching, optional consented external reverse-geocoding,
 * and race-condition/manual-edit guards can be independently tested.
 */

import {
  BD_DISTRICTS,
  BD_DIVISIONS,
  type BdDistrict,
  type BdDivision,
} from '../data/bangladeshAddressDataset';
import type { AddressFields } from '../data/admissionFormSchema';

export interface AddressSuggestionCandidate {
  divisionCode: string;
  divisionBn: string;
  divisionEn: string;
  districtCode: string;
  districtBn: string;
  districtEn: string;
  upazilaBn?: string;
  distanceKm?: number;
}

export interface AddressResolutionResult {
  ok: boolean;
  origin: 'offline-centroid' | 'external-nominatim' | 'error';
  accuracyMeters?: number;
  weakAccuracy?: boolean;
  uncertainBoundary?: boolean;
  primary?: AddressSuggestionCandidate;
  plausibleCandidates: AddressSuggestionCandidate[];
  errorCode?:
    | 'INSECURE_CONTEXT'
    | 'UNSUPPORTED'
    | 'PERMISSION_DENIED'
    | 'TIMEOUT'
    | 'POSITION_UNAVAILABLE'
    | 'OUTSIDE_BANGLADESH'
    | 'OFFLINE'
    | 'EXTERNAL_FAILED';
  messageEn: string;
  messageBn: string;
}

export type PermissionQueryState = 'granted' | 'prompt' | 'denied' | 'unsupported';

// Bangladesh approximate geographic bounds
const BD_BOUNDS = {
  minLat: 20.45,
  maxLat: 26.75,
  minLng: 88.0,
  maxLng: 92.75,
};

export function isCoordinateInBangladesh(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  return (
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

// ---------- Stable Parent-ID Hierarchy Helpers ----------

export function findDivisionByName(name: string): BdDivision | undefined {
  const norm = name.trim().toLowerCase();
  if (!norm) return undefined;
  return BD_DIVISIONS.find(
    (d) =>
      d.nameBn === name.trim() ||
      d.nameEn.toLowerCase() === norm ||
      d.code === norm
  );
}

export function findDistrictByName(name: string, divisionCode?: string): BdDistrict | undefined {
  const norm = name.trim().toLowerCase();
  if (!norm) return undefined;
  const pool = divisionCode
    ? BD_DISTRICTS.filter((d) => d.divisionCode === divisionCode)
    : BD_DISTRICTS;
  return pool.find(
    (d) =>
      d.nameBn === name.trim() ||
      d.nameEn.toLowerCase() === norm ||
      d.nameEn.toLowerCase().replace(/[^a-z]/g, '') === norm.replace(/[^a-z]/g, '')
  );
}

export function getDistrictsByDivision(divisionNameOrCode: string): BdDistrict[] {
  const div = findDivisionByName(divisionNameOrCode);
  if (!div) return BD_DISTRICTS;
  return BD_DISTRICTS.filter((d) => d.divisionCode === div.code);
}

export function getUpazilasByDistrict(
  districtName: string,
  divisionNameOrCode?: string
): Array<{ nameBn: string; nameEn: string }> {
  const div = divisionNameOrCode ? findDivisionByName(divisionNameOrCode) : undefined;
  const dist = findDistrictByName(districtName, div?.code);
  return dist ? dist.upazilas : [];
}

/**
 * Changing a parent administrative level clears ONLY incompatible descendants.
 * Keeps house/holding, village/road, ward, and post office/postcode intact unless
 * administrative hierarchy conflicts.
 */
export function applyDivisionChange(current: AddressFields, nextDivisionBn: string): AddressFields {
  const div = findDivisionByName(nextDivisionBn);
  const next: AddressFields = { ...current, division: nextDivisionBn };
  if (div && current.district) {
    const validDistrict = findDistrictByName(current.district, div.code);
    if (!validDistrict) {
      next.district = '';
      next.upazilaThana = '';
      next.unionMunicipality = '';
    }
  }
  return next;
}

export function applyDistrictChange(current: AddressFields, nextDistrictBn: string): AddressFields {
  const dist = findDistrictByName(nextDistrictBn);
  const next: AddressFields = { ...current, district: nextDistrictBn };
  if (dist) {
    const parentDiv = BD_DIVISIONS.find((d) => d.code === dist.divisionCode);
    if (parentDiv) {
      next.division = parentDiv.nameBn;
    }
    if (current.upazilaThana) {
      const stillValid = dist.upazilas.some(
        (u) =>
          u.nameBn === current.upazilaThana.trim() ||
          u.nameEn.toLowerCase() === current.upazilaThana.trim().toLowerCase()
      );
      if (!stillValid) {
        next.upazilaThana = '';
        next.unionMunicipality = '';
      }
    }
  }
  return next;
}

// ---------- Offline Centroid Matching (Zero External Network Calls) ----------

export function resolveOfflineCoordinate(
  lat: number,
  lng: number,
  accuracyMeters?: number
): AddressResolutionResult {
  if (!isCoordinateInBangladesh(lat, lng)) {
    return {
      ok: false,
      origin: 'error',
      accuracyMeters,
      plausibleCandidates: [],
      errorCode: 'OUTSIDE_BANGLADESH',
      messageEn:
        'Detected coordinates appear to be outside Bangladesh. Please select or type the address manually.',
      messageBn:
        'শনাক্তকৃত অবস্থান বাংলাদেশের বাইরে মনে হচ্ছে। অনুগ্রহ করে ঠিকানাটি নিজে নির্বাচন বা টাইপ করুন।',
    };
  }

  const ranked = BD_DISTRICTS.map((dist) => {
    const div = BD_DIVISIONS.find((d) => d.code === dist.divisionCode)!;
    const distanceKm = Number(haversineKm(lat, lng, dist.lat, dist.lng).toFixed(1));
    return {
      divisionCode: div.code,
      divisionBn: div.nameBn,
      divisionEn: div.nameEn,
      districtCode: dist.code,
      districtBn: dist.nameBn,
      districtEn: dist.nameEn,
      distanceKm,
    };
  }).sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));

  const primary = ranked[0];
  const second = ranked[1];
  const weakAccuracy = typeof accuracyMeters === 'number' && accuracyMeters > 1500;
  const uncertainBoundary =
    Boolean(second && Math.abs((second.distanceKm ?? 0) - (primary.distanceKm ?? 0)) <= 12) ||
    weakAccuracy;

  const plausibleCandidates = uncertainBoundary ? ranked.slice(0, 3) : [primary];

  return {
    ok: true,
    origin: 'offline-centroid',
    accuracyMeters,
    weakAccuracy,
    uncertainBoundary,
    primary,
    plausibleCandidates,
    messageEn: weakAccuracy
      ? `Weak GPS accuracy (~${Math.round(accuracyMeters!)} m). Suggested nearest district offline — verify or edit before printing.`
      : uncertainBoundary
        ? `Near a district border (offline centroid estimate). Choose the correct district below and enter upazila/village manually.`
        : `Suggested district from offline BBS centroid snapshot. Verify upazila, union, village and postcode manually.`,
    messageBn: weakAccuracy
      ? `জিপিএস নির্ভুলতা কম (প্রায় ${Math.round(accuracyMeters!)} মিটার)। অফলাইন নিকটতম জেলা সাজেশন দেওয়া হয়েছে — প্রিন্টের আগে যাচাই বা সংশোধন করুন।`
      : uncertainBoundary
        ? `অবস্থানটি জেলার সীমানার কাছাকাছি (অফলাইন আনুমানিক কেন্দ্রবিন্দু)। নিচ থেকে সঠিক জেলা বেছে নিন এবং উপজেলা/গ্রাম নিজে লিখুন।`
        : `অফলাইন বিবিএস জেলা কেন্দ্রবিন্দু থেকে সাজেশন পাওয়া গেছে। উপজেলা, ইউনিয়ন, গ্রাম ও পোস্টকোড নিজে যাচাই করে লিখুন।`,
  };
}

// ---------- Optional User-Consented External Reverse Geocoder ----------

/**
 * Only invoked AFTER explicit user confirmation disclosing that coordinates will be sent
 * to OpenStreetMap Nominatim (no private API keys in browser). Maps the response back to
 * verified official BBS division/district IDs and never fabricates house/holding or village.
 */
export async function resolveWithConsentedNominatim(
  lat: number,
  lng: number,
  accuracyMeters?: number,
  fetchFn: typeof fetch = fetch
): Promise<AddressResolutionResult> {
  if (!isCoordinateInBangladesh(lat, lng)) {
    return resolveOfflineCoordinate(lat, lng, accuracyMeters);
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ...resolveOfflineCoordinate(lat, lng, accuracyMeters),
      errorCode: 'OFFLINE',
      messageEn: 'Device is offline; using offline BBS district suggestion instead.',
      messageBn: 'ডিভাইস অফলাইনে আছে; অফলাইন বিবিএস জেলা সাজেশন দেখানো হচ্ছে।',
    };
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat.toFixed(5)
    )}&lon=${encodeURIComponent(lng.toFixed(5))}&zoom=10&addressdetails=1&accept-language=bn,en`;
    const res = await fetchFn(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const payload = (await res.json()) as {
      address?: Record<string, string | undefined>;
    };
    const addr = payload.address ?? {};
    const rawDistrict = addr.state_district || addr.county || addr.city || '';
    const rawUpazila = addr.county || addr.suburb || addr.town || addr.municipality || '';

    // Map back to verified BBS district/division
    const cleanedDist = rawDistrict.replace(/\s*(District|জেলা|Zila)\s*/gi, '').trim();
    const matchedDist = findDistrictByName(cleanedDist);
    const offlineFallback = resolveOfflineCoordinate(lat, lng, accuracyMeters);

    if (!matchedDist) {
      return offlineFallback;
    }

    const parentDiv = BD_DIVISIONS.find((d) => d.code === matchedDist.divisionCode)!;
    const cleanedUpazila = rawUpazila.replace(/\s*(Upazila|উপজেলা|Thana|থানা)\s*/gi, '').trim();
    const matchedUpazila = matchedDist.upazilas.find(
      (u) =>
        u.nameBn === cleanedUpazila ||
        u.nameEn.toLowerCase() === cleanedUpazila.toLowerCase()
    );

    const primary: AddressSuggestionCandidate = {
      divisionCode: parentDiv.code,
      divisionBn: parentDiv.nameBn,
      divisionEn: parentDiv.nameEn,
      districtCode: matchedDist.code,
      districtBn: matchedDist.nameBn,
      districtEn: matchedDist.nameEn,
      upazilaBn: matchedUpazila?.nameBn,
    };

    return {
      ok: true,
      origin: 'external-nominatim',
      accuracyMeters,
      weakAccuracy: typeof accuracyMeters === 'number' && accuracyMeters > 1500,
      uncertainBoundary: false,
      primary,
      plausibleCandidates: [primary],
      messageEn:
        'Suggested area via OpenStreetMap Nominatim mapped to official BBS codes. Please verify and complete village/postcode manually.',
      messageBn:
        'OpenStreetMap Nominatim থেকে প্রাপ্ত এলাকা বিবিএস কোডের সাথে মিলিয়ে দেখানো হলো। গ্রাম/পোস্টকোড নিজে যাচাই করে লিখুন।',
    };
  } catch {
    const fallback = resolveOfflineCoordinate(lat, lng, accuracyMeters);
    return {
      ...fallback,
      messageEn:
        'External lookup unavailable; showing offline BBS district suggestion instead. You can edit any field manually.',
      messageBn:
        'অনলাইন লোকেশন লুকআপ পাওয়া যায়নি; অফলাইন বিবিএস জেলা সাজেশন দেখানো হচ্ছে। যেকোনো ঘর নিজে এডিট করতে পারবেন।',
    };
  }
}

// ---------- Safe Browser Geolocation Query & Guarded Merge ----------

export async function queryGeolocationPermission(): Promise<PermissionQueryState> {
  if (typeof navigator === 'undefined') return 'unsupported';
  if (!navigator.permissions || typeof navigator.permissions.query !== 'function') {
    return 'unsupported';
  }
  try {
    const status = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
    if (status.state === 'granted' || status.state === 'prompt' || status.state === 'denied') {
      return status.state;
    }
    return 'unsupported';
  } catch {
    return 'unsupported';
  }
}

export interface BrowserGeolocationFix {
  ok: boolean;
  lat?: number;
  lng?: number;
  accuracyMeters?: number;
  errorCode?: AddressResolutionResult['errorCode'];
  messageEn?: string;
  messageBn?: string;
}

export function requestBrowserCoordinates(timeoutMs = 10000): Promise<BrowserGeolocationFix> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      resolve({
        ok: false,
        errorCode: 'INSECURE_CONTEXT',
        messageEn: 'Location access requires HTTPS. Please enter the address manually.',
        messageBn: 'অবস্থান জানতে HTTPS সংযোগ প্রয়োজন। অনুগ্রহ করে ঠিকানাটি নিজে লিখুন।',
      });
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({
        ok: false,
        errorCode: 'UNSUPPORTED',
        messageEn: 'This browser does not support geolocation. Please enter the address manually.',
        messageBn: 'এই ব্রাউজারে লোকেশন সুবিধা নেই। অনুগ্রহ করে ঠিকানাটি নিজে লিখুন।',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          ok: true,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyMeters: pos.coords.accuracy,
        });
      },
      (err) => {
        if (err.code === 1) {
          resolve({
            ok: false,
            errorCode: 'PERMISSION_DENIED',
            messageEn: 'Location permission was denied. You can select or type your address manually.',
            messageBn: 'লোকেশন অনুমতি দেওয়া হয়নি। আপনি নিজেই ঠিকানা নির্বাচন বা টাইপ করতে পারবেন।',
          });
        } else if (err.code === 3) {
          resolve({
            ok: false,
            errorCode: 'TIMEOUT',
            messageEn: 'Location request timed out. Please retry or enter the address manually.',
            messageBn: 'অবস্থান নির্ণয়ে সময় শেষ হয়ে গেছে। আবার চেষ্টা করুন অথবা নিজে ঠিকানা লিখুন।',
          });
        } else {
          resolve({
            ok: false,
            errorCode: 'POSITION_UNAVAILABLE',
            messageEn: 'Location could not be determined. Please enter the address manually.',
            messageBn: 'অবস্থান শনাক্ত করা যায়নি। অনুগ্রহ করে ঠিকানা নিজে লিখুন।',
          });
        }
      },
      {
        enableHighAccuracy: false,
        timeout: timeoutMs,
        maximumAge: 60000,
      }
    );
  });
}

/**
 * Safely merges a suggested administrative area ONLY into unedited/empty Present Address fields.
 * NEVER touches permanentAddress, houseHolding, villageRoad, ward, or postOfficeCode.
 */
export function mergeSuggestionIntoPresentAddress(
  currentPresent: AddressFields,
  candidate: AddressSuggestionCandidate,
  manuallyEditedFields: Set<keyof AddressFields>
): AddressFields {
  const next = { ...currentPresent };
  if (!manuallyEditedFields.has('division') && !next.division.trim()) {
    next.division = candidate.divisionBn;
  }
  if (!manuallyEditedFields.has('district') && !next.district.trim()) {
    next.district = candidate.districtBn;
  }
  if (candidate.upazilaBn && !manuallyEditedFields.has('upazilaThana') && !next.upazilaThana.trim()) {
    next.upazilaThana = candidate.upazilaBn;
  }
  return next;
}
