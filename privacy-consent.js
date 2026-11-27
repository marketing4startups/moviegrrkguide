(() => {
  const key = 'movie100-analytics-consent';
  const bannerId = 'privacy-consent-banner';

  function choose(value) {
    try {
      localStorage.setItem(key, value);
      location.reload();
    } catch (error) {
      const message = document.querySelector('#privacy-consent-error');
      if (message) message.textContent = 'Your choice could not be saved in this browser.';
      console.error('Could not save privacy preference.', error);
    }
  }

  function showBanner() {
    let banner = document.getElementById(bannerId);
    if (!banner) {
      banner = document.createElement('section');
      banner.id = bannerId;
      banner.className = 'privacy-consent-banner';
      banner.setAttribute('role', 'region');
      banner.setAttribute('aria-label', 'Privacy choices');
      banner.innerHTML = `
        <div class="privacy-consent-copy">
          <strong>Your privacy choices</strong>
          <p>Optional, self-hosted analytics are off unless you opt in. Your watchlist stays in this browser.</p>
          <p id="privacy-consent-error" role="status"></p>
          <a href="/privacy.html">Privacy notice</a>
        </div>
        <div class="privacy-consent-actions">
          <button type="button" data-consent="rejected">Reject optional analytics</button>
          <button type="button" data-consent="accepted">Accept analytics</button>
        </div>`;
      document.body.appendChild(banner);
      banner.addEventListener('click', (event) => {
        const choice = event.target.closest('[data-consent]');
        if (choice) choose(choice.dataset.consent);
      });
    }
    banner.hidden = false;
  }

  document.querySelectorAll('.privacy-settings').forEach((button) => {
    button.addEventListener('click', showBanner);
  });

  let choice;
  try {
    choice = localStorage.getItem(key);
  } catch (error) {
    console.warn('Privacy preference storage is unavailable.', error);
  }
  if (choice !== 'accepted' && choice !== 'rejected') showBanner();
})();
