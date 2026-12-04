# Shannon Home Care

A TypeScript home-care scheduling and timekeeping MVP. The web UI is React + Vite; the API is NestJS; PostgreSQL is hosted by Supabase; Prisma manages the schema.

## What is in this first build

- Admin sign-in and role-protected API routes
- Client roster with care type, contact details, hourly client rate, and nurse/government-approved daily and weekly hour caps
- Worker roster with hourly wage
- Admin-created weekly shifts assigned to a worker and client, by day and start/end time
- Worker time clock tied to assigned shifts; admins approve completed records
- Weekly approved-hours and gross-wage summary
- Responsive dashboard and navigation

Payroll planning assumption from the owner: workers are employees and are paid weekly. The current implementation uses weekly reporting periods; statutory deduction calculations remain a follow-on item.

Health card numbers and detailed clinical records are deliberately not fields in this MVP. Do not enter real client data until the organization has confirmed its privacy obligations and hosting/data-location needs. Use synthetic records during development.

## Requirements

- Node.js 20 or later and npm
- A Supabase PostgreSQL project (free for development; free projects can pause and have no automatic backups)

## Run in VS Code

1. Open this `shannon-home-care` folder in VS Code.
2. In the Supabase dashboard, create a project. For Canadian data residency, choose a Canada region if offered for your project and verify the current service terms.
3. Copy `.env.example` to `apps/api/.env`. Fill in the database URLs, a long random JWT secret, and a bootstrap admin email/password. Do not commit `.env`.
4. In a terminal, run `npm install`.
5. Run `npm run db:generate`, then `npm run db:migrate`, then `npm run db:seed`.
6. Run `npm run dev` and open `http://localhost:5173`.

For local use without Supabase, point both database URLs at a local PostgreSQL server. The browser stores only the signed-in session token; application records are served by the API.

## Notes / boundaries

- Time totals are calculated from clock timestamps. Admins approve completed entries before they count toward the gross-wage summary.
- Payroll currently summarizes approved hours and gross wages. It does not calculate official CRA withholdings, CPP/CPP2, EI, overtime, vacation pay, or remittances. CRA deductions depend on each employee's TD1 amounts and year-to-date payroll as well as the employer's pay-cycle setup. Use CRA's Payroll Deductions Online Calculator or payroll software until the payroll module is reviewed and implemented for those rules.
- Use a paid/production-grade service with tested backups before relying on this system for operations or sensitive personal information.

## Project layout

```
apps/api       NestJS API and Prisma schema
apps/web       React + Vite front end
```
