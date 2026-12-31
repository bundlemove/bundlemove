// The Google tag from site/config.mjs. consent.js loads this file only after a yes to statistics; without one, nothing goes to Google.
export function start(id) {
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  // Statistics only. Whatever is switched on in the Google account later, advertising needs a question of its own.
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('set', { cookie_expires: 365 * 86400, cookie_update: false });
  gtag('js', new Date());
  const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`; document.head.append(s);
}
