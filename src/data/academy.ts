import { daysFromNow } from "@/lib/dates";
import type { Enrolment, Programme, Resource } from "./types";

export const PROGRAMMES: Programme[] = [
  {
    id: "onboarding-essentials", title: "Penrose Onboarding Essentials", level: "beginner", weeks: 1, ownerId: "e03", required: true,
    audience: ["admin", "hr", "manager", "employee", "intern"], topics: ["Onboarding", "Security"],
    summary: "Everything a new starter needs in week one: how we work, security basics and the tools we use.",
    lessons: [
      { id: "l1", title: "How Penrose works", minutes: 15, kind: "reading", body: "Penrose builds software and AI systems for clients from two studios, Brighton and Oujda. Teams are cross-site by default. We plan in two-week cycles, demo every Friday and write things down so the other studio is never out of the loop.\n\n## What to remember\n\n- Default to writing in shared channels.\n- Every project has a project folder and a knowledge base page.\n- Ask early. Nobody expects you to know everything in week one." },
      { id: "l2", title: "Security basics", minutes: 20, kind: "video", body: "A walkthrough of the password manager, two-factor authentication and how to report a lost device. Read the [information security policy](/knowledge/information-security) after watching.\n\n## Key points\n\n- Every password lives in the password manager.\n- Report incidents in IT & Support straight away.\n- Client data never leaves approved systems." },
      { id: "l3", title: "Tools tour", minutes: 25, kind: "lab", body: "Open each tool and complete the small task in each one.\n\n1. Post a hello message in your studio channel.\n2. Find the Lumen project folder in Documents.\n3. Open a knowledge base article and note its author.\n4. Clock in from HR > Attendance." },
      { id: "l4", title: "Working across two studios", minutes: 10, kind: "reading", body: "Brighton and Oujda share most working hours. Tuesdays are studio days in both locations. Use the shared calendar for holidays, because UK bank holidays and Moroccan national holidays differ." },
    ],
    assignments: [
      { id: "a1", title: "Your first-week plan", brief: "Write five things you want to learn or ship in your first two weeks and share them with your manager.", dueInDays: 5 },
    ],
    quiz: {
      passMark: 75,
      questions: [
        { id: "q1", prompt: "Where should work passwords be stored?", options: ["In a notes app", "In the company password manager", "In the browser only", "On a sticky note in a drawer"], answer: 1, explanation: "Every work password lives in the company password manager." },
        { id: "q2", prompt: "Which day is a studio day in both locations?", options: ["Monday", "Tuesday", "Thursday", "Friday"], answer: 1, explanation: "Tuesdays are studio days for everyone." },
        { id: "q3", prompt: "You lose your laptop on the train. What first?", options: ["Wait a day in case it turns up", "Raise an urgent incident in IT & Support", "Email your manager next week", "Buy a new one"], answer: 1, explanation: "IT can lock and wipe the device remotely, but only if they know quickly." },
        { id: "q4", prompt: "Where do contracts and payslips live?", options: ["HR > My documents", "The project folder", "Your personal email", "The knowledge base"], answer: 0, explanation: "Personal HR documents are in HR > My documents." },
      ],
    },
  },
  {
    id: "backend-foundations", title: "Backend Foundations", level: "beginner", weeks: 4, ownerId: "e09", required: false,
    audience: ["admin", "hr", "manager", "employee", "intern"], topics: ["Redis", "PostgreSQL", "APIs"],
    summary: "Design clean HTTP APIs, model data in PostgreSQL and use Redis for caching and queues.",
    lessons: [
      { id: "l1", title: "Designing HTTP APIs", minutes: 30, kind: "reading", body: "Good APIs are predictable. Use nouns for resources, plural collection names and standard status codes.\n\n## Checklist\n\n- `GET /projects/{id}` returns 404 when missing.\n- Validation errors return 422 with field-level messages.\n- Paginate collections with a cursor." },
      { id: "l2", title: "Modelling data in PostgreSQL", minutes: 40, kind: "reading", body: "Start from the questions the product needs to answer. Normalise first, add indexes for real queries and measure with `EXPLAIN ANALYZE` before denormalising." },
      { id: "l3", title: "Caching with Redis", minutes: 35, kind: "video", body: "Cache-aside, write-through and TTLs. Why every key in the shared cluster must have a TTL. See [Using the shared Redis cluster](/knowledge/redis-cluster)." },
      { id: "l4", title: "Queues and streams", minutes: 30, kind: "reading", body: "When to use Redis streams and when to reach for Kafka. Consumer groups, acknowledgements and handling poison messages." },
      { id: "l5", title: "Lab: build a cached endpoint", minutes: 90, kind: "lab", body: "Build a small API that returns a project summary, caches it in Redis for 60 seconds and invalidates the cache when the project changes." },
    ],
    assignments: [
      { id: "a1", title: "Rate limiter with Redis", brief: "Implement a sliding-window rate limiter for an API route using Redis sorted sets. Include tests for the window edges.", dueInDays: 10 },
      { id: "a2", title: "Schema review", brief: "Design the PostgreSQL schema for a leave-request service and justify each index.", dueInDays: 20 },
    ],
    quiz: {
      passMark: 70,
      questions: [
        { id: "q1", prompt: "What status code fits a validation error?", options: ["200", "301", "422", "500"], answer: 2, explanation: "422 Unprocessable Content signals the request was well formed but invalid." },
        { id: "q2", prompt: "Why must keys in the shared Redis cluster have a TTL?", options: ["Redis requires it", "The eviction policy only evicts keys with a TTL", "It makes reads faster", "For backups"], answer: 1, explanation: "With volatile-lru, keys without a TTL are never evicted." },
        { id: "q3", prompt: "Which pattern reads from cache first and falls back to the database?", options: ["Write-behind", "Cache-aside", "Sharding", "Fan-out"], answer: 1, explanation: "Cache-aside: check the cache, then load and populate on a miss." },
        { id: "q4", prompt: "You need a week of replayable events. Which tool?", options: ["Redis streams", "Kafka", "A cron job", "An in-memory array"], answer: 1, explanation: "Kafka is built for long retention and replay." },
        { id: "q5", prompt: "What should you check before adding an index?", options: ["The query plan", "The colour scheme", "The number of tables", "Nothing"], answer: 0, explanation: "Use EXPLAIN ANALYZE to confirm the index helps a real query." },
      ],
    },
  },
  {
    id: "containers-delivery", title: "Containers & Delivery", level: "intermediate", weeks: 3, ownerId: "e10", required: false,
    audience: ["admin", "hr", "manager", "employee", "intern"], topics: ["Docker", "Kubernetes", "CI/CD"],
    summary: "Build small, secure images, ship them through CI and run them on Kubernetes.",
    lessons: [
      { id: "l1", title: "Docker images the Penrose way", minutes: 30, kind: "reading", body: "Multi-stage builds, non-root users and our base images. Read [Docker image standards](/knowledge/docker-standards) alongside this lesson." },
      { id: "l2", title: "Compose for local development", minutes: 25, kind: "lab", body: "Run a web app, a database and Redis with one `docker compose up`. Add health checks and named volumes." },
      { id: "l3", title: "CI pipelines", minutes: 35, kind: "video", body: "How our GitHub Actions workflows lint, test, build and scan images, and how to keep them under ten minutes." },
      { id: "l4", title: "Kubernetes essentials", minutes: 45, kind: "reading", body: "Deployments, services, config maps and secrets. Rolling updates and readiness probes." },
    ],
    assignments: [
      { id: "a1", title: "Shrink an image", brief: "Take the sample service and reduce its image size by at least 50% without changing behaviour. Document each step.", dueInDays: 7 },
    ],
    quiz: {
      passMark: 70,
      questions: [
        { id: "q1", prompt: "Why use multi-stage builds?", options: ["To keep build tools out of the final image", "To run faster tests", "To avoid writing a Dockerfile", "To use more memory"], answer: 0, explanation: "The final stage only copies the built output." },
        { id: "q2", prompt: "Which user should containers run as?", options: ["root", "A non-root user", "Any user", "The host user"], answer: 1, explanation: "Our base images create an `app` user for this." },
        { id: "q3", prompt: "What tells Kubernetes a pod can receive traffic?", options: ["A liveness probe", "A readiness probe", "A config map", "A label"], answer: 1, explanation: "Readiness probes gate traffic; liveness probes restart stuck pods." },
      ],
    },
  },
  {
    id: "applied-llm", title: "Applied LLM Engineering", level: "intermediate", weeks: 5, ownerId: "e12", required: false,
    audience: ["admin", "hr", "manager", "employee", "intern"], topics: ["LLMs", "RAG", "Evaluation"],
    summary: "Retrieval-augmented generation, prompt design and evaluation, using Lumen as the case study.",
    lessons: [
      { id: "l1", title: "How retrieval-augmented generation works", minutes: 35, kind: "reading", body: "Chunking, embeddings, retrieval and re-ranking. See the [Lumen architecture overview](/knowledge/lumen-architecture)." },
      { id: "l2", title: "Prompt design for grounded answers", minutes: 30, kind: "video", body: "Instruct the model to answer only from sources, cite passage IDs and say when it does not know." },
      { id: "l3", title: "Building an evaluation set", minutes: 40, kind: "reading", body: "Follow [Evaluating LLM features](/knowledge/llm-evaluation). Collect real questions, write expected answers and include refusals." },
      { id: "l4", title: "Lab: measure citation precision", minutes: 60, kind: "lab", body: "Run the evaluation harness on the sample index and report citation precision before and after adding a re-ranker." },
      { id: "l5", title: "Multilingual retrieval", minutes: 30, kind: "reading", body: "Cross-lingual embeddings, language tags and code-switching in Darija and French." },
    ],
    assignments: [
      { id: "a1", title: "Evaluation set for a new domain", brief: "Write 30 questions with expected answers and sources for a fictional HR policy assistant, including five that should be refused.", dueInDays: 14 },
    ],
    quiz: {
      passMark: 75,
      questions: [
        { id: "q1", prompt: "What does a re-ranker do?", options: ["Generates answers", "Reorders retrieved passages by relevance", "Splits documents", "Translates queries"], answer: 1, explanation: "A cross-encoder scores query and passage pairs to reorder candidates." },
        { id: "q2", prompt: "What should the model do when sources do not contain the answer?", options: ["Guess", "Say it does not know", "Use the internet", "Answer in French"], answer: 1, explanation: "Grounded systems should refuse rather than invent." },
        { id: "q3", prompt: "Which metric measures whether cited passages support the answer?", options: ["Latency", "Citation precision", "Refusal rate", "Token count"], answer: 1, explanation: "Citation precision is the share of cited passages that support the answer." },
        { id: "q4", prompt: "When should you build the evaluation set?", options: ["After launch", "Before building the feature", "Never", "Only if the client asks"], answer: 1, explanation: "Build the set first so you can measure progress." },
      ],
    },
  },
  {
    id: "secure-engineering", title: "Secure Engineering", level: "intermediate", weeks: 2, ownerId: "e04", required: true,
    audience: ["admin", "hr", "manager", "employee", "intern"], topics: ["Security"],
    summary: "Common vulnerabilities, secret handling and threat modelling for the systems we build.",
    lessons: [
      { id: "l1", title: "The usual suspects", minutes: 30, kind: "reading", body: "Injection, broken access control and insecure defaults, with examples from real code reviews." },
      { id: "l2", title: "Handling secrets", minutes: 20, kind: "video", body: "Environment variables, the secret manager and what to do when a key leaks. See [Reporting a security incident](/knowledge/report-security-incident)." },
      { id: "l3", title: "Threat modelling in an hour", minutes: 45, kind: "lab", body: "Run a lightweight threat model on Kestrel's offline sync: assets, entry points and mitigations." },
    ],
    assignments: [
      { id: "a1", title: "Threat model a feature", brief: "Pick a feature from your current project and produce a one-page threat model.", dueInDays: 10 },
    ],
    quiz: {
      passMark: 80,
      questions: [
        { id: "q1", prompt: "You committed an API key. What first?", options: ["Delete the commit", "Rotate the key", "Ignore it", "Make the repo private"], answer: 1, explanation: "Rotate first. History may already be cloned." },
        { id: "q2", prompt: "Which flaw lets users read other users' records?", options: ["Broken access control", "Slow queries", "Missing tests", "Large images"], answer: 0, explanation: "Always check authorisation on the server." },
        { id: "q3", prompt: "Where should production secrets live?", options: ["In the repo", "In the secret manager", "In Slack", "In a spreadsheet"], answer: 1, explanation: "Use the secret manager and inject at runtime." },
      ],
    },
  },
  {
    id: "leading-teams", title: "Leading Engineering Teams", level: "advanced", weeks: 6, ownerId: "e05", required: false,
    audience: ["admin", "hr", "manager"], topics: ["Leadership"],
    summary: "One-to-ones, feedback, hiring and leading teams that span two countries.",
    lessons: [
      { id: "l1", title: "Effective one-to-ones", minutes: 25, kind: "reading", body: "Their agenda first. Notes in a shared doc. Follow up on every action." },
      { id: "l2", title: "Giving feedback", minutes: 30, kind: "video", body: "Specific, timely and kind. Practise with the situation, behaviour, impact model." },
      { id: "l3", title: "Leading across cultures", minutes: 35, kind: "reading", body: "Working styles in Brighton and Oujda, language, holidays and making space for quieter voices." },
      { id: "l4", title: "Hiring well", minutes: 40, kind: "reading", body: "Structured interviews, scorecards and avoiding bias." },
    ],
    assignments: [
      { id: "a1", title: "Feedback practice", brief: "Write two pieces of feedback using the situation, behaviour, impact model and discuss them with HR.", dueInDays: 14 },
    ],
    quiz: {
      passMark: 70,
      questions: [
        { id: "q1", prompt: "Whose agenda comes first in a one-to-one?", options: ["The manager's", "The report's", "HR's", "The client's"], answer: 1, explanation: "One-to-ones are for the report." },
        { id: "q2", prompt: "What makes feedback useful?", options: ["Vague and delayed", "Specific and timely", "Only positive", "Only written"], answer: 1, explanation: "Specific, timely feedback is actionable." },
      ],
    },
  },
];

export const RESOURCES: Resource[] = [
  { id: "r01", title: "Redis Patterns for Busy Teams", kind: "book", topic: "Redis", author: "Marta Kowal", minutes: 420, level: "intermediate", summary: "Caching, rate limiting, leaderboards and streams with worked examples." },
  { id: "r02", title: "Choosing TTLs that do not bite", kind: "article", topic: "Redis", author: "Mehdi Lahlou", minutes: 8, level: "beginner", summary: "An internal write-up on TTL strategy for the shared cluster." },
  { id: "r03", title: "Redis streams in twenty minutes", kind: "video", topic: "Redis", author: "Penrose Platform team", minutes: 20, level: "beginner", summary: "Recording of the lunch and learn on consumer groups and acknowledgements." },
  { id: "r04", title: "Containers from First Principles", kind: "book", topic: "Docker", author: "Aidan Rourke", minutes: 360, level: "beginner", summary: "Namespaces, cgroups and layers explained without hand-waving." },
  { id: "r05", title: "Shrinking Node images by 80%", kind: "article", topic: "Docker", author: "Tom Ashworth", minutes: 10, level: "intermediate", summary: "How we cut the Lumen API image from 1.1 GB to 190 MB." },
  { id: "r06", title: "Compose profiles explained", kind: "video", topic: "Docker", author: "DevTalks Brighton", minutes: 18, level: "beginner", summary: "Use profiles to run optional services only when you need them." },
  { id: "r07", title: "Kubernetes Without Tears", kind: "book", topic: "Kubernetes", author: "Sana Qureshi", minutes: 480, level: "intermediate", summary: "A practical path from deployments to operators." },
  { id: "r08", title: "Readiness versus liveness", kind: "article", topic: "Kubernetes", author: "Tom Ashworth", minutes: 6, level: "beginner", summary: "The difference, and the outage that taught us." },
  { id: "r09", title: "Postgres Query Plans, Read Aloud", kind: "book", topic: "PostgreSQL", author: "Ilse Varga", minutes: 300, level: "intermediate", summary: "Learn to read EXPLAIN output and fix slow queries." },
  { id: "r10", title: "Indexes we regret", kind: "video", topic: "PostgreSQL", author: "Mehdi Lahlou", minutes: 25, level: "advanced", summary: "War stories from client databases." },
  { id: "r11", title: "Practical TypeScript Types", kind: "book", topic: "TypeScript", author: "Jonah Pike", minutes: 280, level: "intermediate", summary: "Generics, discriminated unions and type-safe APIs." },
  { id: "r12", title: "Discriminated unions for UI state", kind: "article", topic: "TypeScript", author: "Salma Ouazzani", minutes: 7, level: "beginner", summary: "Replace boolean soup with explicit states." },
  { id: "r13", title: "Server components in practice", kind: "video", topic: "React", author: "Frontend guild", minutes: 35, level: "intermediate", summary: "When to reach for client components, with examples from Compass." },
  { id: "r14", title: "Accessible by Default", kind: "book", topic: "React", author: "Noor Haddad", minutes: 260, level: "beginner", summary: "Building interfaces that work with keyboards and screen readers." },
  { id: "r15", title: "Retrieval-Augmented Generation in Production", kind: "book", topic: "LLMs", author: "Elena Brightwater", minutes: 400, level: "advanced", summary: "Indexing, retrieval, evaluation and monitoring for real systems." },
  { id: "r16", title: "Evaluation sets before features", kind: "article", topic: "LLMs", author: "Priya Raman", minutes: 9, level: "intermediate", summary: "Why every LLM feature at Penrose starts with an evaluation set." },
  { id: "r17", title: "Darija, French and code-switching", kind: "video", topic: "LLMs", author: "Hamza Tazi", minutes: 30, level: "advanced", summary: "Lessons from Meridian on multilingual classification." },
  { id: "r18", title: "Prompting for citations", kind: "article", topic: "LLMs", author: "Anas Berrada", minutes: 6, level: "beginner", summary: "Prompt patterns that make models cite passages reliably." },
  { id: "r19", title: "Threat Modelling for Product Teams", kind: "book", topic: "Security", author: "Ruth Calloway", minutes: 240, level: "intermediate", summary: "Lightweight threat modelling you can run in an hour." },
  { id: "r20", title: "Secrets: the first ten minutes", kind: "video", topic: "Security", author: "Youssef Amrani", minutes: 12, level: "beginner", summary: "What to do when a key leaks." },
  { id: "r21", title: "Python for Data Pipelines", kind: "book", topic: "Python", author: "Kofi Asante", minutes: 340, level: "beginner", summary: "From scripts to tested, scheduled pipelines." },
  { id: "r22", title: "uv in ten minutes", kind: "article", topic: "Python", author: "Lucy Fenwick", minutes: 5, level: "beginner", summary: "Fast, reproducible Python environments." },
  { id: "r23", title: "The Manager's First Year", kind: "book", topic: "Leadership", author: "Dana Okoye", minutes: 300, level: "intermediate", summary: "One-to-ones, feedback and delegation for new managers." },
  { id: "r24", title: "Running cross-site teams", kind: "video", topic: "Leadership", author: "Daniel Okafor", minutes: 22, level: "intermediate", summary: "How the engineering group works across Brighton and Oujda." },
];

export const RESOURCE_TOPICS = Array.from(new Set(RESOURCES.map((r) => r.topic)));

export function seedEnrolments(): Enrolment[] {
  const e = (programmeId: string, employeeId: string, daysAgo: number, lessons: string[], assignments: string[] = [], quiz?: number): Enrolment => ({
    programmeId, employeeId, enrolledAt: daysFromNow(-daysAgo),
    completedLessonIds: lessons, submittedAssignmentIds: assignments,
    quizAttempts: quiz === undefined ? [] : [{ at: daysFromNow(-Math.max(1, daysAgo - 3)), score: quiz, passed: quiz >= 70 }],
  });
  return [
    e("onboarding-essentials", "e07", 11, ["l1", "l2"]),
    e("backend-foundations", "e07", 6, ["l1"]),
    e("onboarding-essentials", "e25", 4, ["l1"]),
    e("onboarding-essentials", "e16", 38, ["l1", "l2", "l3", "l4"], ["a1"], 100),
    e("applied-llm", "e16", 30, ["l1", "l2", "l3"], []),
    e("secure-engineering", "e06", 20, ["l1"], []),
    e("applied-llm", "e06", 50, ["l1", "l2", "l3", "l4", "l5"], ["a1"], 75),
    e("containers-delivery", "e06", 15, ["l1", "l2"]),
    e("backend-foundations", "e11", 25, ["l1", "l2", "l3"]),
    e("secure-engineering", "e08", 40, ["l1", "l2", "l3"], ["a1"], 100),
    e("leading-teams", "e05", 60, ["l1", "l2", "l3"], []),
    e("secure-engineering", "e05", 45, ["l1", "l2", "l3"], ["a1"], 67),
    e("applied-llm", "e13", 90, ["l1", "l2", "l3", "l4", "l5"], ["a1"], 100),
    e("containers-delivery", "e14", 12, ["l1"]),
    e("leading-teams", "e12", 30, ["l1", "l2"]),
    e("secure-engineering", "e04", 70, ["l1", "l2", "l3"], ["a1"], 100),
    e("leading-teams", "e03", 20, ["l1"]),
    e("onboarding-essentials", "e06", 400, ["l1", "l2", "l3", "l4"], ["a1"], 100),
    e("backend-foundations", "e09", 300, ["l1", "l2", "l3", "l4", "l5"], ["a1", "a2"], 100),
    // Everyone who joined before this year has finished the required programmes.
    ...["e08", "e09", "e10", "e11", "e13", "e14", "e15", "e18", "e19", "e20", "e21", "e22", "e23"].flatMap((id, i) => [
      e("onboarding-essentials", id, 250 + i * 20, ["l1", "l2", "l3", "l4"], ["a1"], 100),
      ...(id === "e08" ? [] : [e("secure-engineering", id, 90 + i * 3, ["l1", "l2", "l3"], ["a1"], i % 4 === 0 ? 80 : 100)]),
    ]),
    e("containers-delivery", "e10", 120, ["l1", "l2", "l3", "l4"], ["a1"], 100),
  ];
}
