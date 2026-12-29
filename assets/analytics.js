/* PermitSetReady site analytics (Google Analytics 4, consent mode)
   - No analytics cookies until the visitor clicks "OK" on the notice.
   - Choice is remembered in localStorage for 12 months.
   - Tracks CTA clicks (book, guide, review, email) as GA4 events. */
(function () {
  var GA_ID = 'G-2ZEH7TVVMC';
  var KEY = 'psr_consent';
  var ONE_YEAR = 365 * 24 * 60 * 60 * 1000;

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;

  var stored = null;
  try { stored = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (stored && (Date.now() - stored.t) > ONE_YEAR) stored = null;
  var granted = !!(stored && stored.v === 'granted');

  gtag('consent', 'default', {
    analytics_storage: granted ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  if (GA_ID.indexOf('G-') === 0 && GA_ID.indexOf('X') === -1) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
  }

  function remember(v) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
  }

  function showNotice() {
    var bar = document.createElement('div');
    bar.id = 'psr-consent';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie notice');
    bar.innerHTML =
      '<style>' +
      '#psr-consent{position:fixed;left:0;right:0;bottom:0;z-index:9999;' +
      'background:var(--navy,#1F3A5F);color:var(--on-dark,#D3DCE8);padding:8px 14px calc(8px + env(safe-area-inset-bottom));' +
      'box-shadow:0 -2px 12px rgba(0,0,0,.18);font:13px/1.35 var(--f-body,Inter,system-ui,sans-serif);' +
      'display:flex;gap:10px;align-items:center;justify-content:center}' +
      '#psr-consent p{margin:0;flex:0 1 auto}' +
      '#psr-consent button{border:0;border-radius:8px;padding:9px 14px;min-height:36px;font:inherit;font-weight:700;cursor:pointer;white-space:nowrap}' +
      '#psr-consent .ok{background:#fff;color:var(--ink,#0E1F36)}' +
      '#psr-consent .no{background:transparent;color:#fff;text-decoration:underline;font-weight:500}' +
      '</style>' +
      '<p>We count visits with Google Analytics. No ads, no selling data.</p>' +
      '<button type="button" class="no">No thanks</button>' +
      '<button type="button" class="ok">OK</button>';
    bar.querySelector('.ok').onclick = function () {
      remember('granted');
      gtag('consent', 'update', { analytics_storage: 'granted' });
      bar.remove();
    };
    bar.querySelector('.no').onclick = function () {
      remember('denied');
      bar.remove();
    };
    document.body.appendChild(bar);
  }

  function trackCtas() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (!a) return;
      var h = a.getAttribute('href') || '';
      var name = null;
      if (h.indexOf('/start/') === 0) name = h.indexOf('#new') > -1 ? 'book_job' : 'portal_login';
      else if (h.indexOf('/guide/') === 0) name = 'guide_page';
      else if (h.indexOf('/review/') === 0) name = 'review_page';
      else if (h.indexOf('/feasibility/') === 0) name = 'feasibility_page';
      else if (h.indexOf('/find-a-designer/') === 0) name = 'find_designer';
      else if (h.indexOf('/free-sheet/') === 0) name = 'free_sheet_page';
      else if (h.indexOf('mailto:') === 0) name = h.indexOf('Free%20sample%20sheet') > -1 ? 'free_sheet_request' : 'email_click';
      else if (h.indexOf('instagram.com') > -1) name = 'instagram_click';
      if (name) gtag('event', 'cta_click', { cta: name, link_text: (a.textContent || '').trim().slice(0, 60), page: location.pathname });
      if (name === 'book_job') gtag('event', 'book_job_click', { page: location.pathname });
    });
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn();
  }
  ready(function () {
    // the notice waits for the first scroll or 8 seconds, so it never covers the first screen's buttons
    if (!stored) {
      var shown = false, show = function () { if (shown) return; shown = true; window.removeEventListener('scroll', show); showNotice(); };
      window.addEventListener('scroll', show, { passive: true });
      setTimeout(show, 8000);
    }
    trackCtas();
  });
})();
