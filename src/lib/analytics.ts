/**
 * Optional, privacy-respecting Google Analytics 4 helper.
 * Loads only when VITE_GA_MEASUREMENT_ID is configured with a valid G-XXXXXXXXXX ID
 * and the visitor has not enabled Do Not Track.
 */

const GA_ID_PATTERN = /^G-[A-Z0-9]{6,14}$/;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;
let activeId = '';

function isDoNotTrackEnabled(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.doNotTrack === '1';
}

export function initAnalytics(): boolean {
  if (initialized || typeof window === 'undefined') return Boolean(activeId);
  initialized = true;

  const rawId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  const measurementId = typeof rawId === 'string' ? rawId.trim() : '';
  if (!GA_ID_PATTERN.test(measurementId) || isDoNotTrackEnabled()) {
    return false;
  }

  activeId = measurementId;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
  return true;
}

export function trackPageView(path: string, title: string) {
  if (!activeId || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title,
    page_location: `${window.location.origin}${path}`,
  });
}

export function trackEvent(eventName: string, params?: Record<string, string | number | boolean>) {
  if (!activeId || typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, params);
}
