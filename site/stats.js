// Google and Mouseflow, as named in site/config.mjs. consent.js loads this file only after a yes to statistics; without one, nothing goes to either.
export function start(id) {
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  // Statistics only. Whatever is switched on in the Google account later, advertising needs a question of its own.
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('set', { cookie_expires: 365 * 86400, cookie_update: false });
  gtag('js', new Date());
  const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`; document.head.append(s);
}
/** Mouseflow records how a page is used. What people type is never recorded, and build-site.mjs marks what a visitor enters or what shows their district (mf-masked). */
export function watch(id) {
  window._mfq = window._mfq || [];
  const s = document.createElement('script'); s.defer = true; s.src = `https://cdn.mouseflow.com/projects/${encodeURIComponent(id)}.js`; document.head.append(s);
}
