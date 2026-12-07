import { daysFromNow } from "@/lib/dates";
import type { KbArticle, KbCategory } from "./types";

export const KB_CATEGORIES: KbCategory[] = [
  { id: "documentation", name: "Documentation", description: "How our systems and projects work." },
  { id: "standards", name: "Engineering standards", description: "The way we write, review and ship code." },
  { id: "procedures", name: "Procedures", description: "Step-by-step guides for everyday requests." },
  { id: "policies", name: "Policies", description: "Company rules for both studios." },
];

type Seed = Omit<KbArticle, "updatedAt"> & { updatedDaysAgo: number };

const articles: Seed[] = [
  {
    slug: "getting-started", title: "Getting started at Penrose", categoryId: "documentation", authorId: "e03", updatedDaysAgo: 6,
    tags: ["onboarding", "new starters"], restricted: false,
    summary: "Your first week: accounts, people to meet, tools and where things live.",
    body: `Welcome to Penrose. This page covers what to expect in your first week, whether you are joining the Brighton or the Oujda studio.

## Your first day

- Collect your laptop from IT. Brighton starters see Charlie Dawson, Oujda starters see Youssef Amrani.
- Sign in to Google Workspace and set up two-factor authentication.
- Install the password manager from Self Service.
- Meet your buddy, who will have lunch with you on day one.

## Your first week

1. Complete the **Penrose Onboarding Essentials** programme in the Academy.
2. Read the [code review guidelines](/knowledge/code-review) and the [Git conventions](/knowledge/git-conventions) if you write code.
3. Book a one-to-one with your manager for the end of the week.
4. Join the #brighton or #oujda channel and introduce yourself.

## Where things live

| What | Where |
| --- | --- |
| Policies and procedures | Knowledge base |
| Contracts and payslips | HR > My documents |
| Project files | Documents > Projects |
| Laptops and access | IT & Support |

## Working across two studios

Brighton and Oujda share the same time zone for most of the year, which makes pairing easy. Morocco moves its clocks during Ramadan, so check the shared calendar before booking early meetings in that period.

> If you are unsure who to ask, ask your buddy. That is what they are for.`,
  },
  {
    slug: "lumen-architecture", title: "Lumen architecture overview", categoryId: "documentation", authorId: "e13", updatedDaysAgo: 3,
    tags: ["lumen", "rag", "llm", "architecture"], restricted: false,
    summary: "How Lumen ingests documents, retrieves passages and generates cited answers.",
    body: `Lumen is the retrieval-augmented assistant we are building for Harbourline Freight.

## Components

- **Ingestion workers** convert PDFs and scans to text, split them into passages and store embeddings.
- **Index** is a hybrid vector and keyword index, partitioned by depot and language.
- **Answer service** retrieves the top passages, re-ranks them and asks the model for a cited answer.
- **Feedback loop** captures thumbs up or down and routes low-confidence answers to a human.

## Request flow

1. A depot worker asks a question in the web app.
2. The answer service rewrites the query and retrieves 30 candidate passages.
3. A cross-encoder re-ranks them and keeps the top 6.
4. The model answers using only those passages and returns citation IDs.
5. If confidence is below 0.55, the UI offers to escalate to the depot supervisor.

## Multilingual index

Phase two adds French and Arabic content. Each passage stores its language, and queries are embedded with a multilingual model so an English question can match a French manual. See the [LLM evaluation guide](/knowledge/llm-evaluation) for how we measure this.

## Operations

- Logs and traces go to the shared observability stack.
- Index rebuilds run nightly and take about 40 minutes.
- The on-call rota follows the [incident severity levels](/knowledge/incident-severity).`,
  },
  {
    slug: "local-dev-setup", title: "Local development environment", categoryId: "documentation", authorId: "e10", updatedDaysAgo: 11,
    tags: ["docker", "setup", "tooling"], restricted: false,
    summary: "Install the tools, clone the repos and run any project locally with Docker Compose.",
    body: `Every Penrose project runs locally with Docker Compose. This guide gets a new laptop ready in about an hour.

## Install the basics

- Homebrew (macOS) or the Windows Subsystem for Linux
- Docker Desktop, with at least 8 GB of memory allocated
- Node 24 via \`fnm\`, Python 3.13 via \`uv\`
- The GitHub CLI, signed in with your company account

## Clone and run

\`\`\`bash
gh repo clone penrose/lumen
cd lumen
cp .env.example .env
docker compose up
\`\`\`

The first run pulls the base images described in [Docker image standards](/knowledge/docker-standards).

## Common problems

### Ports already in use

Another project is probably still running. Run \`docker compose ls\` and stop it.

### Slow file sync on macOS

Enable VirtioFS in Docker Desktop settings.

## Getting help

Ask in #dev-environment or raise a ticket under IT & Support with the category **Developer tooling**.`,
  },
  {
    slug: "redis-cluster", title: "Using the shared Redis cluster", categoryId: "documentation", authorId: "e09", updatedDaysAgo: 9,
    tags: ["redis", "caching", "platform", "atlas"], restricted: false,
    summary: "Key naming, memory limits, TTLs and when to ask for a dedicated instance.",
    body: `Most projects use the shared Redis cluster run by the Platform team. Atlas uses it as a real-time profile cache.

## Key naming

Prefix every key with the project code and a purpose:

\`\`\`text
atl:profile:{customerId}
lum:session:{sessionId}
\`\`\`

## Memory and TTLs

- Every key must have a TTL unless agreed with Platform.
- Each project has a memory quota. Atlas has 6 GB, everything else 1 GB.
- Eviction policy is \`volatile-lru\`, so keys without a TTL are never evicted. That is why TTLs are mandatory.

## Streams

Use Redis streams for small fan-out jobs. For anything that needs replay or more than a day of retention, use Kafka instead.

## When to ask for a dedicated instance

Ask Mehdi Lahlou if you need more than 2 GB, persistence guarantees, or a module that is not installed. Raise a ticket under IT & Support with the category **Infrastructure**.`,
  },
  {
    slug: "code-review", title: "Code review guidelines", categoryId: "standards", authorId: "e08", updatedDaysAgo: 14,
    tags: ["code review", "pull requests", "quality"], restricted: false,
    summary: "How to open, review and merge pull requests without slowing each other down.",
    body: `Code review is how we share knowledge and catch mistakes early. It is not a gate to show off in.

## Opening a pull request

- Keep it small. Under 400 changed lines is a good target.
- Describe why the change is needed, not only what it does.
- Link the ticket and add screenshots for UI changes.
- Mark it as a draft until CI passes.

## Reviewing

1. Respond within one working day, even if only to say when you will look.
2. Separate blocking comments from suggestions. Prefix optional ones with **nit:**.
3. Ask questions instead of making statements when you are unsure.
4. Approve when it is good enough, not when it is how you would have written it.

## Merging

- One approval is required, two for changes to authentication, payments or infrastructure.
- Squash and merge, using a [conventional commit](/knowledge/git-conventions) title.
- The author merges, not the reviewer.

## Across studios

Brighton and Oujda work the same hours most of the year, so expect same-day reviews. Use the #reviews channel if something is urgent.`,
  },
  {
    slug: "git-conventions", title: "Git branching and commit conventions", categoryId: "standards", authorId: "e10", updatedDaysAgo: 30,
    tags: ["git", "commits", "branching"], restricted: false,
    summary: "Trunk-based development, branch names and conventional commit messages.",
    body: `We use trunk-based development with short-lived branches.

## Branches

- Branch from \`main\` and keep branches alive for less than three days.
- Name them \`type/ticket-short-description\`, for example \`fix/LUM-212-citation-links\`.

## Commit messages

We follow Conventional Commits:

\`\`\`text
feat(search): add language filter to results
fix(sync): retry uploads after network loss
chore(deps): bump next to 16.4
\`\`\`

## Releases

Tags on \`main\` trigger a release. Release notes are generated from commit titles, so write them for humans.`,
  },
  {
    slug: "typescript-style", title: "TypeScript style guide", categoryId: "standards", authorId: "e11", updatedDaysAgo: 21,
    tags: ["typescript", "frontend", "style"], restricted: false,
    summary: "Strict mode, naming, error handling and the patterns we avoid.",
    body: `All new TypeScript code runs in strict mode with ESLint and Prettier on save.

## Types

- Prefer \`type\` for unions and \`interface\` for object shapes that may be extended.
- Do not use \`any\`. Use \`unknown\` and narrow it.
- Model states as discriminated unions instead of several booleans.

## Naming

- Components and types in PascalCase, functions and variables in camelCase.
- Boolean names start with \`is\`, \`has\` or \`can\`.

## Errors

Return typed results for expected failures and throw only for programmer errors. Never swallow an error without logging it.

## React

- Server components by default, client components only for interactivity.
- Keep data fetching out of leaf components.
- Write accessible markup first, then style it.`,
  },
  {
    slug: "docker-standards", title: "Docker image standards", categoryId: "standards", authorId: "e10", updatedDaysAgo: 7,
    tags: ["docker", "containers", "security"], restricted: false,
    summary: "Base images, multi-stage builds, non-root users and image scanning.",
    body: `Every service ships as a container built from our base images.

## Base images

| Runtime | Image |
| --- | --- |
| Node 24 | \`penrose/node:24-slim\` |
| Python 3.13 | \`penrose/python:3.13-slim\` |
| Go 1.25 | \`penrose/distroless-go\` |

## Rules

1. Use multi-stage builds so build tools never reach production.
2. Run as a non-root user. The base images create \`app\` for you.
3. Pin versions with digests in production manifests.
4. Keep images under 300 MB.
5. CI scans every image and blocks critical vulnerabilities.

## Example

\`\`\`dockerfile
FROM penrose/node:24-slim AS build
WORKDIR /app
COPY . .
RUN npm ci && npm run build

FROM penrose/node:24-slim
COPY --from=build /app/dist ./dist
USER app
CMD ["node", "dist/server.js"]
\`\`\``,
  },
  {
    slug: "incident-severity", title: "Incident severity levels and on-call", categoryId: "standards", authorId: "e09", updatedDaysAgo: 18,
    tags: ["incidents", "on-call", "operations"], restricted: false,
    summary: "How we classify incidents, who gets paged and how fast we respond.",
    body: `Use these levels when you raise an incident in IT & Support or the #incidents channel.

## Levels

| Level | Meaning | Response |
| --- | --- | --- |
| SEV1 | Client production down or data at risk | Page on-call immediately, 15 minutes |
| SEV2 | Major feature broken, workaround exists | Within 1 hour |
| SEV3 | Minor issue, no client impact | Next working day |

## On-call

- One engineer per week, alternating between Brighton and Oujda.
- On-call is paid as an allowance plus time off in lieu after a call-out.

## After an incident

Write a blameless review within five working days. Focus on what made the failure possible, not who pressed the button.`,
  },
  {
    slug: "llm-evaluation", title: "Evaluating LLM features", categoryId: "standards", authorId: "e12", updatedDaysAgo: 4,
    tags: ["llm", "evaluation", "ai", "rag"], restricted: false,
    summary: "Build an evaluation set before you build the feature, and track it in CI.",
    body: `Every LLM feature we ship has an evaluation set and a dashboard.

## Build the set first

- Collect 100 to 300 real questions from the client.
- Write the expected answer and the source passage for each.
- Include questions the system should refuse.

## Metrics

- **Answer accuracy**, graded by a rubric and spot-checked by people.
- **Citation precision**, the share of cited passages that support the answer.
- **Refusal rate** on out-of-scope questions.
- **Latency** at the median and 95th percentile.

## Multilingual work

For Darija, French and Arabic, keep separate sets per language and one mixed set for code-switching. Hamza Tazi maintains the harness.

## In CI

Run the small set on every pull request and the full set nightly. A drop of more than two points blocks a release.`,
  },
  {
    slug: "request-equipment", title: "Requesting equipment", categoryId: "procedures", authorId: "e04", updatedDaysAgo: 15,
    tags: ["it", "equipment", "laptops"], restricted: false,
    summary: "What you can request, approval rules and delivery times in each studio.",
    body: `Request equipment from IT & Support using **New request > Equipment**.

## Standard kit

- Laptop (MacBook Pro 14" for engineers and designers, MacBook Air for everyone else)
- One external monitor, keyboard and mouse
- Noise-cancelling headset

## Approval

Standard kit is approved automatically. Anything else under £300 needs your manager's approval. Above £300, Finance approves as well.

## Delivery times

| Studio | Typical delivery |
| --- | --- |
| Brighton | 2 to 3 working days |
| Oujda | 5 to 7 working days |

## Returning equipment

Leavers return everything on their last day. IT wipes devices before reuse.`,
  },
  {
    slug: "booking-leave", title: "Booking leave", categoryId: "procedures", authorId: "e21", updatedDaysAgo: 2,
    tags: ["leave", "holiday", "hr"], restricted: false,
    summary: "How to request annual leave, report sickness and what your manager sees.",
    body: `All leave is requested in **HR > Leave**.

## Annual leave

1. Choose the dates and leave type.
2. Add a short note if it helps your manager plan cover.
3. Your manager gets a notification and approves or declines.

Give at least two weeks' notice for more than three days off.

## Sickness

Tell your manager before 10:00 on the first day. Record it as sick leave when you are back. After seven calendar days you need a fit note (UK) or a medical certificate (Morocco).

## Balances

Your balance shows approved and pending days. Allowances are set out in the [annual leave policy](/knowledge/leave-policy).`,
  },
  {
    slug: "onboarding-new-starter", title: "Onboarding a new starter", categoryId: "procedures", authorId: "e03", updatedDaysAgo: 10,
    tags: ["onboarding", "managers", "hr"], restricted: false,
    summary: "The manager's checklist from offer acceptance to the end of the first month.",
    body: `Use the onboarding checklist in HR. It tracks who owns each step.

## Before day one

- HR sends the contract and collects right-to-work documents.
- IT orders equipment and creates accounts.
- The manager picks a buddy and plans the first week.

## First week

- A clear first task that can ship in the first fortnight.
- Daily check-ins with the buddy.
- One-to-one with the manager on Friday.

## First month

Agree a 30-day plan and review it together. HR checks in at the end of week four.`,
  },
  {
    slug: "report-security-incident", title: "Reporting a security incident", categoryId: "procedures", authorId: "e04", updatedDaysAgo: 25,
    tags: ["security", "incidents", "it"], restricted: false,
    summary: "Lost laptop, phishing email or leaked secret: what to do in the first ten minutes.",
    body: `Report anything suspicious straight away. Fast reporting matters more than being sure.

## Lost or stolen device

1. Raise an urgent incident in IT & Support.
2. IT will lock and wipe the device remotely.
3. Report theft to the police and add the reference to the ticket.

## Phishing

Do not click links. Use the **Report phishing** button in Gmail, then raise a ticket if you entered any details.

## Leaked secrets

If a key or password is committed to a repository, rotate it first, then tell IT. Removing the commit is not enough.`,
  },
  {
    slug: "expense-claims", title: "Expense claims", categoryId: "procedures", authorId: "e24", updatedDaysAgo: 40,
    tags: ["finance", "expenses", "travel"], restricted: false,
    summary: "What you can claim, receipts and when you get paid.",
    body: `Claim expenses within 30 days of spending.

## What you can claim

- Travel between studios and to client sites
- Hotels up to the published limits
- Meals while travelling, up to £35 or 350 MAD per day
- Books and courses agreed with your manager

## How to claim

Photograph the receipt, submit the claim and select the project code if the cost is rechargeable to a client.

## Payment

Approved claims are paid with the next monthly salary in both studios.`,
  },
  {
    slug: "remote-working", title: "Remote and hybrid working policy", categoryId: "policies", authorId: "e03", updatedDaysAgo: 60,
    tags: ["remote", "hybrid", "policy"], restricted: false,
    summary: "Two studio days a week, core hours and working from abroad.",
    body: `Penrose is hybrid. We value time together in the studios and flexibility the rest of the week.

## Studio days

Teams agree two studio days a week. Tuesdays are studio days for everyone in both locations.

## Core hours

Be available from 10:00 to 16:00 local time on working days.

## Working from abroad

You can work from another country for up to 20 working days a year with your manager's approval and a check with HR for tax and security.

## Clocking in

Record your attendance in HR so your team can see who is in the studio.`,
  },
  {
    slug: "information-security", title: "Information security policy", categoryId: "policies", authorId: "e04", updatedDaysAgo: 5,
    tags: ["security", "passwords", "policy"], restricted: false,
    summary: "Passwords, devices, client data and what we expect from everyone.",
    body: `Client trust depends on how we handle their data.

## Accounts

- Use the company password manager for every work password.
- Two-factor authentication is mandatory everywhere it is offered.

## Devices

- Laptops are encrypted and managed by IT.
- Lock your screen when you step away.
- Do not install unapproved software that handles client data.

## Client data

Client data stays in the client's systems or in approved project folders. Never paste it into personal tools, including public AI assistants. See the [acceptable use of AI tools](/knowledge/ai-acceptable-use) policy.`,
  },
  {
    slug: "ai-acceptable-use", title: "Acceptable use of AI tools", categoryId: "policies", authorId: "e12", updatedDaysAgo: 12,
    tags: ["ai", "llm", "policy", "security"], restricted: false,
    summary: "Which AI tools are approved, and what data you may never put into them.",
    body: `We build AI systems, so we hold ourselves to a high standard when using them.

## Approved tools

- The company's enterprise AI workspace, with data retention turned off
- Coding assistants approved by IT, configured for company accounts only

## Never share

- Client data, unless the client contract allows it and the project lead agrees
- Credentials, keys or personal data about colleagues

## Checking output

You are responsible for anything you ship. Review generated code like any other pull request.`,
  },
  {
    slug: "leave-policy", title: "Annual leave policy (UK and Morocco)", categoryId: "policies", authorId: "e03", updatedDaysAgo: 2,
    tags: ["leave", "holiday", "policy", "hr"], restricted: false,
    summary: "Allowances, public holidays and carry-over rules in each studio.",
    body: `Leave rules differ slightly between the two entities.

## Allowances

| | Brighton (UK) | Oujda (Morocco) |
| --- | --- | --- |
| Annual leave | 25 days | 22 days |
| Public holidays | 8 bank holidays | National and religious holidays |
| Carry-over | Up to 5 days | Up to 5 days |

Interns accrue leave pro rata.

## Requesting

Follow the [booking leave](/knowledge/booking-leave) procedure. Managers aim to respond within two working days.

## Company closure

Both studios close between Christmas and New Year. Those days come from your allowance, except in Oujda where three are given as company days.`,
  },
  {
    slug: "salary-review", title: "Salary review process", categoryId: "policies", authorId: "e03", updatedDaysAgo: 20,
    tags: ["pay", "reviews", "managers"], restricted: true,
    summary: "Bands, timing and how managers submit recommendations. Managers, HR and Admin only.",
    body: `This page is visible to managers, HR and administrators only.

## Timing

Salary reviews happen once a year in March, with changes from 1 April.

## Bands

Each role has a band per studio. Bands are reviewed against market data every autumn.

## Manager recommendations

1. Review each report's goals and feedback.
2. Recommend a position within the band with a short justification.
3. HR calibrates across teams before Leadership signs off.

Never share another person's salary or recommendation.`,
  },
  {
    slug: "code-of-conduct", title: "Code of conduct", categoryId: "policies", authorId: "e01", updatedDaysAgo: 90,
    tags: ["culture", "policy", "conduct"], restricted: false,
    summary: "How we treat each other, clients and the communities we work in.",
    body: `We want Penrose to be a place where everyone can do their best work.

## We expect

- Respect for colleagues across cultures, languages and time zones
- Honest, kind feedback
- Care with client data and confidential information

## We do not tolerate

Harassment, discrimination or bullying of any kind, in person or online.

## Raising a concern

Talk to your manager, any member of People & Culture, or Oliver Hartley directly. You can also raise concerns anonymously through HR.`,
  },
];

export function seedArticles(): KbArticle[] {
  return articles.map(({ updatedDaysAgo, ...a }) => ({ ...a, updatedAt: daysFromNow(-updatedDaysAgo, 14) }));
}
