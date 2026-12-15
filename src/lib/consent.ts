export type Consent = 'accepted' | 'refused';
export const CONSENT_OPEN_EVENT = 'cslm:open-consent';
const KEY = 'cslm_consent_v2';
const GA_ID = 'G-LESCLW87FV';
const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
let sessionChoice: Consent | null = null;
let sessionAt = 0;
type TrackingWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; [key: string]: unknown };
const trackingWindow = () => window as unknown as TrackingWindow;
export function readConsent(): Consent | null {
  if (typeof window === 'undefined') return null;
  if (sessionChoice && Date.now() >= sessionAt && Date.now() - sessionAt < MAX_AGE) return sessionChoice;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && ['accepted','refused'].includes(saved.choice) && Number.isFinite(saved.at) && Date.now() >= saved.at && Date.now() - saved.at < MAX_AGE) return saved.choice;
  } catch { /* fail closed */ }
  return null;
}
export function saveConsent(choice: Consent) {
  sessionChoice = choice;
  sessionAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify({choice, at: Date.now()})); } catch { /* session only */ }
  const w = trackingWindow();
  w['ga-disable-' + GA_ID] = choice !== 'accepted';
  if (choice === 'refused') {
    w.gtag?.('consent', 'update', {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (!/^(_ga(?:_|$)|_gid$|_gat(?:_|$)|_gcl_)/.test(name)) continue;
      for (const domain of ['', '; domain=' + location.hostname, '; domain=.cap-sur-le-monde.com']) {
        document.cookie = name + '=; Max-Age=0; path=/' + domain;
      }
    }
  }
}
export function enableAnalytics() {
  if (readConsent() !== 'accepted' || document.getElementById('cslm-ga')) return;
  const w = trackingWindow();
  w['ga-disable-' + GA_ID] = false;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () { w.dataLayer!.push(arguments); };
  w.gtag('consent', 'default', {analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
  w.gtag('js', new Date());
  w.gtag('config', GA_ID, {allow_google_signals:false, allow_ad_personalization_signals:false});
  const script = document.createElement('script');
  script.id = 'cslm-ga';
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(script);
}
export function resetConsentCache() {
  sessionChoice = null;
  sessionAt = 0;
}
export function openConsentPreferences() {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}
