# Live portal deployment

The live portal is one same-origin service: Express serves the built React application and `/api`, with MariaDB on a private network. Put an HTTPS reverse proxy in front of port 8787. Do not expose MariaDB or the private upload volume.

## Initial setup

1. Copy `.env.example` to `.env` and set strong unique database passwords, the public HTTPS `APP_ORIGIN`, a key generated with `openssl rand -base64 32`, and password-recovery mail settings (`RESEND_API_KEY` and `MAIL_FROM`). Keep this file outside version control and back up the encryption key separately.
2. MariaDB's `max_allowed_packet` must be at least 32M before running `db:sync-dataset` (see below); a fresh install's default (sometimes 1M-4M on minimal distro packages) is too small for the bundled dataset (~10MB and growing) and the sync will fail with `ECONNRESET`.
3. Start MariaDB and the portal with `docker compose up -d --build`, or run MariaDB independently, then `npm run db:migrate`, `npm run db:sync-dataset`, `npm run db:sync-research-discovery`, `npm run build`, and `npm start`.
4. Create the first administrator by setting `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` and optionally `ADMIN_NAME_KN`, then run `npm run admin:create` inside the portal environment.
5. Schedule `npm run privacy:cleanup` daily. Schedule `sudo ./scripts/backup-live.sh --app-dir /srv/karnataka-atlas` daily; it creates a compressed MariaDB dump, an encrypted private-upload archive and SHA-256 checksums under `/var/backups/karnataka-atlas`. Copy that directory to separate durable storage and test restoration before inviting contributors.

### Shared public inbox, Telegram and WhatsApp alerts

The live portal and GitHub Pages use one MariaDB-backed inbox. Add the exact static-site origins to the live service environment. Telegram environment settings are an optional fallback:

```env
PUBLIC_MESSAGE_ALLOWED_ORIGINS=https://try-karnata.sanchaya.net,https://sanchaya.github.io
TELEGRAM_BOT_TOKEN=123456:replace-with-botfather-token
TELEGRAM_ADMIN_CHAT_ID=-1001234567890
```

Run `npm run db:migrate` to create `portal_messages` and encrypted `portal_notification_settings`, then restart the service. The public `POST /api/public/messages` route accepts anonymous messages with consent and rate limiting; the administrator-only `/api/administration/messages` routes provide the permanent Inbox. In **Admin → Integrations**, configure and test Telegram or WhatsApp Cloud API. Alerts happen only after MariaDB storage and are best-effort, so a provider outage cannot lose a portal message. Never put provider tokens in a `VITE_` variable, GitHub secret used by the browser build, or repository file.

WhatsApp requires a Meta WhatsApp Cloud API access token, phone-number ID, recipient number and supported Graph API version. For business-initiated production alerts, enter an approved template containing one body-text placeholder and its language code; leaving the template blank sends a regular text message for an existing service conversation. These values and admin-entered Telegram credentials are encrypted with `DOCUMENT_ENCRYPTION_KEY`; API responses expose configuration status but never secret values.

The GitHub Pages build must set `VITE_COMMUNITY_API_URL` to the live HTTPS portal. If the static hostname changes, update `PUBLIC_MESSAGE_ALLOWED_ORIGINS` to the new origin and restart the live service. Confirm with an end-to-end submission from both domains and then verify the returned reference in Admin → Inbox.

### Setting `max_allowed_packet`

Check the current value on the MariaDB host: `mysql -u root -p -e "SHOW VARIABLES LIKE 'max_allowed_packet';"`. If it is below 32M, add `max_allowed_packet = 64M` under `[mysqld]` in the server's config (commonly `/etc/mysql/mariadb.conf.d/50-server.cnf` on Debian/Ubuntu) and `sudo systemctl restart mariadb`. `SET GLOBAL max_allowed_packet = 67108864;` is a faster way to unblock a one-off `db:sync-dataset` run but reverts on the next MariaDB restart, so still make the config-file change for a permanent fix.

## Updating an existing installation

Run `sudo ./scripts/update-live.sh` from the cloned repository. It fast-forwards `origin/main`, installs the locked dependencies, validates and builds the public application, applies every pending MariaDB migration, synchronizes installation seed records into a permanent dataset revision, synchronizes the separate India-wide discovery queue without replacing Admin reviews, restarts the service and checks `/api/health`.

For a reviewed static release, set `SNAPSHOT_PUBLISHER_ID` and run `npm run publish:static`. The release task exports both approved community contributions and the latest validated MariaDB dataset revision. The resulting `public/data/published-atlas.json` is a read-only publication artifact for GitHub Pages, never an editing source.

The Pages build only requests that snapshot when it was present at build time.
Pages does not check for a live login session. Public Berunda and contact
requests still depend on the live server allowing the Pages origin in
`PUBLIC_MESSAGE_ALLOWED_ORIGINS`.

Public interface changes and bundled research-data changes become available on the live portal after that deployment. A release that does not add a file under `server/migrations/` needs no separate manual database command; the update script is still safe to run normally.

After a release that adds records to `src/data` (for example the dynasty polities, places and inscriptions described in [dynasty maps](dynasty-maps.md)), run `npm run db:sync-dataset` so the live API serves them. The sync adds missing records and fields by id but does not overwrite fields of records that already exist, so a renamed existing record must also be edited in Admin, unless the rename is listed in `REPOSITORY_RENAMES` in `server/dataset-store.js`: those decided renames (currently the Vijayanagara polity) are applied by the sync only while the live record still has the old name, so an administrator's own edit is never overwritten. The public open-data packets under `public/data/open` are regenerated by `npm run build` (or `node scripts/generate-open-datasets.mjs`) and should be committed when the repository data changes. The live HTML starts the `/api/dataset` request early (`public/early-dataset.js`) and the endpoint is sent with `Cache-Control: no-cache` so browsers revalidate with the ETag; purge the Cloudflare cache for `/`, `/index.html` and `/sw.js` after a deploy.

Existing administrator dataset snapshots are not overwritten during deployment. That separation protects edits already made on the live server: the public application uses the reviewed bundled release, while MariaDB keeps its own permanent revision history until an administrator deliberately imports, reconciles and saves a newer complete dataset revision.

### Why a deploy can leave the old site running

A deploy builds and tests the new revision first; if anything fails, the old version keeps serving and the site looks unchanged. Two causes have happened:

- **Node older than 22.** Use Node 22 (the Dockerfile does). Node 20 and earlier have no global `navigator`, which broke a test (`src/visit-ping.js` now reads it through `globalThis`), and the Capacitor tools for the mobile apps need Node 22 too. Check with `node -v` on the server.
- **Stale `node_modules`.** After pulling a change to `package.json`, run `npm ci`. The Capacitor packages are development dependencies only (the web app does not import them), so a server that installs with `--omit=dev` is fine.

When the site does not change after a deploy, read the first failing line of the build or `update-live.sh` output: a failing test, a failed install or a failed migration all stop the new version.

### Coolify deployment and discovery synchronization

**Automatic deploys and migrations.** Pushing to `main` can deploy and migrate the live server with no manual step, in either of two ways:

1. In Coolify, open the application, enable automatic deployment from the Git source (webhook) and save. Nothing in the repository is needed.
2. Or use `.github/workflows/deploy-live.yml`: on every push to `main` it runs `npm test` and then calls Coolify's deploy webhook, so a failing test blocks the deploy. It stays idle until you add two repository secrets, `COOLIFY_DEPLOY_URL` (the webhook URL from the application's Webhooks page) and `COOLIFY_TOKEN` (an API token allowed to deploy). Use one way, not both, or every push deploys twice.

Either way the migration runs by itself: the container's start command is `npm run db:migrate && npm run db:sync-dataset && npm start`. If a migration fails the new container exits and Coolify keeps serving the previous one only when the application has a health check configured, so set one (the app's `/api/health` route) and read the deployment log after the first automatic run. Write migrations so they can be run twice (`CREATE TABLE IF NOT EXISTS`, guarded `ALTER`), because a restart reruns the command. The larger `db:sync-research-discovery` step below is still run by hand.

Coolify builds the commit available on its configured remote branch. It cannot deploy local commits or uncommitted files that have not been pushed. Enable Coolify's Git webhook/automatic deployment if every push to `main` should create a new deployment; otherwise use **Redeploy** after pushing.

The container startup command applies MariaDB migrations, merges the committed
public dataset into a new revision when needed, and then starts the service.
This keeps the public counters aligned with GitHub Pages without overwriting
reviewer-edited scalar values. After a discovery-source refresh, run the larger
discovery synchronization separately from the **portal application container**:

```sh
cd /app
npm run db:migrate
npm run db:sync-dataset
NODE_OPTIONS=--max-old-space-size=1024 npm run db:sync-research-discovery
```

The first two commands above are safe diagnostics/retries; normal Coolify
startup already runs them. The third command remains explicit because it
updates the separate 35,061-row research intake queue and may require a larger
Node memory allowance.

Do not run these commands in the MariaDB container or an old host clone. The application container should report `DB_HOST=database` when it uses the bundled Compose/Coolify MariaDB service:

```sh
printenv | grep -E '^(DB_HOST|DB_NAME|DB_USER)='
```

`db:sync-research-discovery` reads the approximately 19 MB generated discovery index and atomically upserts 35,061 records. It currently prints its summary only after all batches complete, so a quiet Coolify terminal does not necessarily mean the process has stopped. The expected corpus is:

| Intake | Records |
| --- | ---: |
| BharatRajya history discovery records | 25,579 |
| WhatIsIndia inscription/corpus records | 9,283 |
| WhatIsIndia failed-page repair leads | 152 |
| BharatRajya source catalogue | 47 |
| **Total** | **35,061** |

These are discovery leads stored separately in `research_discovery_records`, defaulting to `needs-review`. They do not change the Atlas schema version and do not become public historical claims until their underlying sources are independently verified and a reviewed canonical record is published. Repository refreshes update source payloads but retain Admin editorial metadata, citations and review decisions.

Verify the migration and row count against the exact database used by the application:

```sh
node --input-type=module -e "
import { pool } from './server/db.js';
const migrations = await pool.query(
  \"SELECT version FROM schema_migrations WHERE version='010_research_discovery_records.sql'\"
);
const rows = await pool.query('SELECT COUNT(*) total FROM research_discovery_records');
console.log({
  migrationApplied: migrations.length === 1,
  discoveryRecords: Number(rows[0].total)
});
await pool.end();
"
```

Expected: `migrationApplied: true` and `discoveryRecords: 35061`.

Common failures:

- `Missing script`: the container image predates the synchronizer or the terminal is not in `/app`.
- `research_discovery_records doesn't exist`: migration `010_research_discovery_records.sql` was not applied to this database.
- `ECONNREFUSED`: `DB_HOST` points to the wrong service; in the bundled deployment it is `database`.
- `ER_ACCESS_DENIED_ERROR`: the portal and MariaDB credentials do not match.
- packet-size errors: increase MariaDB `max_allowed_packet`; the bundled Compose service sets it to 1 GB.
- exit status `137`: raise the portal container memory limit and rerun with the `NODE_OPTIONS` value above.

The public `/api/dataset` endpoint is a separate canonical snapshot. `db:sync-dataset` advances that revision; `db:sync-research-discovery` only refreshes the private discovery/review queue. If the application container sees a newer dataset revision while the public endpoint still returns an old one, check that DNS and the reverse proxy route the domain to this Coolify service rather than a legacy systemd deployment.

## Reviewer and administrator operation

- Administrators approve accounts and appoint `reviewer`, `verification-officer` or `exporter` roles from the live administration API.
- Reviewers process `/api/reviews/queue`; a reviewer cannot approve their own contribution, and Kannada translations require all six scholarly checks.
- Evidence assignments are permanent MariaDB rows at `/api/evidence/assignments`; the browser is only a view/editor for the live service and does not become the source of truth.
- Every evidence task requires at least one source citation, added at `POST /api/evidence/assignments/:taskId/citations` and stored as its own permanent `evidence_task_citations` row. The server rejects a move to `awaiting-review` or `complete` (HTTP 422) until a task has one. Citations are add-only: there is no update or replace endpoint, so submitting a new reference never overwrites or removes one already recorded against that task.
- Evidence assignment history, reviewer notes, source citations and ready-for-promotion counts are live workflow aids. They help reviewers coordinate P1/P2 work but do not publish records without a validated dataset revision and approved static release.
- Keep at least two qualified reviewers active before accepting public submissions. Review the release-readiness panel before every publication.

## Release to the static site

The live administrator workspace stores complete dataset revisions in MariaDB. After reviewers approve community proposals and an administrator has reviewed the current dataset revision, set `SNAPSHOT_PUBLISHER_ID` to the releasing administrator and run `npm run publish:static`. This runs the approved-only export, validation and production build. Review `public/data/approved-community.json`, record the dataset revision and snapshot hash, then publish the resulting static build through the existing GitHub Pages workflow. The live database and private files are never deployed to Pages.

## Before public launch

Password-reset delivery is implemented with one-time hashed tokens and Resend's HTTPS API. Before launch, test delivery and expiry against the public `APP_ORIGIN`. Still add verified-email delivery, administrator MFA, a production secrets manager, central rate limiting, malware scanning for uploads, database least-privilege users, monitoring, backups, and final terms/privacy text. Run the service only behind HTTPS.

### Account-flow smoke test

After every authentication release: register a fresh address; verify its pending state; approve it from the Administration workspace; sign in and submit a draft; request a password reset; use the link once; confirm the old password and existing sessions no longer work; then suspend and reactivate the test account. Do not perform this test on a real contributor account.

## Cloudflare Web Analytics and the Content Security Policy

The server sends `script-src 'self'` (see `server/app.js`, pinned by `test/berunda.test.js`). If Cloudflare **Web Analytics
automatic setup** is on for the zone, Cloudflare injects `static.cloudflareinsights.com/beacon.min.js` and a small inline
script into the HTML at the edge. The browser blocks both and logs two "violates the following Content Security Policy
directive" console errors. Nothing breaks, but no analytics are collected. To clear the errors, switch off automatic
setup (Cloudflare dashboard, Analytics & Logs, Web Analytics, the site, Manage site, Disable). Allowing the beacon instead
would mean adding `https://static.cloudflareinsights.com` to `script-src` and `https://cloudflareinsights.com` to
`connect-src` and relaxing the test, and the inline part would still need a hash that changes with Cloudflare's snippet.

## Species data and Kannada names

The `#species` page reads static JSON from the build, so deploying it needs no database migration and no
`db:sync-dataset`. The server change is only the `species` record type in `server/app.js`; `contributions.record_type`
is a free `VARCHAR(80)`. See [species](species.md) for how names are imported, reviewed and published.

The species page loads recent sightings from the GBIF API in the browser, so the server CSP now allows
`connect-src 'self' https://tile.openstreetmap.org https://api.gbif.org`. If a CDN or proxy sets its own CSP, add
`https://api.gbif.org` there too. The new public endpoint `GET /api/species/community` is covered by the normal
deployment; `npm run species:export-names` (run on the server) writes approved names back to the repository file.

## Visitor statistics

Run `npm run db:migrate` to add migration `016_site_visits.sql`, then redeploy. See [visitor statistics](visitor-stats.md) for what is counted, what is not, and the privacy sentence to add.
