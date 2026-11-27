(() => {
  const config = window.PLAUSIBLE_CONFIG;
  const consentKey = 'movie100-analytics-consent';

  window.loadPlausibleAnalytics = () => {
    if (!config || !config.domain || !config.server) return;
    let consent;
    try {
      consent = localStorage.getItem(consentKey);
    } catch (error) {
      console.warn('Plausible is disabled because consent storage is unavailable.', error);
      return;
    }
    if (consent !== 'accepted') return;
    if (document.querySelector('#plausible-tracker')) return;

    const domain = config.domain.trim();
    if (!/^[a-z0-9.-]+$/i.test(domain)) {
      console.error('Plausible domain must be a hostname without protocol or path.');
      return;
    }

    let server;
    try {
      server = new URL(config.server);
    } catch {
      console.error('Plausible server must be a valid URL.');
      return;
    }

    const localHttp = server.protocol === 'http:' &&
      ['localhost', '127.0.0.1'].includes(server.hostname);
    if (server.protocol !== 'https:' && !localHttp) {
      console.error('Plausible server must use HTTPS, except for localhost testing.');
      return;
    }

    const script = document.createElement('script');
    script.id = 'plausible-tracker';
    script.defer = true;
    script.dataset.domain = domain;
    script.src = new URL('/js/script.js', server.origin).href;
    document.head.appendChild(script);
  };

  window.loadPlausibleAnalytics();
})();
