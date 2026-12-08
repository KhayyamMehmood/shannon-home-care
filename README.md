# Shannon Home Care

A TypeScript home-care scheduling and timekeeping application. The web UI is React + Vite; the API is NestJS; PostgreSQL is managed by Prisma and can be hosted on Supabase.

## What is in this first build

- Admin sign-in and role-protected API routes
- Client roster with DOB, contact details, encrypted PHN, billing rate, AHS monthly hours and daily/weekly limits
- Worker roster with hourly wage
- Admin-created weekly shifts assigned to a worker and client, by day and start/end time
- Worker time clock tied to assigned shifts; admins approve completed records
- Weekly approved-hours and gross-wage summary
- Responsive dashboard and navigation

Payroll planning assumption from the owner: workers are employees and are paid weekly. The current implementation uses weekly reporting periods; statutory deduction calculations remain a follow-on item.

PHNs are encrypted by the API with AES-256-GCM and only returned to administrator sessions. The encryption key must be stored separately from the database. This implementation is not a privacy or compliance certification. Keep using synthetic client and caregiver information until the organization has reviewed its privacy obligations, hosting/data flows, access controls, backup plan and deployment. Never put real client data in GitHub or the public demo site.

## Requirements

- Node.js 20 or later and npm
- A Supabase PostgreSQL project (free for development; free projects can pause and have no automatic backups)

## Run in VS Code

1. Create a Supabase project and select **Canada (Central)** if it is available. Region choice is fixed for a project. The free plan is for development: it can pause after inactivity and has no automatic database backups.
2. Copy `apps/api/.env.example` to `apps/api/.env`. Set `DATABASE_URL` to Supabase's transaction-mode pooler URL and `DIRECT_URL` to its session-mode pooler URL from Supabase's **Connect** panel. URL-encode reserved characters in the database password before placing it in either URL (for example, `%` as `%25`, `$` as `%24`, and `,` as `%2C`). The long-running Nest API and Prisma migrations use `DIRECT_URL`; Prisma tooling can use `DATABASE_URL` where a pooled connection is appropriate. Set `JWT_SECRET`, `PHN_ENCRYPTION_KEY`, `BOOTSTRAP_ADMIN_EMAIL`, and `BOOTSTRAP_ADMIN_PASSWORD` to private values. Generate the PHN key locally with Node's `crypto.randomBytes(32).toString('base64')`. Never commit or share these values.
3. Run `npm install`, `npm run db:generate`, `npm run db:migrate`, and `npm run db:seed` from the repository root. The seed creates only the administrator from the bootstrap variables; it does not insert client or caregiver records.
4. Copy `apps/web/.env.example` to `apps/web/.env`; set `VITE_API_URL=/api` for local development. Run `npm run dev` and open `http://localhost:5173`.
5. To deploy the API with Render, connect this GitHub repository as a Blueprint and use the root `render.yaml`. In the Blueprint setup, provide the Supabase transaction-mode `DATABASE_URL`, session-mode `DIRECT_URL`, bootstrap admin email/password, and `WEB_ORIGIN` (`https://shannon-home-care.shannonhomecare.workers.dev`). Render generates `JWT_SECRET` and the PHN encryption key. The service runs migrations and the administrator-only seed before startup. Keep the bootstrap credentials and generated PHN key private; keep the same PHN key across redeploys or existing PHNs will no longer decrypt.
6. After Render deploys, copy its API HTTPS URL. Set `VITE_API_URL` to that URL in the frontend build environment, rebuild `apps/web`, then deploy the output with Wrangler. For local development, use `VITE_API_URL=/api`; Vite proxies that path to `http://localhost:4000`.

When `VITE_API_URL` is set, the admin app requires an administrator login and reads/writes clients, caregivers, shifts, timesheets, and company settings through the API. Without it, the app stays in local demo mode. The caregiver portal uses the same API login and assigned shift/time endpoints.

The included Render configuration is for a low-cost demo deployment. Render currently has no Canadian region, so API traffic would leave Canada even if the Supabase database is in Canada. Do not enter real client PHNs or other sensitive health information into this deployment; use fictional records until hosting, privacy, security and backup arrangements have been reviewed and selected for the organization's obligations.

## Notes / boundaries

- Time totals are calculated from clock timestamps. Admins approve completed entries before they count toward the gross-wage summary.
- Payroll currently summarizes approved hours and gross wages. It does not calculate official CRA withholdings, CPP/CPP2, EI, overtime, vacation pay, or remittances. CRA deductions depend on each employee's TD1 amounts and year-to-date payroll as well as the employer's pay-cycle setup. Use CRA's Payroll Deductions Online Calculator or payroll software until the payroll module is reviewed and implemented for those rules.
- Supabase Free can pause after a week of low activity and does not provide automatic database backups; export manual backups and upgrade before depending on the system for operations. Supabase says region selection controls the primary data location but is not by itself proof of regulatory compliance.

## Project layout

```
apps/api       NestJS API and Prisma schema
apps/web       React + Vite front end
```
