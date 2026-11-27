# The Movie 100

A searchable, static guide for movie buffs covering 100 essential films, original reviews, the TV 50 and the Games 25.

## Plausible Community Edition analytics

The site includes an opt-in Plausible tracker. Analytics requests stay disabled until both settings in `plausible-config.js` are set:

```js
window.PLAUSIBLE_CONFIG = {
  domain: 'films.example.com',
  server: 'https://plausible.example.com'
};
```

Use the exact website hostname added in Plausible as `domain` (hostname only, no protocol, path or trailing slash). `server` is the public HTTPS address of your running Plausible CE instance. Do not use a temporary Codespaces hostname for a production site. The values are public configuration, not secrets.

To host Plausible CE separately, use Docker and Docker Compose on a machine with at least 2 GB RAM and SSE 4.2/NEON CPU support:

1. Clone the CE release into a separate deployment directory: `git clone -b v2.1.5 --single-branch https://github.com/plausible/community-edition plausible-ce`.
2. Copy `deployment/plausible-ce/.env.example` to the deployment's `.env`, set `BASE_URL` to the public Plausible URL, and generate `SECRET_KEY_BASE` with `openssl rand -base64 48`. Keep `.env` private; never commit it.
3. If directly exposing ports, copy `deployment/plausible-ce/compose.override.yml.example` to `compose.override.yml` in the CE directory. Otherwise configure a reverse proxy with HTTPS and route traffic to the CE service.
4. Start Plausible from its cloned directory with `docker compose up -d`, create the first user in the web interface, and add the website hostname as a site.
5. Set the site's hostname and the CE URL in this project's `plausible-config.js`, then rebuild generated pages with `npm run build`.

The Plausible service is intentionally not started as part of this static site. Configure a stable public domain, DNS and TLS for both the website and Plausible instance before enabling tracking.

## Privacy and security

- Analytics is opt-in. Plausible is not requested unless the visitor accepts analytics and both public settings in `plausible-config.js` are configured. The privacy controls let visitors reject or later change their choice.
- The watchlist and consent preference use browser local storage. Watchlist entries are not sent to the site server.
- Review `privacy.html` and replace every bracketed controller, contact, hosting-provider, region, and retention detail before production. Verify the Plausible CE retention and data-processing configuration; this template is not legal advice or a compliance certification.
- Production must use HTTPS. The Node preview/server applies CSP, HSTS in production, frame/content-type/referrer/permissions policies, and safe GET/HEAD-only static serving. Set `PLAUSIBLE_ORIGIN` to the origin configured in `plausible-config.js` so the CSP permits the tracker.
- For deployments not using `server.mjs`, configure equivalent security headers at the hosting platform. Keep them aligned with the actual Plausible origin and the image host.

## Render deployment

`render.yaml` defines a Node web service that builds the generated pages, listens on Render's assigned port and checks `/healthz`. Push the repository to GitHub, then create a Render Blueprint from the repository. Render will provision the service and provide HTTPS. Set `PLAUSIBLE_ORIGIN` in the Render service only after deploying Plausible CE; keep the site tracker disabled until its real site hostname and server URL are configured. Fill in the privacy notice before making the site public.
