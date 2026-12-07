import { dayFromNow } from "@/lib/dates";
import type { Project, Task } from "./types";

export function seedProjects(): Project[] {
  return [
    {
      id: "p-lumen", name: "Lumen", code: "LUM", client: "Harbourline Freight",
      summary: "Retrieval-augmented assistant that answers operations questions from 40,000 freight manuals.",
      description: "Harbourline's depot teams spend hours searching scanned manuals and customs guidance. Lumen indexes their documents, answers questions with citations and hands off to a human when confidence is low. Phase two adds Arabic and French content for the Tanger Med depot.",
      status: "active", ownerId: "e19", startDate: dayFromNow(-140), endDate: dayFromNow(70), progress: 64,
      confidential: false, budget: "£420k",
      objectives: [
        "Answer 70% of depot questions without escalation by the end of phase two",
        "Cite a source document for every answer",
        "Support English, French and Arabic content in one index",
        "Keep median response time under 3 seconds",
      ],
      milestones: [
        { id: "m1", title: "Document ingestion pipeline live", due: dayFromNow(-90), done: true },
        { id: "m2", title: "Pilot with Felixstowe depot", due: dayFromNow(-35), done: true },
        { id: "m3", title: "Multilingual index", due: dayFromNow(12), done: false },
        { id: "m4", title: "Tanger Med rollout", due: dayFromNow(45), done: false },
        { id: "m5", title: "Handover and support plan", due: dayFromNow(70), done: false },
      ],
      allocation: [
        { employeeId: "e19", role: "Product manager", percent: 60 },
        { employeeId: "e06", role: "Full-stack engineer", percent: 100 },
        { employeeId: "e13", role: "ML engineer", percent: 80 },
        { employeeId: "e15", role: "Multilingual NLP", percent: 40 },
        { employeeId: "e25", role: "QA", percent: 50 },
      ],
      resources: [
        { label: "Lumen architecture overview", kind: "article", href: "/knowledge/lumen-architecture" },
        { label: "Lumen project folder", kind: "doc", href: "/documents?folder=f-proj-lumen" },
        { label: "Retrieval evaluation guide", kind: "article", href: "/knowledge/llm-evaluation" },
      ],
      tags: ["LLM", "RAG", "Client"],
    },
    {
      id: "p-atlas", name: "Atlas", code: "ATL", client: "Northgate Retail Group",
      summary: "Moving a nightly batch customer data platform to event streaming with Kafka and Redis.",
      description: "Northgate's customer data is refreshed once a night, so loyalty offers lag behind purchases by a day. Atlas replaces the batch jobs with an event-driven pipeline: Kafka for ingestion, dbt for modelling and Redis for the real-time profile cache. The cutover is behind schedule because of a vendor API change.",
      status: "at-risk", ownerId: "e14", startDate: dayFromNow(-200), endDate: dayFromNow(30), progress: 71,
      confidential: false, budget: "£610k",
      objectives: [
        "Profile updates visible within 60 seconds of a purchase",
        "Retire the nightly batch jobs without data loss",
        "Cut warehouse costs by 25%",
      ],
      milestones: [
        { id: "m1", title: "Event schema agreed", due: dayFromNow(-150), done: true },
        { id: "m2", title: "Kafka ingestion in staging", due: dayFromNow(-80), done: true },
        { id: "m3", title: "Redis profile cache", due: dayFromNow(-20), done: true },
        { id: "m4", title: "Vendor API migration", due: dayFromNow(-3), done: false },
        { id: "m5", title: "Production cutover", due: dayFromNow(30), done: false },
      ],
      allocation: [
        { employeeId: "e14", role: "Data engineering lead", percent: 100 },
        { employeeId: "e09", role: "Backend and Redis", percent: 60 },
        { employeeId: "e10", role: "Infrastructure", percent: 40 },
        { employeeId: "e19", role: "Product manager", percent: 40 },
      ],
      resources: [
        { label: "Using the shared Redis cluster", kind: "article", href: "/knowledge/redis-cluster" },
        { label: "Atlas project folder", kind: "doc", href: "/documents?folder=f-proj-atlas" },
        { label: "Incident severity levels", kind: "article", href: "/knowledge/incident-severity" },
      ],
      tags: ["Data", "Kafka", "Redis", "Client"],
    },
    {
      id: "p-kestrel", name: "Kestrel", code: "KES", client: "Southdown Solar",
      summary: "Offline-first mobile app for roof surveys, panel layouts and installer sign-off.",
      description: "Southdown's surveyors capture roof measurements on paper and re-key them in the office. Kestrel lets them photograph, measure and sign off on site, even without signal, and syncs to the design team when back online.",
      status: "active", ownerId: "e08", startDate: dayFromNow(-90), endDate: dayFromNow(110), progress: 38,
      confidential: false, budget: "£280k",
      objectives: [
        "Halve the time from survey to quote",
        "Work fully offline for a full day of surveys",
        "Pass WCAG 2.2 AA on every screen",
      ],
      milestones: [
        { id: "m1", title: "Discovery and field visits", due: dayFromNow(-60), done: true },
        { id: "m2", title: "Clickable prototype tested with surveyors", due: dayFromNow(-25), done: true },
        { id: "m3", title: "Offline sync beta", due: dayFromNow(20), done: false },
        { id: "m4", title: "App store release", due: dayFromNow(110), done: false },
      ],
      allocation: [
        { employeeId: "e08", role: "Tech lead", percent: 100 },
        { employeeId: "e11", role: "Frontend engineer", percent: 80 },
        { employeeId: "e18", role: "Product designer", percent: 70 },
        { employeeId: "e20", role: "UX researcher", percent: 40 },
        { employeeId: "e25", role: "QA", percent: 50 },
      ],
      resources: [
        { label: "Kestrel project folder", kind: "doc", href: "/documents?folder=f-proj-kestrel" },
        { label: "Code review guidelines", kind: "article", href: "/knowledge/code-review" },
      ],
      tags: ["Mobile", "Offline", "Client"],
    },
    {
      id: "p-compass", name: "Compass", code: "CMP", client: "Internal",
      summary: "The internal hub you are looking at: knowledge, training, HR and IT in one place.",
      description: "Penrose has grown across two countries and a dozen tools. Compass brings onboarding, the knowledge base, training, HR requests and IT support into one hub with a single sign-on and role-based access. This mock validates the structure before the real build.",
      status: "planning", ownerId: "e17", startDate: dayFromNow(-20), endDate: dayFromNow(160), progress: 12,
      confidential: false, budget: "Internal",
      objectives: [
        "One place for every internal process by the next financial year",
        "New starters productive within their first week",
        "Retire four overlapping tools",
      ],
      milestones: [
        { id: "m1", title: "Clickable mock and user testing", due: dayFromNow(10), done: false },
        { id: "m2", title: "Identity and permissions model", due: dayFromNow(40), done: false },
        { id: "m3", title: "Knowledge base and documents MVP", due: dayFromNow(90), done: false },
        { id: "m4", title: "HR and IT modules", due: dayFromNow(160), done: false },
      ],
      allocation: [
        { employeeId: "e17", role: "Product owner", percent: 30 },
        { employeeId: "e04", role: "Identity and access", percent: 30 },
        { employeeId: "e11", role: "Frontend engineer", percent: 20 },
        { employeeId: "e20", role: "UX researcher", percent: 30 },
        { employeeId: "e07", role: "Intern", percent: 50 },
      ],
      resources: [
        { label: "Compass discovery notes", kind: "doc", href: "/documents?folder=f-proj-compass" },
        { label: "Getting started at Penrose", kind: "article", href: "/knowledge/getting-started" },
      ],
      tags: ["Internal", "Platform"],
    },
    {
      id: "p-tessellate", name: "Tessellate", code: "TES", client: "Confidential retail prospect",
      summary: "Proof of concept for shelf-image recognition to detect out-of-stock products.",
      description: "A confidential proof of concept for a large grocery prospect. We trained a detector on 12,000 labelled shelf photos and are waiting on the prospect's procurement review before phase two. Do not discuss the client name outside the project team.",
      status: "on-hold", ownerId: "e12", startDate: dayFromNow(-120), endDate: dayFromNow(60), progress: 45,
      confidential: true, budget: "£95k (PoC)",
      objectives: [
        "Detect empty shelf facings with 90% precision",
        "Run inference on store hardware under 500 ms",
      ],
      milestones: [
        { id: "m1", title: "Labelled dataset", due: dayFromNow(-70), done: true },
        { id: "m2", title: "Baseline detector", due: dayFromNow(-40), done: true },
        { id: "m3", title: "Procurement review", due: dayFromNow(14), done: false },
      ],
      allocation: [
        { employeeId: "e12", role: "Lead", percent: 20 },
        { employeeId: "e15", role: "Research engineer", percent: 30 },
        { employeeId: "e16", role: "Data science intern", percent: 30 },
      ],
      resources: [
        { label: "Tessellate folder", kind: "doc", href: "/documents?folder=f-proj-tessellate" },
      ],
      tags: ["Computer vision", "PoC", "Confidential"],
    },
    {
      id: "p-meridian", name: "Meridian", code: "MER", client: "Rif Mobile",
      summary: "Multilingual triage model that routes customer messages in Darija, French and English.",
      description: "Rif Mobile receives 30,000 support messages a day in a mix of Darija, French and English. Meridian classifies intent and urgency and routes each message to the right queue. Delivered last quarter; now in a support and monitoring phase.",
      status: "completed", ownerId: "e15", startDate: dayFromNow(-330), endDate: dayFromNow(-40), progress: 100,
      confidential: false, budget: "£350k",
      objectives: [
        "Route 85% of messages to the correct queue",
        "Handle code-switching between Darija and French",
        "Cut average first-response time by 40%",
      ],
      milestones: [
        { id: "m1", title: "Data collection and labelling", due: dayFromNow(-280), done: true },
        { id: "m2", title: "Model v1 in shadow mode", due: dayFromNow(-170), done: true },
        { id: "m3", title: "Production launch", due: dayFromNow(-90), done: true },
        { id: "m4", title: "Handover", due: dayFromNow(-40), done: true },
      ],
      allocation: [
        { employeeId: "e15", role: "Lead research engineer", percent: 20 },
        { employeeId: "e13", role: "ML engineer", percent: 10 },
        { employeeId: "e16", role: "Evaluation dashboards", percent: 40 },
      ],
      resources: [
        { label: "Meridian folder", kind: "doc", href: "/documents?folder=f-proj-meridian" },
        { label: "Evaluating LLM features", kind: "article", href: "/knowledge/llm-evaluation" },
      ],
      tags: ["NLP", "Multilingual", "Client"],
    },
    {
      id: "p-ember", name: "Ember", code: "EMB", client: "Internal",
      summary: "The intern and graduate programme: cohorts, mentoring and a real project each.",
      description: "Ember brings students from Université Mohammed Premier and the University of Sussex into real project work, with a mentor, a structured Academy path and a demo day at the end of each cohort.",
      status: "active", ownerId: "e03", startDate: dayFromNow(-30), endDate: dayFromNow(150), progress: 22,
      confidential: false, budget: "Internal",
      objectives: [
        "Every intern ships code to production within six weeks",
        "Convert at least half of the cohort to graduate offers",
      ],
      milestones: [
        { id: "m1", title: "Cohort selection", due: dayFromNow(-30), done: true },
        { id: "m2", title: "Onboarding week", due: dayFromNow(-5), done: true },
        { id: "m3", title: "Mid-programme reviews", due: dayFromNow(45), done: false },
        { id: "m4", title: "Demo day", due: dayFromNow(140), done: false },
      ],
      allocation: [
        { employeeId: "e03", role: "Programme owner", percent: 15 },
        { employeeId: "e22", role: "Logistics", percent: 25 },
        { employeeId: "e08", role: "Mentor", percent: 10 },
        { employeeId: "e07", role: "Intern", percent: 50 },
        { employeeId: "e16", role: "Intern", percent: 30 },
      ],
      resources: [
        { label: "Penrose Onboarding Essentials", kind: "article", href: "/academy/onboarding-essentials" },
        { label: "Getting started at Penrose", kind: "article", href: "/knowledge/getting-started" },
      ],
      tags: ["Internal", "People", "Learning"],
    },
  ];
}

export function seedTasks(): Task[] {
  const t = (id: string, title: string, assigneeId: string, due: number, opts: Partial<Task> = {}): Task => ({
    id, title, assigneeId, createdById: opts.createdById ?? assigneeId, projectId: opts.projectId ?? null,
    due: dayFromNow(due), done: opts.done ?? false, priority: opts.priority ?? "medium",
  });
  return [
    t("tk01", "Fix citation links in Lumen answer cards", "e06", 1, { projectId: "p-lumen", priority: "high", createdById: "e19" }),
    t("tk02", "Write migration for multilingual index fields", "e06", 3, { projectId: "p-lumen" }),
    t("tk03", "Review Salma's design token PR", "e06", 0, { projectId: "p-kestrel", priority: "low", createdById: "e11" }),
    t("tk04", "Complete Secure Engineering module 2", "e06", 6, { priority: "low" }),
    t("tk05", "Pair with Rayan on local environment setup", "e06", -1, { done: true, createdById: "e05" }),
    t("tk06", "Finish Onboarding Essentials lessons", "e07", 2, { priority: "high", createdById: "e22" }),
    t("tk07", "Set up local Docker environment", "e07", 1, { createdById: "e05" }),
    t("tk08", "Read the code review guidelines", "e07", 0, { createdById: "e05" }),
    t("tk09", "Shadow a Compass discovery interview", "e07", 4, { projectId: "p-compass", createdById: "e20" }),
    t("tk10", "Approve December leave requests", "e05", 0, { priority: "high" }),
    t("tk11", "Prepare Atlas risk update for the CTO", "e05", 1, { projectId: "p-atlas", priority: "urgent" }),
    t("tk12", "One-to-ones: Sofia, Mehdi, Tom", "e05", 2),
    t("tk13", "Review Ethan's 30-day plan", "e05", 5, { createdById: "e03" }),
    t("tk14", "Rotate the staging database credentials", "e04", 1, { priority: "high" }),
    t("tk15", "Triage new support tickets", "e04", 0),
    t("tk16", "Renew the Google Workspace licences", "e04", 9, { priority: "medium" }),
    t("tk17", "Quarterly access review for client projects", "e04", 12),
    t("tk18", "Send Ember mid-programme survey", "e03", 3, { projectId: "p-ember" }),
    t("tk19", "Finalise 2026 holiday calendar for Oujda", "e03", 2, { priority: "high" }),
    t("tk20", "Prepare Ethan's first-week check-in", "e03", 1),
    t("tk21", "Update annual leave policy wording", "e03", 8, { priority: "low" }),
    t("tk22", "Kestrel offline sync spike write-up", "e08", 2, { projectId: "p-kestrel" }),
    t("tk23", "Vendor API migration fallback plan", "e14", 0, { projectId: "p-atlas", priority: "urgent" }),
    t("tk24", "Redis memory alert tuning", "e09", 3, { projectId: "p-atlas" }),
    t("tk25", "Darija evaluation set refresh", "e15", 6, { projectId: "p-lumen" }),
    t("tk26", "Recruit five surveyors for usability tests", "e20", 4, { projectId: "p-kestrel" }),
  ];
}
