(() => {
  'use strict';
  const id = 'G-ENYEJELB0C';
  const preference = 'sn:analytics:v1';
  const settings = document.querySelector('#analytics-settings');
  const banner = document.querySelector('#analytics-choice');
  const allow = banner.querySelector('[data-allow]');
  const decline = banner.querySelector('[data-decline]');
  const protectedMode = navigator.globalPrivacyControl === true;
  let choice;
  try { choice = localStorage.getItem(preference); } catch {}
  let active = false, loaded = false, reopen = false;

  function gtag() { window.dataLayer.push(arguments); }
  function start() {
    if (active || protectedMode || location.hostname !== 'seraphnexus.github.io' ||
        !/^G-[A-Z0-9]+$/.test(id)) return;
    active = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    if (!loaded) {
      gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied' });
      gtag('js', new Date());
    }
    gtag('consent', 'update', {analytics_storage: 'granted'});
    if (loaded) return;
    loaded = true;
    const referrer = document.referrer ? new URL(document.referrer).origin : '';
    gtag('config', id, {
      send_page_view: false,
      allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname, page_referrer: referrer,
      cookie_domain: 'none', cookie_expires: 60 * 60 * 24 * 90,
      cookie_flags: 'SameSite=Lax;Secure'
    });
    // Count one visit to this page after opt-in, independent of enhanced measurement.
    gtag('event', 'page_view', {
      send_to: id, page_title: document.title,
      page_location: location.origin + location.pathname, page_referrer: referrer
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'origin';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }
  function stop() {
    active = false;
    window['ga-disable-' + id] = true;
    if (loaded) gtag('consent', 'update', {analytics_storage: 'denied'});
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
    }
  }
  function select(value) {
    choice = value;
    try { localStorage.setItem(preference, choice); } catch {}
    if (choice === 'yes') start(); else stop();
    banner.hidden = true;
    if (reopen) settings.focus();
  }
  settings.hidden = false;
  settings.addEventListener('click', () => {
    reopen = true;
    banner.hidden = false;
    banner.querySelector('strong').textContent = protectedMode ? 'Global Privacy Control is on' :
      choice === 'yes' ? 'Analytics cookies are on' : choice === 'no' ? 'Analytics cookies are off' : 'Allow analytics cookies?';
    decline.focus();
  });
  allow.addEventListener('click', () => select('yes'));
  decline.addEventListener('click', () => select('no'));
  if (protectedMode) {
    stop();
    allow.hidden = true;
    decline.textContent = 'Close';
    banner.querySelector('p').textContent = 'Your browser has turned off website analytics for this visit.';
  } else if (choice === 'yes') start();
  else if (choice !== 'no') banner.hidden = false;

  window.addEventListener('storage', e => {
    if (e.key !== preference && e.key !== null) return;
    choice = e.newValue;
    if (choice === 'yes') start(); else stop();
    banner.hidden = protectedMode || choice !== null;
  });
  function track(e) {
    if (!active || (e.type === 'auxclick' && e.button !== 1)) return;
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.id === 'get') {
      gtag('event', 'play_free_click');
      return;
    }
    if (e.defaultPrevented) return;
    const url = new URL(a.href);
    let store;
    if (url.origin === 'https://play.google.com' && url.pathname === '/store/apps/details' &&
        url.searchParams.get('id') === 'com.seraphnexus.transportandtollio') store = 'google_play';
    else if (url.origin === 'https://apps.apple.com' && url.pathname.endsWith('/id6849161716')) store = 'app_store';
    else return;
    // Never block navigation, even if a content blocker stops the tag.
    const placement = a.closest('#challenge-store') ? 'lane_challenge' : a.closest('#download') ? 'hero' : a.closest('#faq') ? 'faq' : a.closest('#overlay') ? 'play_free' : 'support';
    gtag('event', 'download_click', { store, placement, link_domain: url.hostname });
  }
  document.addEventListener('click', track);
  document.addEventListener('auxclick', track);
})();
