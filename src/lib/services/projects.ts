"use client";

import type { Priority, Project, Task } from "@/data/types";
import { fullName, mutate, uid, useDemo, withAudit, withNotification } from "./core";

export function useProjects() {
  const { db, viewer } = useDemo();
  const canConfidential = viewer.can("projects.confidential");
  const isMember = (p: Project) => p.allocation.some((a) => a.employeeId === viewer.user.id) || p.ownerId === viewer.user.id;
  const visible = (p: Project) => !p.confidential || canConfidential || isMember(p);
  const list = db.projects.filter(visible);

  return {
    list,
    canConfidential,
    canEdit: viewer.can("projects.edit"),
    hiddenCount: db.projects.length - list.length,
    /** `undefined` if missing, `"denied"` if it exists but the viewer cannot see it. */
    get: (id: string): Project | "denied" | undefined => {
      const p = db.projects.find((x) => x.id === id);
      if (!p) return undefined;
      return visible(p) ? p : "denied";
    },
    forEmployee: (employeeId: string) => list.filter((p) => p.allocation.some((a) => a.employeeId === employeeId) || p.ownerId === employeeId),
    toggleMilestone: (projectId: string, milestoneId: string) => {
      if (!viewer.can("projects.edit")) return;
      mutate((s) => {
        const project = s.projects.find((p) => p.id === projectId);
        const milestone = project?.milestones.find((m) => m.id === milestoneId);
        if (!project || !milestone) return s;
        const milestones = project.milestones.map((m) => (m.id === milestoneId ? { ...m, done: !m.done } : m));
        const done = milestones.filter((m) => m.done).length;
        const progress = project.status === "completed" ? 100 : Math.max(project.progress, Math.round((done / milestones.length) * 100));
        const next = { ...s, projects: s.projects.map((p) => (p.id === projectId ? { ...p, milestones, progress } : p)) };
        return withAudit(next, milestone.done ? "Reopened milestone" : "Completed milestone", `${project.name}: ${milestone.title}`);
      });
    },
  };
}

export function useTasks() {
  const { db, viewer } = useDemo();
  const me = viewer.user.id;
  const sort = (a: Task, b: Task) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due);

  return {
    mine: db.tasks.filter((t) => t.assigneeId === me).sort(sort),
    forEmployee: (id: string) => db.tasks.filter((t) => t.assigneeId === id).sort(sort),
    forProject: (id: string) => db.tasks.filter((t) => t.projectId === id).sort(sort),
    add: (input: { title: string; due: string; priority: Priority; projectId: string | null; assigneeId?: string }) => {
      const assigneeId = input.assigneeId ?? me;
      mutate((s) => {
        const task: Task = { id: uid("tk"), title: input.title, assigneeId, createdById: me, projectId: input.projectId, due: input.due, done: false, priority: input.priority };
        const next = { ...s, tasks: [task, ...s.tasks] };
        const creator = s.employees.find((e) => e.id === me);
        return withNotification(next, assigneeId, `New task from ${fullName(creator)}`, input.title, "/");
      });
    },
    toggle: (id: string) => mutate((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),
    remove: (id: string) => mutate((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) })),
  };
}
