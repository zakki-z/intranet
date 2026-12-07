"use client";

import { PROGRAMMES, RESOURCES, RESOURCE_TOPICS } from "@/data/academy";
import type { Enrolment, GeneratedAssignment, Level, Programme } from "@/data/types";
import { mutate, reportingLine, stamp, uid, useDemo, withNotification } from "./core";

export function programmeProgress(p: Programme, e: Enrolment | undefined): number {
  if (!e) return 0;
  const total = p.lessons.length + p.assignments.length + 1;
  const done = e.completedLessonIds.length + e.submittedAssignmentIds.length + (e.quizAttempts.some((a) => a.passed) ? 1 : 0);
  return Math.round((done / total) * 100);
}

export function useAcademy() {
  const { db, viewer } = useDemo();
  const me = viewer.user.id;
  const programmes = PROGRAMMES.filter((p) => p.audience.includes(viewer.role));
  const enrolmentOf = (programmeId: string, employeeId = me) => db.enrolments.find((e) => e.programmeId === programmeId && e.employeeId === employeeId);

  const updateEnrolment = (programmeId: string, recipe: (e: Enrolment) => Enrolment) =>
    mutate((s) => ({
      ...s,
      enrolments: s.enrolments.map((e) => (e.programmeId === programmeId && e.employeeId === me ? recipe(e) : e)),
    }));

  const teamScope = () => {
    if (viewer.can("hr.all")) return db.employees;
    return reportingLine(db.employees, me);
  };

  return {
    programmes,
    resources: RESOURCES,
    topics: RESOURCE_TOPICS,
    canGenerate: viewer.can("academy.generate"),
    canSeeTeam: viewer.can("academy.team"),
    get: (id: string) => PROGRAMMES.find((p) => p.id === id),
    isAvailable: (p: Programme) => p.audience.includes(viewer.role),
    enrolment: enrolmentOf,
    progress: programmeProgress,
    myEnrolments: db.enrolments.filter((e) => e.employeeId === me),
    enrolmentsFor: (employeeId: string) => db.enrolments.filter((e) => e.employeeId === employeeId),
    generated: db.generatedAssignments.filter((g) => g.employeeId === me),
    teamRows: () =>
      teamScope().map((emp) => {
        const enrolments = db.enrolments.filter((e) => e.employeeId === emp.id);
        const rows = enrolments.map((e) => {
          const p = PROGRAMMES.find((x) => x.id === e.programmeId)!;
          return { programme: p, enrolment: e, progress: programmeProgress(p, e) };
        });
        const required = PROGRAMMES.filter((p) => p.required && p.audience.includes(emp.role));
        const requiredDone = required.filter((p) => (rows.find((r) => r.programme.id === p.id)?.progress ?? 0) === 100).length;
        return { employee: emp, rows, required: required.length, requiredDone };
      }),
    enrol: (programmeId: string) =>
      mutate((s) =>
        s.enrolments.some((e) => e.programmeId === programmeId && e.employeeId === me)
          ? s
          : { ...s, enrolments: [...s.enrolments, { programmeId, employeeId: me, enrolledAt: stamp(), completedLessonIds: [], submittedAssignmentIds: [], quizAttempts: [] }] },
      ),
    toggleLesson: (programmeId: string, lessonId: string) =>
      updateEnrolment(programmeId, (e) => ({
        ...e,
        completedLessonIds: e.completedLessonIds.includes(lessonId) ? e.completedLessonIds.filter((x) => x !== lessonId) : [...e.completedLessonIds, lessonId],
      })),
    submitAssignment: (programmeId: string, assignmentId: string) => {
      updateEnrolment(programmeId, (e) => ({ ...e, submittedAssignmentIds: Array.from(new Set([...e.submittedAssignmentIds, assignmentId])) }));
      const p = PROGRAMMES.find((x) => x.id === programmeId);
      if (p) mutate((s) => withNotification(s, p.ownerId, "Assignment submitted", `${viewer.user.firstName} submitted work for ${p.title}.`, `/academy/${p.id}`));
    },
    submitQuiz: (programmeId: string, answers: Record<string, number>) => {
      const p = PROGRAMMES.find((x) => x.id === programmeId);
      if (!p) return null;
      const correct = p.quiz.questions.filter((q) => answers[q.id] === q.answer).length;
      const score = Math.round((correct / p.quiz.questions.length) * 100);
      const passed = score >= p.quiz.passMark;
      updateEnrolment(programmeId, (e) => ({ ...e, quizAttempts: [...e.quizAttempts, { at: stamp(), score, passed }] }));
      return { score, passed, correct, total: p.quiz.questions.length };
    },
    saveGenerated: (g: Omit<GeneratedAssignment, "id" | "employeeId" | "createdAt">) => {
      const full: GeneratedAssignment = { ...g, id: uid("ga"), employeeId: me, createdAt: stamp() };
      mutate((s) => ({ ...s, generatedAssignments: [full, ...s.generatedAssignments] }));
      return full;
    },
    removeGenerated: (id: string) => mutate((s) => ({ ...s, generatedAssignments: s.generatedAssignments.filter((g) => g.id !== id) })),
  };
}

// Templated "AI" assignment generator. Deterministic per topic and level.
const TOPIC_DETAILS: Record<string, { system: string; skills: string[]; stretch: string }> = {
  Redis: { system: "a rate-limited public API for the Lumen answer service", skills: ["sorted sets", "TTLs", "Lua scripts for atomic updates"], stretch: "Add a Redis stream that publishes every throttled request for analytics." },
  Docker: { system: "the Kestrel sync service", skills: ["multi-stage builds", "non-root users", "health checks"], stretch: "Produce an SBOM and fail the build on critical vulnerabilities." },
  Kubernetes: { system: "the Atlas event consumer", skills: ["deployments", "readiness probes", "horizontal pod autoscaling"], stretch: "Add a pod disruption budget and test a node drain." },
  PostgreSQL: { system: "a leave-request service", skills: ["schema design", "indexes", "query plans"], stretch: "Partition the audit table by month and measure the effect." },
  TypeScript: { system: "a typed client for the Compass people API", skills: ["discriminated unions", "generics", "runtime validation"], stretch: "Generate the types from an OpenAPI schema." },
  React: { system: "an accessible file browser for the Documents module", skills: ["keyboard navigation", "server and client components", "loading states"], stretch: "Add virtualised rendering for folders with 5,000 files." },
  LLMs: { system: "a policy question-answering assistant", skills: ["retrieval", "citations", "evaluation sets"], stretch: "Add a refusal classifier and report its precision." },
  Security: { system: "the Kestrel offline sync", skills: ["threat modelling", "secret handling", "access control"], stretch: "Write a short incident runbook for a leaked API key." },
  Python: { system: "a nightly data-quality check for Atlas", skills: ["typed functions", "tests with pytest", "packaging with uv"], stretch: "Schedule it and alert on failures." },
  Leadership: { system: "your team's next quarter", skills: ["goal setting", "feedback", "delegation"], stretch: "Run a retrospective using your plan and write up what changed." },
};

export const GENERATOR_TOPICS = Object.keys(TOPIC_DETAILS);

export function generateAssignment(topic: string, level: Level, focus: string): Omit<GeneratedAssignment, "id" | "employeeId" | "createdAt"> {
  const d = TOPIC_DETAILS[topic] ?? TOPIC_DETAILS.Redis;
  const scope = level === "beginner" ? "a small, well-tested slice of" : level === "intermediate" ? "a production-ready version of" : "a resilient, observable version of";
  const hours = level === "beginner" ? "4 to 6 hours" : level === "intermediate" ? "1 to 2 days" : "3 to 4 days";
  const title = `${topic}: ${d.system.charAt(0).toUpperCase()}${d.system.slice(1)}`;
  const tasks = [
    `Read the brief and write a one-paragraph plan for ${scope} ${d.system}.`,
    `Implement the core using ${d.skills[0]} and ${d.skills[1]}.`,
    `Apply ${d.skills[2]} and explain the trade-offs in your README.`,
    level === "beginner" ? "Add at least five tests that cover the happy path and one failure." : "Add tests for edge cases and a short load or failure test.",
  ];
  if (level === "advanced") tasks.push(d.stretch);
  if (focus.trim()) tasks.push(`Keep this focus in mind throughout: ${focus.trim()}.`);
  return {
    topic,
    level,
    title,
    brief: `Design and build ${scope} ${d.system}. Expected effort: ${hours}. Submit a pull request to your sandbox repository and book a 20-minute review with a mentor.`,
    tasks,
    acceptance: [
      "The README explains how to run it in under five minutes.",
      `It demonstrates ${d.skills.join(", ")}.`,
      "Tests pass in CI.",
      level === "beginner" ? "A mentor can follow your reasoning from the commit history." : "You can explain one alternative design and why you did not choose it.",
    ],
  };
}
