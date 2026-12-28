/* Routes the new local tools through the existing ShifoTop navigation. */
(() => {
  'use strict';
  const home = location.pathname.endsWith('free-home.html');
  // The home page loads the existing account SDK only when SOS needs a saved address.
  // It reuses the same Supabase session as the account page, without delaying the call button.
  let accountPromise = null;
  window.shifoGetAccountClient = function () {
    try {
      if (typeof supabaseClient !== 'undefined' && supabaseClient) return Promise.resolve(supabaseClient);
      if (window.supabaseClient) return Promise.resolve(window.supabaseClient);
    } catch (_) {}
    if (accountPromise) return accountPromise;
    accountPromise = new Promise((resolve, reject) => {
      function ready() {
        try {
          if (!window.supabase?.createClient) throw new Error('account-sdk-unavailable');
          window.supabaseClient = window.supabase.createClient("https://sdsdevmrkoczdjdxutwx.supabase.co", "sb_publishable_qMna41INOAeEE6_SyTD4VQ_KTw8tOKN", {
            auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storage: window.localStorage }
          });
          resolve(window.supabaseClient);
        } catch (error) { reject(error); }
      }
      if (window.supabase?.createClient) { ready(); return; }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      script.async = true;
      let settled = false;
      const timeout = setTimeout(() => { if (!settled) { settled = true; script.remove(); reject(new Error('account-sdk-timeout')); } }, 2200);
      script.onload = () => { if (settled) return; settled = true; clearTimeout(timeout); ready(); };
      script.onerror = () => { if (settled) return; settled = true; clearTimeout(timeout); script.remove(); reject(new Error('account-sdk-unavailable')); };
      document.head.append(script);
    }).catch(error => { accountPromise = null; throw error; });
    return accountPromise;
  };
  const locale = () => ({ uz: 'uz-UZ', ru: 'ru-RU', en: 'en-US' }[document.documentElement.lang] || 'uz-UZ');

  function syncSteps() {
    if (!home || !window.ShifoSteps) return;
    const button = document.getElementById('record');
    const count = button?.querySelector('b');
    if (!count) return;
    const today = window.ShifoSteps.today();
    const unknown = today.source === 'ios-cmpedometer' && !Number.isFinite(today.steps);
    const value = Number.isFinite(today.steps) ? Math.max(0, today.steps) : 0;
    const text = unknown ? '—' : value.toLocaleString(locale());
    if (count.textContent !== text) count.textContent = text;
    const ring = button.querySelector('i');
    if (ring) {
      const progress = today.goal > 0 ? Math.max(0, Math.min(100, value / today.goal * 100)) : 0;
      ring.style.background = 'conic-gradient(#13ad98 ' + progress + '%,#cbdbe7 0)';
    }
    button.dataset.counting = today.running ? 'true' : 'false';
    button.dataset.stepSource = today.source;
  }

  window.addEventListener('shifotop:steps', syncSteps);
  window.addEventListener('shifotop:native-steps', syncSteps);
  window.addEventListener('pageshow', syncSteps);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncSteps(); });
  if (home) {
    const health = document.querySelector('.health');
    if (health) new MutationObserver(syncSteps).observe(health, { childList: true, subtree: true });
    new MutationObserver(syncSteps).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    syncSteps();
  }

  const dismiss = kind => reason => { if (reason !== 'navigation') window.shifoDismissService?.(kind); };
  function openTool(kind) {
    const options = home ? {} : { onClose: dismiss(kind) };
    const tool = { steps: 'ShifoSteps', news: 'ShifoNews', body: 'ShifoBody', nearby: 'ShifoNearby', about: 'ShifoAbout', sos: 'ShifoSOS' }[kind];
    if (tool && window[tool]) return window[tool].open(options);
  }

  const localKinds = ['steps', 'news', 'body', 'nearby', 'about', 'sos'];
  if (!home) {
    const previousPanel = window.shifoOpenPanel;
    window.shifoOpenPanel = function (kind, ...args) {
      if (localKinds.includes(kind)) return openTool(kind);
      return previousPanel?.call(this, kind, ...args);
    };
    const previousFeature = window.shifoNewFeature;
    window.shifoNewFeature = function (kind, ...args) {
      if (localKinds.includes(kind)) return openTool(kind);
      return previousFeature?.call(this, kind, ...args);
    };
    window.openSosModal = () => openTool('sos');
    window.closeSosModal = reason => window.ShifoSOS?.close(reason || 'close');
    window.openAboutModal = () => openTool('about');
    window.closeAboutModal = reason => window.ShifoAbout?.close(reason || 'close');
  }

  window.addEventListener('shifo-body:navigate', event => {
    if (home || typeof window.shifoGo !== 'function') return;
    event.preventDefault();
    window.shifoGo('doctors');
    const search = document.getElementById('searchInput');
    if (search) search.value = String(event.detail?.query || '').slice(0, 200);
    const specialty = document.getElementById('shifoDoctorSpecialty');
    if (specialty) specialty.value = '';
    window.filterData?.();
    const heading = document.getElementById('currentSectionTitle');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  });

  window.addEventListener('shifo-news:navigate', event => {
    const indices = { home: 0, services: 1, sos: 2, profile: 4 };
    const index = indices[event.detail?.target];
    if (index === undefined) return;
    const nav = document.querySelector(home ? 'main nav' : '#shifoMobileNav');
    nav?.querySelectorAll(':scope > button')[index]?.click();
  });
})();
