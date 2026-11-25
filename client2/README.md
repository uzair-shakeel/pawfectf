# RafRaf — Next.js source

The RafRaf website converted to standard Next.js 16 App Router, React 19 and TypeScript. Based on published source version 84, including the final text and icon size changes.

## Run locally

Install Node.js 24 LTS, then run these commands in this folder:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The database and upload directory are created automatically on first use. Register an account at `/signup`, choose its type, set a profile location and publish an ad from the dashboard.

For a production build:

```sh
npm run build
npm start
```

Checks (run the production build before the HTTP smoke check):

```sh
npm run typecheck
npm test
npm run test:smoke
```

## Included

- Home, adoption listings, individual pet pages, saved pets, missing/found listings, contact and preview pages.
- Login and registration with private caregiver, foundation, shelter and foster home choices.
- User names in the account menu, profile editing and profile photographs.
- Authenticated dashboard, listing creation and editing, years/months age selectors, breed suggestions and location defaults.
- Persisted accounts, listings, favorites, donations/plans, conversations, messages and uploaded images.
- One conversation per pair of accounts, with listing context and private image attachments.
- Light/dark appearance, three palettes, responsive layouts and all bundled site assets.
- Native React authentication forms and pet detail components; reusable server-rendered header and footer.

## Project structure

| Path | Purpose |
| --- | --- |
| `app/` | Next.js pages, layouts and route handlers |
| `components/auth/` | React login and registration forms |
| `components/pets/` | React pet detail view and shared shell |
| `components/screens/` | React page markup for the existing screens |
| `components/SiteHeader.tsx` | Shared header with the authenticated user's name |
| `components/SiteFooter.tsx` | Shared footer |
| `components/PageRuntime.tsx` | Initializes existing browser behavior modules after hydration |
| `lib/server/api.ts` | Authentication, profiles, ads, uploads, favorites and chat API |
| `lib/server/storage.ts` | SQLite transactions, migrations and private upload storage |
| `lib/page-config.ts` | Per-page styles, scripts and body attributes |
| `migrations/` | Database schema and upgrades |
| `public/` | Styles, images, local libraries and browser interaction modules |
| `tests/` | API, ownership, chat and intake regression tests |

Existing dashboard, gallery, filtering and appearance behaviors remain in browser modules under `public/`; pages and server routes run through Next.js. Navigation between these screens uses normal links and full page loads so each module initializes once. The project does not depend on Vinext, Cloudflare Workers, D1, R2 or a ChatGPT hosting account.

## Data and deployment

This is a source-code handover, not an export of the live production database. It starts with an empty database. Production passwords, sessions, private messages, visitor records and deployment credentials are not included. Bundled pet photographs are assets; they do not create fake listings.

Default storage:

- `data/rafraf.sqlite`: database.
- `data/uploads/`: uploaded photographs and private chat attachments.

Set `RAFRAF_DATA_DIR` to move both to a persistent directory. `.env.example` contains available settings. `npm run db:migrate` applies schema migrations explicitly; the application also applies pending migrations on startup.

Deploy with a Node.js 24 server and persistent disk, or use the included Docker configuration. Keep the database and uploads on the same persistent volume and back them up together. For a consistent database backup, use SQLite's backup command or stop the service before copying the database and its WAL files.

```sh
docker compose up --build -d
```

The Docker example exposes port 3000 and persists data in a named volume. Put it behind an HTTPS reverse proxy for public hosting and set `APP_ORIGIN` to the exact public origin, for example `https://rafraf.pl`. This controls same-origin request validation and secure session cookies. The default SQLite/filesystem adapter is for one application instance; ephemeral serverless deployments or multiple independent replicas need a shared database and object-storage adapter first.

Set `TRUST_PROXY_HEADERS=true` only when your trusted reverse proxy overwrites `X-Forwarded-For`. Otherwise, rate limits use a shared bucket instead of trusting visitor-supplied IP headers.

## Existing integration limits

- Password-reset email delivery is not connected. The form reports that clearly; it does not claim an email was sent.
- Contact and newsletter actions open an email draft to `support@rafraf.pl`; there is no mailing-list provider or SMTP delivery in this package.
- Chat refreshes through polling, not WebSockets.
- Speech input depends on browser speech-recognition support. Image classification provides suggestions that the user can edit.
- The live site's existing accounts and listings require a separate, authorized database/media migration to move to another server.

See `HANDOVER.md` for verification results and the source revision.
