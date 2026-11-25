# RafRaf developer handover

## Source

- Website source version: 84.
- Source commit: `d3cc6175a6ce8150ab435b5dd6913cc1dbabba8e`.
- Framework: Next.js 16.3.4, React 19.2.6, TypeScript 5.9.3.
- Runtime: Node.js 24 or newer.
- Storage: SQLite database and a persistent local uploads directory.

## Verification

- TypeScript compilation and optimized Next.js production build.
- 13 passing regression tests covering accounts, account types, ownership, uploads, favorites, private chat, conversation deduplication, animal-intake validation and the React registration form.
- Production HTTP smoke checks for public routes, protected dashboard routes, named account headers, persisted listings, shared conversations and bundled assets. Run `npm run build` followed by `npm run test:smoke` to repeat them against an isolated temporary database.
- Automated browser layout verification was unavailable in this workspace because its preview launcher supplies Vite-specific flags to the Next.js command. Existing styles/assets are preserved; verify appearance in your target browsers after starting the app locally.
- Docker configuration is included; a Docker image build was not run in this environment.

## Architecture decisions

Pages are native App Router `page.tsx` components. Login and registration use React state and validation; individual pet details are rendered from the database by React server components. API handlers use the Node.js runtime and the standard Request/Response interface. Database migrations and upload storage run without managed hosting credentials.

The existing dashboard editors, gallery, search/filtering, speech support, photo classification and appearance controls remain browser modules, initialized after hydration by `PageRuntime`. Full-page navigation is intentional for these screens. If converting them to client-side Next.js transitions later, first move their lifecycle and event cleanup into React components.

## Data

No production database, credentials, sessions or private messages are distributed. A fresh checkout initializes an empty database. All test accounts and ads are created inside disposable test storage. Local development data is excluded from the ZIP.

For moving the live service, perform a separate authenticated database and media export. The schema is compatible with the existing SQLite-based tables, including stored password hashes, but no export has been performed as part of this code handover. Reset sessions during an actual domain migration.

## Integrations

See `README.md` for password-reset, mailto contact/newsletter and polling-chat behavior. `VISION-SOURCES.md` documents bundled recognition assets. An admin panel and external email delivery are not part of the existing implementation.
