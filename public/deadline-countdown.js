(function (root) {
  'use strict';
  function formatRemaining(milliseconds, language) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const days = Math.floor(seconds / 86400);
    const pad = n => String(n).padStart(2, '0');
    const time = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(':');
    if (!days) return time;
    const last = days % 10, hundred = days % 100;
    const word = language === 'kz' ? 'күн' : last === 1 && hundred !== 11 ? 'день' : last >= 2 && last <= 4 && (hundred < 12 || hundred > 14) ? 'дня' : 'дней';
    return days + ' ' + word + ' ' + time;
  }
  function mount(document, browser, render) {
    const form = document.getElementById('form');
    let timer = null, destroyed = false;
    function refresh() {
      if (timer !== null) browser.clearTimeout(timer);
      timer = null;
      if (destroyed) return;
      const remaining = render();
      if (remaining > 0 && !document.hidden && !form.hidden) timer = browser.setTimeout(refresh, Math.min(1000, remaining));
    }
    const observer = new browser.MutationObserver(refresh);
    observer.observe(form, { attributes: true, attributeFilter: ['hidden'] });
    document.addEventListener('visibilitychange', refresh);
    browser.addEventListener('pageshow', refresh);
    refresh();
    return { refresh, destroy() {
      destroyed = true;
      if (timer !== null) browser.clearTimeout(timer);
      timer = null;
      observer.disconnect();
      document.removeEventListener('visibilitychange', refresh);
      browser.removeEventListener('pageshow', refresh);
    } };
  }
  const api = { formatRemaining, mount };
  root.RazvozkaDeadlineCountdown = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
