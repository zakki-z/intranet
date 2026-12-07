# penrose intranet (clickable mock)

A demo-ready frontend for the internal hub of Penrose, a software and AI company with studios in Brighton (UK) and Oujda (Morocco). It exists to validate structure and UX before the real product is built. Every module is navigable and interactive. There is no backend.

## Run it

Requires [Bun](https://bun.sh) 1.3 or later.

```bash
bun install
```

```bash
bun run dev
```

Open http://localhost:3000.

Other scripts:

| Command | What it does |
| --- | --- |
| `bun run build` | Production build |
| `bun run start` | Serve the production build |
| `bun run typecheck` | Generate route types, then `tsc --noEmit` |
| `bun run lint` | ESLint (Next.js core web vitals + TypeScript rules) |
| `bun run check` | Type check, lint and build in one go |

Stack: Next.js 16 (App Router, Cache Components), React 19, TypeScript (strict), Tailwind CSS 4, shadcn/ui (Radix), lucide-react, Recharts, react-markdown.

## 5-minute demo script

You start as **Imane Chraibi**, a software engineer in Oujda (Employee role).

1. **Dashboard (0:00).** Point out the greeting, stats, announcements for the Oujda studio, company updates and upcoming events. Add a task ("Prepare sprint demo", tomorrow, High), then tick another one off and use **Undo** in the toast.
2. **Search (0:40).** Press **⌘K** (Ctrl+K). Type `redis` to see the article, people, files and the Academy programme in one place. Pick *Using the shared Redis cluster*: a Markdown article with a table of contents, author and last-updated date.
3. **AI Assistant (1:10).** Open **AI Assistant** and click *Who works on Lumen?*. The answer streams in and cites its sources. Then ask *What is the salary review process?*: as an Employee the assistant says the source is restricted for your role.
4. **Leave request (1:45).** Go to **HR & Admin → Leave**, click **Request leave**, pick two days next month and submit. Your balance updates and your manager is notified.
5. **Switch to Manager (2:15).** Use **Viewing as** in the top bar and choose *Manager* (Daniel Okafor). Navigation changes, a banner on the dashboard shows leave waiting for approval and the bell has a new notification. Open **Leave → Approvals** and approve Imane's request with a note.
6. **Academy (2:50).** Open **Academy → Team progress** to see the chart for Daniel's reporting line. Then open **Generate assignment**, choose Docker / Advanced, generate, and save it.
7. **Documents (3:20).** Open **Documents → Projects → Lumen**. Open *Lumen phase two brief*, check its version history, upload a new version and share it with a colleague. Note the **Finance** folder is locked for most roles.
8. **Switch to Admin (3:50).** Choose *Admin* (Youssef Amrani). In **IT & Support** triage the unassigned ticket: assign it, set priority and add an internal note. In **Access Management → Roles & permissions**, untick *Use the AI assistant* for Employee.
9. **Prove it (4:30).** Switch back to *Employee*. The AI Assistant has gone from the navigation and `/assistant` shows an access-denied page. Back as Admin, **Audit log** lists everything you just did.
10. **Wrap up (4:50).** Toggle dark mode, then use the user menu → **Reset demo data** to start over.

## Roles

| Role | Persona | Sees |
| --- | --- | --- |
| Admin | Youssef Amrani, IT & Systems Lead (Oujda) | Everything, including Access Management and ticket triage |
| HR | Hannah Whitfield, Head of People & Culture (Brighton) | Every employee's leave, attendance, onboarding, documents and training |
| Manager | Daniel Okafor, Engineering Manager (Brighton) | Their reporting line, leave approvals, confidential projects, restricted folders |
| Employee | Imane Chraibi, Software Engineer (Oujda) | Their own records and company-wide content |
| Intern | Rayan Ziani, Software Engineering Intern (Oujda) | Like Employee, but no phone numbers, uploads or sharing; currently onboarding |

All permissions live in one matrix, [`src/lib/permissions.ts`](src/lib/permissions.ts). Admin edits a copy in **Access Management → Roles & permissions**, and the change applies immediately to navigation, routes and actions. The Admin's access to Access Management is locked so nobody can lock themselves out.

## What is mocked

- **Data.** About 25 fictional people, 7 projects, 21 knowledge base articles, 6 Academy programmes, 24 library resources, a folder tree of ~45 files, leave, five weeks of attendance, onboarding checklists, tickets and notifications. All in [`src/data`](src/data), typed in [`src/data/types.ts`](src/data/types.ts). Dates are generated relative to today; if you reopen the demo on a later day, saved data is shifted forward by the gap so it never looks stale.
- **Persistence.** Everything you change is stored in `localStorage` under `penrose-intranet-demo`. **Reset demo data** in the user menu (or ⌘K → *Reset demo data*) restores the seed. Other tabs stay in sync.
- **Authentication.** None. The role switcher swaps the current user.
- **Google Drive.** The Documents module is a simulated Drive connection. Uploads record only a file's name and size; nothing leaves the browser.
- **AI.** The assistant is keyword retrieval over the mock data with templated answers and simulated streaming. The assignment generator fills templates per topic and level. No model or external API is called.
- **Notifications, downloads, video playback and "Open in Drive"** are simulated with toasts or placeholders.

## Project structure

```text
src/
  app/                 Thin route files (one per page) and the root layout
  components/
    ui/                shadcn/ui primitives
    shell/             Sidebar, top bar, command palette, role switcher, access guard, skeletons
    common/            Page header, empty states, status pills, avatars, Markdown, wordmark
    <module>/          Views for dashboard, academy, knowledge, documents, people, hr, projects, assistant, support, admin
  data/                Types and seed data
  lib/
    permissions.ts     Roles, personas, permission matrix, route → permission map
    store/             localStorage-backed store (useSyncExternalStore) and seed state
    services/          The only layer the UI talks to: one hook per domain
```

How state avoids hydration mismatches: the store's server snapshot is `null`, so the server render and the first client render both show the shell skeleton; the saved state is swapped in straight after hydration. Pages export `instant = false` because their content renders on the client from that store.

## What a real version would need

- **Identity and access.** SSO with Google Workspace (both entities), roles and groups from the identity provider, server-side permission checks on every API call (the client checks here are for UX only), and an audit log written by the server.
- **A real API behind the service layer.** Replace the hooks in `src/lib/services` with data fetching (for example React Query or server components with `use cache`), add loading and error states per request, optimistic updates and pagination. Components already call only these hooks.
- **Database.** Postgres for people, HR, tickets, training progress and audit; object storage for HR documents. Data residency and retention rules for UK and Moroccan employee data (UK GDPR and Morocco's Law 09-08).
- **Integrations.** Google Drive API for Documents (with real sharing and permissions), Google Calendar for events and leave, payroll/HRIS for balances and payslips, an email/Slack notification service, and an LMS or video host for Academy content.
- **Knowledge base authoring.** An editor, review workflow, versioning and full-text search (Postgres FTS or a search service).
- **AI assistant.** Retrieval over the real knowledge base and Drive with per-user permission filtering at query time, a hosted model, citation checking, evaluation sets, logging, and a clear data-handling policy.
- **Operations.** Monitoring, error tracking, backups, accessibility audit (WCAG 2.2 AA), localisation if French or Arabic are needed later, and end-to-end tests for the key flows.
