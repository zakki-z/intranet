"use client";

import { createContext, useContext } from "react";
import type { AuditEntry, Employee, Notification, Role } from "@/data/types";
import { now } from "@/lib/dates";
import type { Permission } from "@/lib/permissions";
import { demoStore } from "@/lib/store/demo-store";
import type { DemoState } from "@/lib/store/state";

export interface Viewer {
  user: Employee;
  role: Role;
  can: (permission: Permission) => boolean;
}

export interface DemoContextValue {
  db: DemoState;
  viewer: Viewer;
}

export const DemoContext = createContext<DemoContextValue | null>(null);

export function buildViewer(db: DemoState): Viewer {
  const user = db.employees.find((e) => e.id === db.currentUserId) ?? db.employees[0];
  return {
    user,
    role: user.role,
    can: (permission) => db.permissions[permission]?.[user.role] ?? false,
  };
}

/** Access the loaded demo data. Only valid inside the app shell. */
export function useDemo(): DemoContextValue {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside <DemoProvider>");
  return ctx;
}

export function useViewer(): Viewer {
  return useDemo().viewer;
}

export function useCan(permission: Permission): boolean {
  return useDemo().viewer.can(permission);
}

export const mutate = demoStore.update;

let seq = 0;
export function uid(prefix: string): string {
  seq += 1;
  return `${prefix}-${now().getTime().toString(36)}${seq.toString(36)}`;
}

export function stamp(): string {
  return now().toISOString();
}

export function withNotification(db: DemoState, userId: string, title: string, body: string, href: string): DemoState {
  if (userId === db.currentUserId) return db;
  const n: Notification = { id: uid("nt"), userId, title, body, href, at: stamp(), read: false };
  return { ...db, notifications: [n, ...db.notifications] };
}

export function withAudit(db: DemoState, action: string, target: string): DemoState {
  const entry: AuditEntry = { id: uid("au"), at: stamp(), actorId: db.currentUserId, action, target };
  return { ...db, audit: [entry, ...db.audit] };
}

export function fullName(e: Pick<Employee, "firstName" | "lastName"> | undefined): string {
  return e ? `${e.firstName} ${e.lastName}` : "Unknown";
}

export function initials(e: Pick<Employee, "firstName" | "lastName"> | undefined): string {
  if (!e) return "?";
  return `${e.firstName[0] ?? ""}${e.lastName[0] ?? ""}`.toUpperCase();
}

/** Everyone below `managerId` in the reporting line. */
export function reportingLine(employees: Employee[], managerId: string): Employee[] {
  const out: Employee[] = [];
  const queue = [managerId];
  while (queue.length) {
    const id = queue.shift()!;
    for (const e of employees) {
      if (e.managerId === id && !out.includes(e)) {
        out.push(e);
        queue.push(e.id);
      }
    }
  }
  return out;
}
