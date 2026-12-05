/**
 * Google Tag Manager (GTM-KRQR47JP) & Google Analytics 4 (G-SLPQ2SJDD2)
 * Stream Name: VibeDesk | Stream URL: https://vibedesk.si
 * Stream ID: 16457171473 | Property ID: 566537944
 *
 * Includes consent-aware, deduplicated card impression & click measurement
 * without adding any extra analytics SDK.
 */

export const GTM_CONTAINER_ID = 'GTM-KRQR47JP';
export const GA4_MEASUREMENT_ID = 'G-SLPQ2SJDD2';
export const GA4_STREAM_ID = '16457171473';
export const GA4_PROPERTY_ID = '566537944';
export const VIBEDESK_ICON_PATH = '/assets/aistudio/VibeDesk_Icon_594af362.png';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

export interface CardTelemetryPayload {
  route: string;
  cardId: string;
  position: number;
  section: string;
  destination: string;
  locale: 'en' | 'bn';
}

const recordedImpressionsThisVisit = new Set<string>();

export function isAnalyticsMeasurementAllowed(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.navigator?.doNotTrack === '1') return false;
    const rawPrefs = window.localStorage.getItem('vibedesk_privacy_preferences_v1');
    if (rawPrefs) {
      const parsed = JSON.parse(rawPrefs) as { localHistoryEnabled?: boolean };
      if (parsed && parsed.localHistoryEnabled === false) {
        return false;
      }
    }
  } catch {
    // Allow standard GA4 telemetry when localStorage is unavailable unless DNT is active
  }
  return true;
}

export function trackVirtualPageView(
  pagePath: string,
  pageTitle: string,
  pageLocation: string,
  pageLanguage = 'en'
): void {
  if (!isAnalyticsMeasurementAllowed()) return;

  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'virtual_page_view',
      page_path: pagePath,
      page_title: pageTitle,
      page_location: pageLocation,
      page_language: pageLanguage,
      ga_measurement_id: GA4_MEASUREMENT_ID,
      ga_stream_id: GA4_STREAM_ID,
      ga_property_id: GA4_PROPERTY_ID,
    });

    if (typeof window.gtag === 'function') {
      window.gtag('config', GA4_MEASUREMENT_ID, {
        page_path: pagePath,
        page_title: pageTitle,
        page_location: pageLocation,
        language: pageLanguage,
      });
    }
  } catch {
    // Fail silently if blocked by browser privacy extension
  }
}

/**
 * Deduplicates card impressions by route + section + cardId + position within the SPA session
 * so React hydration, carousel re-renders, or resize reflows never double-count impressions.
 * Card CTR = clicks / measured impressions under this same route + cardId + position convention.
 */
export function trackCardImpression(payload: CardTelemetryPayload): boolean {
  if (!isAnalyticsMeasurementAllowed()) return false;
  const dedupeKey = `${payload.route}|${payload.section}|${payload.cardId}|${payload.position}`;
  if (recordedImpressionsThisVisit.has(dedupeKey)) {
    return false;
  }
  recordedImpressionsThisVisit.add(dedupeKey);

  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'card_impression',
      route: payload.route,
      section: payload.section,
      card_id: payload.cardId,
      position: payload.position,
      destination: payload.destination,
      page_language: payload.locale,
    });

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'card_impression', {
        route: payload.route,
        section: payload.section,
        card_id: payload.cardId,
        position: payload.position,
        destination: payload.destination,
        language: payload.locale,
      });
    }
    return true;
  } catch {
    return false;
  }
}

export function trackCardClick(payload: CardTelemetryPayload): void {
  if (!isAnalyticsMeasurementAllowed()) return;

  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'card_click',
      route: payload.route,
      section: payload.section,
      card_id: payload.cardId,
      position: payload.position,
      destination: payload.destination,
      page_language: payload.locale,
    });

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'card_click', {
        route: payload.route,
        section: payload.section,
        card_id: payload.cardId,
        position: payload.position,
        destination: payload.destination,
        language: payload.locale,
      });
    }
  } catch {
    // Fail silently if blocked
  }
}
