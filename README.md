# Coop

Coop is a JavaScript and React prototype for a multi-tenant cooperative management platform. The app starts on a public landing page. A cooperative owner can create a demo workspace by entering organization details, choosing a branch setup, and selecting a workspace color. The dashboard then reflects that cooperative name, branch, and chosen color.

The source is split into reusable React components under `src/components`, with dashboard sample data in `src/data` and local demo workspace storage in `src/utils`.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Prototype status

The landing page, onboarding flow, branding preview, platform-owner console, member portal, pricing request, and cooperative workflows use client-side interactions and browser local storage only. Demo features include CSV member import with duplicate checks and a review step, sample CSV exports, loan-stage updates, illustrative repayment and policy calculations, branch setup, branch-scoped team role assignments with permission checklists, a sample member dashboard for savings/shares/loans/activity/profile, sample ledger entries, and a local audit view. Team access can be drafted for a new invite or linked to an existing member profile; role templates and the role setup assistant are local guidance only, and no invitation email or login is created. The member portal is a demo preview with a sample-member picker, not an authenticated member login.

The platform-owner console is **not authenticated** and contains sample organizations. Its demo controls include a society directory and local society creation, suspend/activate status, illustrative usage and SaaS subscription estimates, simulated health indicators, a browser-local audit log, local announcement drafts/history, validated society-scoped JSON export/restore, and redacted example error logs. None of these controls operate a real service or send messages. This is not a secure super-admin system: data saved in local storage is not an authoritative or secure tenant database, usage and revenue values are examples, and the health page is not live monitoring. A workspace backup contains local demo data only; other society backups contain metadata only.

The demo does not provide real tenant isolation, role enforcement, member authentication, payment/disbursement, Excel workbook import, production audit logging, real billing, live monitoring, or remote database backups/restores. The superadmin console cannot access or move real cooperative or member funds. Do not enter real member or financial information. Before production use, build a backend that enforces tenant isolation and role permissions on every request, and independently validate financial rules and ledger workflows.

Production super-admin work should include separate MFA-protected identity, least-privilege support access with tenant consent, detailed immutable logs, and audited billing/support operations. Never use browser-only controls to access or alter real tenant data.
