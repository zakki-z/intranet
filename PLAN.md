# penrose intranet: build plan

A clickable, backend-free mock of the Penrose internal hub. Everything runs in the
browser; state persists in `localStorage` and can be reset from the user menu.

## Stack

Bun, Next.js 16 (App Router, `cacheComponents`), React 19, TypeScript strict,
Tailwind CSS 4, shadcn/ui (Radix base), lucide-react, Recharts, react-markdown.

## Routes

| Route | Module | Permission |
| --- | --- | --- |
| `/` | Dashboard | `dashboard.view` |
| `/academy`, `/academy/library`, `/academy/generate`, `/academy/team`, `/academy/[id]` | Academy | `academy.view` (+ `academy.generate`, `academy.team`) |
| `/knowledge`, `/knowledge/[slug]` | Knowledge Base | `knowledge.view` (+ `knowledge.restricted`) |
| `/documents?folder=` | Documents (simulated Drive) | `documents.view` (+ `documents.upload`, `documents.share`) |
| `/people`, `/people/[id]`, `/people/org-chart`, `/people/teams` | People & Teams | `people.view` (+ `people.contact`) |
| `/hr`, `/hr/leave`, `/hr/attendance`, `/hr/onboarding`, `/hr/documents` | HR & Administration | `hr.view` (+ `hr.team`, `hr.all`) |
| `/projects`, `/projects/[id]` | Projects | `projects.view` (+ `projects.confidential`, `projects.edit`) |
| `/assistant` | AI Assistant (demo) | `assistant.use` |
| `/support`, `/support/[id]` | IT & Support | `support.view` (+ `support.triage`) |
| `/admin`, `/admin/roles`, `/admin/departments`, `/admin/audit` | Access Management | `admin.view` |

Unknown routes render `not-found.tsx`; unknown IDs render an inline not-found
state; routes the current role cannot open render an "access denied" page.

## Data model (`src/data`)

- `types.ts`: every entity type (Employee, Department, Team, Project, Task,
  Announcement, NewsItem, CalendarEvent, Programme, Lesson, Quiz, Resource,
  Enrolment, KbCategory, KbArticle, DriveItem, LeaveRequest, AttendanceRecord,
  OnboardingChecklist, EmployeeDocument, Ticket, Notification, AuditEntry).
- One seed file per domain (`people.ts`, `projects.ts`, `academy.ts`,
  `knowledge.ts`, `documents.ts`, `hr.ts`, `support.ts`, `company.ts`).
- Dates are generated with `daysFromNow(n)` at seed time. The store keeps
  `seededAt`; when the demo is reopened on a later day every ISO date in the
  saved state is shifted forward by the gap, so the demo never looks stale.
- IDs are stable and cross-referenced (`e06` is Imane Chraibi everywhere).

## State and services

- `src/lib/store`: a tiny external store (`useSyncExternalStore`). The server
  snapshot is `null`, so the server and the first client render both show the
  shell skeleton, then the client swaps in the saved state: no hydration
  mismatch. Writes go to `localStorage`; other tabs sync via the `storage` event.
- `src/lib/permissions.ts`: the single permission matrix (permission × role),
  route → permission map and role personas. Admin edits a copy held in the
  store, so changes apply live.
- `src/lib/services/*`: the only layer the UI talks to. Each domain exposes a
  hook (`usePeople`, `useHr`, `useSupport`, …) returning scoped queries and
  actions with permission checks, notifications and audit entries. A real API
  replaces these hooks' internals (for example with React Query) without
  touching components.

## Component structure

- `src/components/ui`: shadcn primitives.
- `src/components/shell`: sidebar, top bar, command palette, notifications,
  user menu, role switcher, access guard, skeletons.
- `src/components/common`: page header, empty state, status badges, avatar,
  stat cards, markdown renderer, sub-navigation.
- `src/components/<module>`: one folder per module with its views. Route files
  in `src/app` stay thin and render a client view.

## Build order

1. Setup, tokens, shell, roles and permissions
2. Data model, seed data, services
3. Dashboard, People, Projects, Knowledge Base
4. Academy, Documents, HR, IT & Support
5. AI Assistant, Access Management, global search
6. Polish: empty/loading/not-found states, mobile, dark mode, README
