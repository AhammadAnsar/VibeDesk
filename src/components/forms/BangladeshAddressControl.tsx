/**
 * Reusable Accessible Bangladesh Cascading Address Control
 *
 * Shared across AdmissionFormView (Institution, Permanent, Present),
 * UpobrittiFormView (Permanent, Present, Academic), and other tools.
 *
 * Guarantees:
 * - Lazy-loads versioned Bangladesh address shards via bangladeshAddressService.
 * - Supports full 5-level cascade (Division -> District -> Upazila/Thana -> Union/Urban Unit -> Post Office)
 *   AND compact subsets (e.g., Institution: District/Upazila/Post Office; Academic: Division/District/Upazila)
 *   without inventing extra inputs.
 * - Searchable by Bangla, English, and historical spelling aliases (Comilla, Chittagong, Jessore, etc.).
 * - Explicit "উপজেলার ডাকঘর" / "Upazila Post Office" distinction for upazila-scoped post offices;
 *   urban metro thanas show City Wards/Pourashava without inventing a rural union.
 * - Manual entry / override always available on every level, including offline.
 * - Optional active-address-only GPS helper: auto-attempts once if permission already granted on
 *   an empty active address; shows localized button with purpose label when prompt; discloses
 *   external Nominatim coordinate lookup before use; saved address or manual edit ALWAYS wins.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Loader2, AlertCircle, CheckCircle2, Globe } from 'lucide-react';
import {
  type AddressLocale,
  type BdAddressIndex,
  type BdDistrictShard,
  type GpsAddressCandidate,
  type GpsResolutionOutcome,
  type StructuredAddressValue,
  cascadeDistrictChange,
  cascadeDivisionChange,
  cascadeUpazilaChange,
  findDistrict,
  findDivision,
  findUnitInShard,
  findUpazilaInShard,
  formatPlaceLabel,
  formatPostOfficeValue,
  getDistrictsForDivision,
  getPostOfficesForSelection,
  getUnitsForUpazila,
  loadBdAddressIndex,
  loadDistrictShard,
  mergeGpsCandidateSafely,
  resolveCoordinatesOffline,
  resolveCoordinatesWithNominatim,
} from '../../utils/bangladeshAddressService';
import {
  queryGeolocationPermission,
  requestBrowserCoordinates,
  type PermissionQueryState,
} from '../../utils/bangladeshAddressResolver';

export type AddressControlField =
  | 'division'
  | 'district'
  | 'upazilaThana'
  | 'unionMunicipality'
  | 'postOfficeCode'
  | 'ward'
  | 'villageRoad'
  | 'houseHolding';

export interface BangladeshAddressControlProps {
  idPrefix: string;
  locale: AddressLocale;
  value: StructuredAddressValue;
  onChange: (next: StructuredAddressValue) => void;
  /** Which fields to render; defaults to full Bangladesh address */
  fields?: AddressControlField[];
  /** Enable active-address GPS detection helper */
  enableGps?: boolean;
  /** Human-readable purpose label for GPS (e.g., "বর্তমান ঠিকানা" / "Present Address") */
  gpsPurposeLabel?: string;
  disabled?: boolean;
  compactGrid?: boolean;
}

const DEFAULT_FIELDS: AddressControlField[] = [
  'division',
  'district',
  'upazilaThana',
  'unionMunicipality',
  'postOfficeCode',
  'ward',
  'villageRoad',
  'houseHolding',
];

const INPUT_CLASS =
  'w-full min-h-[44px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#075F53]/25 focus:border-[#075F53] disabled:bg-slate-100 disabled:text-slate-500';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-700 mb-1';

export const BangladeshAddressControl: React.FC<BangladeshAddressControlProps> = ({
  idPrefix,
  locale,
  value,
  onChange,
  fields = DEFAULT_FIELDS,
  enableGps = false,
  gpsPurposeLabel,
  disabled = false,
  compactGrid = false,
}) => {
  const isBn = locale === 'bn';
  const [index, setIndex] = useState<BdAddressIndex | null>(null);
  const [shard, setShard] = useState<BdDistrictShard | null>(null);
  const [shardLoading, setShardLoading] = useState(false);

  // Track fields manually edited by the user so late GPS responses NEVER overwrite them
  const manuallyEditedRef = useRef<Set<string>>(new Set());
  const latestValueRef = useRef<StructuredAddressValue>(value);
  latestValueRef.current = value;

  // Monotonic sequence token to cancel / ignore out-of-order shard or GPS responses
  const shardSeqRef = useRef(0);
  const gpsAutoAttemptedRef = useRef(false);

  // GPS UI state
  const [gpsPermission, setGpsPermission] = useState<PermissionQueryState>('prompt');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsOutcome, setGpsOutcome] = useState<GpsResolutionOutcome | null>(null);
  const [showExternalConsent, setShowExternalConsent] = useState(false);
  const [pendingCoords, setPendingCoords] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);

  // Load versioned nationwide index lazily on mount
  useEffect(() => {
    let active = true;
    loadBdAddressIndex()
      .then((idx) => {
        if (active) setIndex(idx);
      })
      .catch(() => {
        // Offline / fetch failure keeps manual inputs 100% usable
      });
    return () => {
      active = false;
    };
  }, []);

  // Resolve active division & district records
  const activeDivision = useMemo(() => {
    if (!index) return undefined;
    if (value.divisionId) return index.divisions.find((d) => d.id === value.divisionId);
    return value.division ? findDivision(index, value.division) : undefined;
  }, [index, value.divisionId, value.division]);

  const districtOptions = useMemo(() => {
    if (!index) return [];
    return getDistrictsForDivision(index, activeDivision?.id);
  }, [index, activeDivision?.id]);

  const activeDistrict = useMemo(() => {
    if (!index) return undefined;
    if (value.districtId) return index.districts.find((d) => d.id === value.districtId);
    return value.district ? findDistrict(index, value.district, activeDivision?.id) : undefined;
  }, [index, value.districtId, value.district, activeDivision?.id]);

  // Lazy-load district shard when activeDistrict changes; cancel stale responses!
  useEffect(() => {
    if (!activeDistrict?.id) {
      setShard(null);
      setShardLoading(false);
      return;
    }
    const seq = ++shardSeqRef.current;
    const controller = new AbortController();
    setShardLoading(true);
    loadDistrictShard(activeDistrict.id, { signal: controller.signal })
      .then((loaded) => {
        if (seq !== shardSeqRef.current) return;
        setShard(loaded);
        setShardLoading(false);
      })
      .catch(() => {
        if (seq !== shardSeqRef.current) return;
        setShard(null);
        setShardLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [activeDistrict?.id]);

  const upazilaOptions = useMemo(() => {
    if (!shard || !activeDistrict || shard.districtId !== activeDistrict.id) return [];
    return shard.upazilas;
  }, [shard, activeDistrict]);

  const activeUpazila = useMemo(() => {
    if (!shard || !activeDistrict || shard.districtId !== activeDistrict.id) return undefined;
    if (value.upazilaId) return shard.upazilas.find((u) => u.id === value.upazilaId);
    return value.upazilaThana ? findUpazilaInShard(shard, value.upazilaThana) : undefined;
  }, [shard, activeDistrict, value.upazilaId, value.upazilaThana]);

  const unitOptions = useMemo(() => {
    if (!shard || !activeUpazila) return [];
    return getUnitsForUpazila(shard, activeUpazila.id);
  }, [shard, activeUpazila]);

  const activeUnit = useMemo(() => {
    if (!shard || !activeUpazila) return undefined;
    if (value.unitId) return unitOptions.find((u) => u.id === value.unitId);
    return value.unionMunicipality
      ? findUnitInShard(shard, activeUpazila.id, value.unionMunicipality)
      : undefined;
  }, [shard, activeUpazila, unitOptions, value.unitId, value.unionMunicipality]);

  const postOfficeLookup = useMemo(() => {
    if (!shard || !activeUpazila) {
      return { unitMatched: [], upazilaLevel: [], hasAnyVerified: false };
    }
    return getPostOfficesForSelection(shard, activeUpazila.id, activeUnit?.id);
  }, [shard, activeUpazila, activeUnit?.id]);

  // Check geolocation permission & auto-attempt ONCE when already granted on empty active address
  useEffect(() => {
    if (!enableGps || disabled) return;
    let active = true;
    queryGeolocationPermission().then((state) => {
      if (!active) return;
      setGpsPermission(state);
      const isEmpty = !latestValueRef.current.division.trim() && !latestValueRef.current.district.trim();
      if (state === 'granted' && isEmpty && !gpsAutoAttemptedRef.current && index) {
        gpsAutoAttemptedRef.current = true;
        void runGpsDetection(false);
      }
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enableGps, disabled, index]);

  const applyCandidate = (candidate: GpsAddressCandidate, allowReplaceEmptyOnly: boolean) => {
    const current = latestValueRef.current;
    if (allowReplaceEmptyOnly) {
      const merged = mergeGpsCandidateSafely(current, candidate, manuallyEditedRef.current, locale);
      onChange(merged);
    } else {
      // Explicit user click on a disambiguation candidate
      onChange({
        ...current,
        division: locale === 'en' ? candidate.divisionEn : candidate.divisionBn,
        divisionId: candidate.divisionId,
        district: locale === 'en' ? candidate.districtEn : candidate.districtBn,
        districtId: candidate.districtId,
        upazilaThana: candidate.upazilaId
          ? locale === 'en'
            ? candidate.upazilaEn || ''
            : candidate.upazilaBn || ''
          : current.districtId === candidate.districtId
            ? current.upazilaThana
            : '',
        upazilaId: candidate.upazilaId ?? (current.districtId === candidate.districtId ? current.upazilaId : undefined),
      });
    }
  };

  const runGpsDetection = async (userInitiated: boolean) => {
    if (!index) return;
    setGpsLoading(true);
    setShowExternalConsent(false);
    const fix = await requestBrowserCoordinates(10000);
    if (!fix.ok || typeof fix.lat !== 'number' || typeof fix.lng !== 'number') {
      setGpsLoading(false);
      setGpsOutcome({
        ok: false,
        origin: 'error',
        candidates: [],
        errorCode: fix.errorCode,
        messageEn: fix.messageEn || 'Location could not be determined.',
        messageBn: fix.messageBn || 'অবস্থান শনাক্ত করা যায়নি।',
      });
      return;
    }

    const offline = resolveCoordinatesOffline(index, fix.lat, fix.lng, fix.accuracyMeters);
    setPendingCoords({ lat: fix.lat, lng: fix.lng, accuracy: fix.accuracyMeters });
    setGpsOutcome(offline);
    setGpsLoading(false);

    // Fill ONLY confident, empty, non-manually-edited fields (saved address or manual edit always wins!)
    if (offline.ok && offline.primary && !offline.uncertainBoundary) {
      applyCandidate(offline.primary, true);
    } else if (userInitiated && offline.ok && offline.primary && offline.candidates.length === 1) {
      applyCandidate(offline.primary, true);
    }
  };

  const runConsentedExternalLookup = async () => {
    if (!index || !pendingCoords) return;
    setGpsLoading(true);
    setShowExternalConsent(false);
    const res = await resolveCoordinatesWithNominatim(
      index,
      pendingCoords.lat,
      pendingCoords.lng,
      { accuracyMeters: pendingCoords.accuracy }
    );
    // Clear raw coordinates from state immediately after lookup (privacy rule)
    setPendingCoords(null);
    setGpsOutcome(res);
    setGpsLoading(false);
    if (res.ok && res.primary && !res.uncertainBoundary) {
      applyCandidate(res.primary, true);
    }
  };

  const hasField = (f: AddressControlField) => fields.includes(f);

  const handleDivisionChange = (raw: string) => {
    manuallyEditedRef.current.add('division');
    if (!index) {
      onChange({ ...value, division: raw, divisionId: undefined });
      return;
    }
    onChange(cascadeDivisionChange(index, value, raw, locale));
  };

  const handleDistrictChange = (raw: string) => {
    manuallyEditedRef.current.add('district');
    if (!index) {
      onChange({ ...value, district: raw, districtId: undefined });
      return;
    }
    onChange(cascadeDistrictChange(index, value, raw, locale, shard));
  };

  const handleUpazilaChange = (raw: string) => {
    manuallyEditedRef.current.add('upazilaThana');
    onChange(cascadeUpazilaChange(shard, value, raw, locale));
  };

  const handleUnitChange = (raw: string) => {
    manuallyEditedRef.current.add('unionMunicipality');
    const matched = shard && activeUpazila ? findUnitInShard(shard, activeUpazila.id, raw) : undefined;
    onChange({
      ...value,
      unionMunicipality: matched ? formatPlaceLabel(matched, locale) : raw,
      unitId: matched?.id,
    });
  };

  const handlePostOfficeChange = (raw: string) => {
    manuallyEditedRef.current.add('postOfficeCode');
    const allPos = [...postOfficeLookup.unitMatched, ...postOfficeLookup.upazilaLevel];
    const matched = allPos.find(
      (po) => formatPostOfficeValue(po, locale) === raw || po.id === raw
    );
    onChange({
      ...value,
      postOfficeCode: matched ? formatPostOfficeValue(matched, locale) : raw,
      postOfficeId: matched?.id,
    });
  };

  const unitLabel = activeUpazila?.areaType === 'metro_thana'
    ? isBn
      ? 'সিটি কর্পোরেশন / ওয়ার্ড (শহুরে এলাকা)'
      : 'City Corporation / Ward (Urban)'
    : isBn
      ? 'ইউনিয়ন / পৌরসভা'
      : 'Union / Pourashava';

  return (
    <div className="space-y-3">
      {/* Optional active-address GPS helper */}
      {enableGps && !disabled && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-600">
              <span className="font-semibold text-slate-800">
                {gpsPurposeLabel || (isBn ? 'সক্রিয় ঠিকানা' : 'Active Address')}
              </span>
              {' — '}
              {isBn
                ? 'ঐচ্ছিক অবস্থান সহায়তা (ম্যানুয়াল এন্ট্রি সবসময় চালু থাকে)'
                : 'Optional location helper (manual entry always available)'}
            </div>
            <button
              type="button"
              onClick={() => void runGpsDetection(true)}
              disabled={gpsLoading}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-[#075F53]/30 bg-white text-xs font-semibold text-[#075F53] hover:bg-[#075F53]/5 disabled:opacity-60"
            >
              {gpsLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <MapPin className="w-3.5 h-3.5" />
              )}
              <span>
                {gpsLoading
                  ? isBn
                    ? 'অবস্থান খোঁজা হচ্ছে...'
                    : 'Detecting...'
                  : isBn
                    ? `${gpsPurposeLabel || 'এই ঠিকানা'}র জন্য অবস্থান দিন`
                    : `Use current location for ${gpsPurposeLabel || 'this address'}`}
              </span>
            </button>
          </div>

          {gpsPermission === 'denied' && !gpsOutcome && (
            <p className="text-[11px] text-amber-800 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isBn
                  ? 'ব্রাউজারে লোকেশন অনুমতি বন্ধ আছে। নিচে থেকে নিজে ঠিকানা বেছে নিন বা লিখুন।'
                  : 'Browser location permission is blocked. Select or type the address manually below.'}
              </span>
            </p>
          )}

          {gpsOutcome && (
            <div
              className={`rounded-md px-3 py-2 text-xs space-y-2 ${
                gpsOutcome.ok
                  ? 'bg-emerald-50/80 border border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border border-amber-200 text-amber-900'
              }`}
            >
              <div className="flex items-start gap-1.5">
                {gpsOutcome.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                )}
                <span>{isBn ? gpsOutcome.messageBn : gpsOutcome.messageEn}</span>
              </div>

              {gpsOutcome.ok && gpsOutcome.candidates.length > 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {gpsOutcome.candidates.map((cand) => (
                    <button
                      key={cand.districtId}
                      type="button"
                      onClick={() => applyCandidate(cand, false)}
                      className="px-2.5 py-1 rounded-md border border-emerald-300 bg-white text-xs font-medium text-emerald-900 hover:bg-emerald-100"
                    >
                      {isBn
                        ? `${cand.districtBn}, ${cand.divisionBn}`
                        : `${cand.districtEn}, ${cand.divisionEn}`}
                      {typeof cand.distanceKm === 'number' ? ` (~${cand.distanceKm} km)` : ''}
                    </button>
                  ))}
                </div>
              )}

              {gpsOutcome.origin === 'offline-centroid' && pendingCoords && !showExternalConsent && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowExternalConsent(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#075F53] underline underline-offset-2"
                  >
                    <Globe className="w-3 h-3" />
                    <span>
                      {isBn
                        ? 'উপজেলা মিলানোর জন্য অনলাইন ম্যাপ লুকআপ ব্যবহার করুন (অনুমতি সাপেক্ষে)'
                        : 'Refine upazila via online map lookup (requires consent)'}
                    </span>
                  </button>
                </div>
              )}

              {showExternalConsent && pendingCoords && (
                <div className="rounded border border-slate-300 bg-white p-2.5 text-[11px] text-slate-700 space-y-2">
                  <p>
                    {isBn
                      ? 'এতে কেবল আপনার বর্তমান অবস্থানের অক্ষাংশ/দ্রাঘিমাংশ OpenStreetMap Nominatim-এ পাঠানো হবে। শিক্ষার্থীর নাম, জন্ম নিবন্ধন বা কোনো ব্যক্তিগত তথ্য পাঠানো হয় না এবং কাঁচা GPS স্থানাঙ্ক সংরক্ষণ করা হয় না।'
                      : 'Only your approximate coordinates will be sent to OpenStreetMap Nominatim to look up the upazila. No student name, ID, or personal data is sent, and raw GPS coordinates are never stored.'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void runConsentedExternalLookup()}
                      className="px-2.5 py-1 rounded bg-[#075F53] text-white font-semibold"
                    >
                      {isBn ? 'সম্মতি দিচ্ছি, লুকআপ করুন' : 'I consent — look up area'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowExternalConsent(false);
                        setPendingCoords(null);
                      }}
                      className="px-2.5 py-1 rounded border border-slate-300 text-slate-700"
                    >
                      {isBn ? 'বাতিল' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Cascading fields — single column on mobile, multi-column on sm+ */}
      <div
        className={`grid grid-cols-1 ${
          compactGrid ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'
        } gap-3`}
      >
        {/* 1. Division */}
        {hasField('division') && (
          <div>
            <label htmlFor={`${idPrefix}-division`} className={LABEL_CLASS}>
              {isBn ? 'বিভাগ' : 'Division'}
            </label>
            <input
              id={`${idPrefix}-division`}
              list={`${idPrefix}-division-list`}
              type="text"
              value={value.division}
              disabled={disabled}
              onChange={(e) => handleDivisionChange(e.target.value)}
              placeholder={isBn ? 'বিভাগ নির্বাচন বা খুঁজুন' : 'Select or search division'}
              className={INPUT_CLASS}
            />
            <datalist id={`${idPrefix}-division-list`}>
              {(index?.divisions || []).map((div) => (
                <option
                  key={div.id}
                  value={formatPlaceLabel(div, locale)}
                  label={`${div.nameBn} — ${div.nameEn}`}
                />
              ))}
            </datalist>
          </div>
        )}

        {/* 2. District */}
        {hasField('district') && (
          <div>
            <label htmlFor={`${idPrefix}-district`} className={LABEL_CLASS}>
              {isBn ? 'জেলা' : 'District'}
            </label>
            <input
              id={`${idPrefix}-district`}
              list={`${idPrefix}-district-list`}
              type="text"
              value={value.district}
              disabled={disabled}
              onChange={(e) => handleDistrictChange(e.target.value)}
              placeholder={
                activeDivision
                  ? isBn
                    ? `${activeDivision.nameBn} বিভাগের জেলা`
                    : `District in ${activeDivision.nameEn}`
                  : isBn
                    ? 'জেলা নির্বাচন বা খুঁজুন (যেমন: কুমিল্লা / Comilla)'
                    : 'Select or search district (e.g. Cumilla / Comilla)'
              }
              className={INPUT_CLASS}
            />
            <datalist id={`${idPrefix}-district-list`}>
              {districtOptions.map((dist) => (
                <option
                  key={dist.id}
                  value={formatPlaceLabel(dist, locale)}
                  label={`${dist.nameBn} — ${dist.nameEn}${dist.aliases.length ? ` (${dist.aliases[0]})` : ''}`}
                />
              ))}
            </datalist>
          </div>
        )}

        {/* 3. Upazila / Metropolitan Thana */}
        {hasField('upazilaThana') && (
          <div>
            <label htmlFor={`${idPrefix}-upazila`} className={LABEL_CLASS}>
              {isBn ? 'উপজেলা / থানা' : 'Upazila / Thana'}
              {shardLoading && (
                <span className="ml-1.5 text-[10px] font-normal text-slate-500">
                  {isBn ? '(লোড হচ্ছে...)' : '(loading...)'}
                </span>
              )}
            </label>
            <input
              id={`${idPrefix}-upazila`}
              list={`${idPrefix}-upazila-list`}
              type="text"
              value={value.upazilaThana}
              disabled={disabled}
              onChange={(e) => handleUpazilaChange(e.target.value)}
              placeholder={
                activeDistrict
                  ? isBn
                    ? `${activeDistrict.nameBn} জেলার উপজেলা/থানা`
                    : `Upazila/Thana in ${activeDistrict.nameEn}`
                  : isBn
                    ? 'প্রথমে জেলা বেছে নিন বা লিখুন'
                    : 'Pick district first or type'
              }
              className={INPUT_CLASS}
            />
            <datalist id={`${idPrefix}-upazila-list`}>
              {upazilaOptions.map((upz) => (
                <option
                  key={upz.id}
                  value={formatPlaceLabel(upz, locale)}
                  label={`${upz.nameBn} — ${upz.nameEn}${
                    upz.areaType === 'metro_thana'
                      ? isBn
                        ? ' (মেট্রো থানা)'
                        : ' (Metro Thana)'
                      : ''
                  }`}
                />
              ))}
            </datalist>
          </div>
        )}

        {/* 4. Union / Pourashava / City Ward */}
        {hasField('unionMunicipality') && (
          <div>
            <label htmlFor={`${idPrefix}-union`} className={LABEL_CLASS}>
              {unitLabel}
            </label>
            <input
              id={`${idPrefix}-union`}
              list={`${idPrefix}-union-list`}
              type="text"
              value={value.unionMunicipality}
              disabled={disabled}
              onChange={(e) => handleUnitChange(e.target.value)}
              placeholder={
                activeUpazila?.areaType === 'metro_thana'
                  ? isBn
                    ? 'সিটি ওয়ার্ড বা এলাকা লিখুন (ইউনিয়ন বাধ্যতামূলক নয়)'
                    : 'City ward or area (no union required)'
                  : unitOptions.length > 0
                    ? isBn
                      ? 'ইউনিয়ন বা পৌরসভা নির্বাচন/টাইপ করুন'
                      : 'Select or type union / pourashava'
                    : isBn
                      ? 'ইউনিয়ন/পৌরসভার নাম লিখুন'
                      : 'Enter union / pourashava name'
              }
              className={INPUT_CLASS}
            />
            <datalist id={`${idPrefix}-union-list`}>
              {unitOptions.map((unit) => (
                <option
                  key={unit.id}
                  value={formatPlaceLabel(unit, locale)}
                  label={`${unit.nameBn} — ${unit.nameEn}`}
                />
              ))}
            </datalist>
            {activeUpazila && !activeUpazila.hasVerifiedUnits && (
              <p className="mt-1 text-[11px] text-slate-500">
                {activeUpazila.areaType === 'metro_thana'
                  ? isBn
                    ? 'শহুরে থানা — সিটি ওয়ার্ড বা মহল্লা লিখুন।'
                    : 'Urban thana — enter city ward or area manually.'
                  : isBn
                    ? 'এই উপজেলার পূর্ণাঙ্গ ইউনিয়ন তালিকা যুক্ত নেই; সরাসরি নাম লিখুন।'
                    : 'Full union list not bundled for this upazila; type manually.'}
              </p>
            )}
          </div>
        )}

        {/* 5. Post Office & Postcode (Modeled separately from administrative units!) */}
        {hasField('postOfficeCode') && (
          <div>
            <label htmlFor={`${idPrefix}-postoffice`} className={LABEL_CLASS}>
              {isBn ? 'ডাকঘর ও পোস্ট কোড' : 'Post Office & Postcode'}
            </label>
            <input
              id={`${idPrefix}-postoffice`}
              list={`${idPrefix}-postoffice-list`}
              type="text"
              value={value.postOfficeCode}
              disabled={disabled}
              onChange={(e) => handlePostOfficeChange(e.target.value)}
              placeholder={
                postOfficeLookup.hasAnyVerified
                  ? isBn
                    ? 'ডাকঘর বেছে নিন বা নিজে লিখুন'
                    : 'Select verified post office or type'
                  : isBn
                    ? 'যেমন: আজিয়ারা (৩৫৮০)'
                    : 'e.g. Aziyara (3580)'
              }
              className={INPUT_CLASS}
            />
            <datalist id={`${idPrefix}-postoffice-list`}>
              {postOfficeLookup.unitMatched.map((po) => (
                <option
                  key={po.id}
                  value={formatPostOfficeValue(po, locale)}
                  label={`${po.nameBn} (${po.postcode}) — ${po.nameEn}`}
                />
              ))}
              {postOfficeLookup.upazilaLevel.map((po) => (
                <option
                  key={po.id}
                  value={formatPostOfficeValue(po, locale)}
                  label={`${po.nameBn} (${po.postcode}) — ${
                    isBn ? 'উপজেলার ডাকঘর' : 'Upazila Post Office'
                  }`}
                />
              ))}
            </datalist>
            {activeUpazila && (
              <p className="mt-1 text-[11px] text-slate-500">
                {postOfficeLookup.unitMatched.length > 0 && postOfficeLookup.upazilaLevel.length > 0
                  ? isBn
                    ? 'ইউনিয়নভিত্তিক ও "উপজেলার ডাকঘর" উভয়ই আছে — নিশ্চিত হয়ে বেছে নিন বা লিখুন।'
                    : 'Includes unit-linked and "Upazila Post Office" choices — verify or type manually.'
                  : postOfficeLookup.upazilaLevel.length > 0
                    ? isBn
                      ? 'উপজেলার ডাকঘর দেখানো হয়েছে; আপনার সঠিক ডাকঘর ও পোস্টকোড নিশ্চিত করুন বা লিখুন।'
                      : 'Showing "Upazila Post Office" entries; confirm your exact post office or type manually.'
                    : !postOfficeLookup.hasAnyVerified
                      ? isBn
                        ? 'এই উপজেলার ডাকঘর তালিকা যুক্ত নেই; ডাকঘরের নাম ও ৪-ডিজিট পোস্টকোড নিজে লিখুন।'
                        : 'No static postcode list for this upazila; enter post office and 4-digit postcode manually.'
                      : null}
              </p>
            )}
          </div>
        )}

        {/* 6. Ward */}
        {hasField('ward') && (
          <div>
            <label htmlFor={`${idPrefix}-ward`} className={LABEL_CLASS}>
              {isBn ? 'ওয়ার্ড নম্বর' : 'Ward No.'}
            </label>
            <input
              id={`${idPrefix}-ward`}
              type="text"
              value={value.ward}
              disabled={disabled}
              onChange={(e) => {
                manuallyEditedRef.current.add('ward');
                onChange({ ...value, ward: e.target.value });
              }}
              placeholder={isBn ? 'যেমন: ০৪' : 'e.g. 04'}
              className={INPUT_CLASS}
            />
          </div>
        )}

        {/* 7. Village / Road / Mahalla */}
        {hasField('villageRoad') && (
          <div>
            <label htmlFor={`${idPrefix}-village`} className={LABEL_CLASS}>
              {isBn ? 'গ্রাম / মহল্লা / রাস্তা' : 'Village / Area / Road'}
            </label>
            <input
              id={`${idPrefix}-village`}
              type="text"
              value={value.villageRoad}
              disabled={disabled}
              onChange={(e) => {
                manuallyEditedRef.current.add('villageRoad');
                onChange({ ...value, villageRoad: e.target.value });
              }}
              placeholder={isBn ? 'গ্রাম বা রাস্তার নাম' : 'Village, area, or road name'}
              className={INPUT_CLASS}
            />
          </div>
        )}

        {/* 8. House / Holding */}
        {hasField('houseHolding') && (
          <div>
            <label htmlFor={`${idPrefix}-house`} className={LABEL_CLASS}>
              {isBn ? 'বাসা / বাড়ি / হোল্ডিং নং' : 'House / Holding No.'}
            </label>
            <input
              id={`${idPrefix}-house`}
              type="text"
              value={value.houseHolding}
              disabled={disabled}
              onChange={(e) => {
                manuallyEditedRef.current.add('houseHolding');
                onChange({ ...value, houseHolding: e.target.value });
              }}
              placeholder={isBn ? 'বাড়ির নাম বা হোল্ডিং নং' : 'House name or holding number'}
              className={INPUT_CLASS}
            />
          </div>
        )}
      </div>
    </div>
  );
};
