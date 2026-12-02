/**
 * Google Tag Manager (GTM-KRQR47JP) & Google Analytics 4 (G-SLPQ2SJDD2)
 * Stream Name: VibeDesk | Stream URL: https://vibedesk.si
 * Stream ID: 16457171473 | Property ID: 566537944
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

export function trackVirtualPageView(
  pagePath: string,
  pageTitle: string,
  pageLocation: string,
  pageLanguage = 'en'
): void {
  if (typeof window === 'undefined') return;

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
