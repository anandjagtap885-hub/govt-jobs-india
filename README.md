# Govt Jobs India

A starter full-stack government recruitment updates portal for India + Maharashtra.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder run `npm install`.
3. Edit `feeds.json` and add real, publicly accessible RSS/Atom feed URLs from official recruitment authorities.
4. Run `npm start`.
5. Open `http://localhost:3000`.

## Automatic updates
- The server checks configured feeds on startup and every 60 minutes by default.
- Set `REFRESH_MINUTES` to change the interval.
- Set `ADMIN_KEY` to a strong secret to protect the manual refresh endpoint:
  `POST /api/refresh` with header `x-admin-key: YOUR_SECRET`.
- The browser refreshes the displayed list every five minutes.

## Important limitations before launch
- `feeds.json` contains placeholders, not live official feeds. Replace them before publishing.
- Many Indian recruitment bodies do not provide RSS/Atom feeds. This app does not scrape websites or invent vacancies.
- RSS items do not reliably contain application deadlines, eligibility, fees or notification PDFs. These must be checked and added through a verified editorial workflow before being shown as confirmed facts.
- This is a starter implementation, not yet a hosted public website. Deploy the Node app to a hosting provider and configure a persistent disk for `cache.json` if the host filesystem is ephemeral.
- Add monitoring, backups, rate limiting, HTTPS, privacy policy and terms before public launch.
- Keep the disclaimer visible: this is an independent portal, not a government website.

## Suggested official sources to configure
Use only feeds published by the relevant official authority, where available. Otherwise create a manual verification workflow linking directly to official recruitment pages such as RRB, SSC, UPSC, MPSC, Maharashtra Police and Maharashtra government recruitment pages. Verify each URL and notice before publishing.
