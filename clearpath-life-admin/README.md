# ClearPath — Make room for life

ClearPath is a local-first personal life-admin workspace designed to reduce mental load. It gives people one calm place to capture tasks, keep bills and renewals visible, and make steady progress on meaningful goals.

## Why this problem matters
Everyday responsibilities are scattered across notes, calendars, messages, paper reminders and memory. That fragmentation can make small but important commitments easy to forget. ClearPath explores a unified, low-friction place to organize those commitments without overwhelming users.

## Frontend features
- Responsive, polished dashboard with mobile navigation
- Tasks, bills/renewals and personal goals in one workspace
- Create, edit, complete and delete items
- Due dates, optional notes, bill amounts and goal progress
- Dashboard summary cards, upcoming items and goal previews
- Search across saved items; press `/` or `Ctrl/Cmd + K`
- Sorting and filtering in each section
- Light/dark theme preference
- Helpful daily nudges
- Local persistence using browser `localStorage`
- Basic export-free-by-default privacy: entries stay in the current browser on the current device
- Accessible labels, keyboard shortcuts and responsive layouts

## Run locally
Open `index.html` in a modern browser. Tailwind CSS is loaded from its CDN; no build step is required.

## Important prototype limitations
This is a functional frontend prototype, not yet a multi-user cloud product. Browser-local data does not automatically sync across devices and may be lost if browser storage is cleared. Do not store passwords, financial account credentials, identity documents or other highly sensitive information here.

## Roadmap to a scalable product
1. **Foundation:** TypeScript, component system, automated tests, linting and CI.
2. **Accounts & sync:** secure authentication, server-side authorization, PostgreSQL, encrypted transport, backups and data export/delete controls.
3. **Reliable reminders:** opt-in email, push and calendar integrations with time-zone support and notification preferences.
4. **Trust & safety:** threat modelling, privacy policy, data retention controls, consent, accessibility audits and abuse reporting.
5. **Scale:** API versioning, observability, rate limiting, queues, caching, disaster recovery and staged deployments.
6. **Inclusive global product:** localization, multiple currencies, regional date formats, low-bandwidth support and offline-first sync conflict handling.

## Suggested architecture for the next phase
- Frontend: TypeScript + React/Next.js or a similarly maintainable component framework
- API: REST or typed RPC with schema validation
- Data: PostgreSQL with per-user ownership checks and migrations
- Background jobs: reminder queue with retries and idempotency
- Deployment: CI/CD, preview environments, health checks and rollback support

## Author
Developed by **Idowu Ojikutu 2026**.

ClearPath's goal is not to claim it can serve billions today; it is to start with a clear, common problem and build toward reliability, privacy, accessibility and localization from the beginning.


## Backend foundation (new)
ClearPath now includes an optional, dependency-free Node.js backend:
- **Workspace API:** `GET /api/sync` and `PUT /api/sync` persist the browser's ClearPath data groups in a server-side JSON workspace.
- **Server backups:** `POST /api/backups` creates a timestamped backup; `GET /api/backups` lists available backups; `POST /api/backups/restore-latest` restores the latest snapshot.
- **Health check:** `GET /api/health` reports whether the API is running.
- **Same-origin app hosting:** the Node server serves the frontend and API from one origin, so the sync panel can connect without extra frontend configuration.

### Start the backend
Requires Node.js 18 or newer. From this folder run:

```bash
npm start
```

Then open `http://127.0.0.1:3000`. The app's **Cloud sync & server backups** panel will connect to the API. Backend data is written under `data/`, which is excluded from Git.

### Security status
This is a backend foundation for local development, not a production multi-user service. It currently has no login, user-level authorization, HTTPS termination, database, or encrypted-at-rest data. Bind it to localhost for local use. Before hosting publicly or allowing multiple people to use it, add authentication and per-user access controls, HTTPS, a production database, validated migrations, rate limits, secure backup retention, and privacy/data deletion workflows. Do not store sensitive personal information.


## Backend productivity features (new)
- **Smart reminder planner:** create dated reminders in the Node.js backend, review them in date order, and mark them complete or reopen them. These are in-app reminders; this prototype does not send push, SMS or email notifications.
- **Backend activity log:** stores a rolling history of the latest 100 reminder actions and lets the dashboard display recent activity.
- New endpoints: `GET/POST /api/reminders`, `PATCH /api/reminders/:id`, and `GET/POST /api/activity`.
- Reminder and activity records are stored in the local `data/` directory alongside the existing workspace data.

Run `npm start` and open `http://127.0.0.1:3000` to use these features. The backend remains a single-user local-development prototype; do not expose it publicly without authentication, per-user authorization, HTTPS, rate limiting and production storage.


## Latest productivity features
- **Weekly Planner:** create and remove personal time blocks by weekday and time. Your plan is saved locally in the browser.
- **Bills Forecast:** summarizes unpaid bills due within the next 30 days, totals their recorded amounts in Nigerian naira, flags overdue bills, and lists upcoming payments.
- The forecast reads the existing ClearPath bills data, so there is no need to enter bill information twice.

These two additions are frontend features and use browser storage for the weekly plan. The weekly plan is not yet included in backend cloud sync or server backup. The app remains a local-development prototype; do not use it as a public multi-user service without authentication and per-user authorization.


## Additional personal management features
- **Personal Budget Tracker:** records income and expenses, shows monthly income, spending and balance in Nigerian naira (₦), and lets users remove incorrect entries.
- **Contacts & Follow-ups:** stores a name, optional phone number, follow-up reason and due date; follow-ups can be marked complete or deleted.
- Both features use browser local storage. Their data is not currently included in backend cloud sync or server backup, and should be treated as device-local information.
