"use client";

import type { Role } from "@/data/types";
import { ROLE_PERSONA, ROLES } from "@/lib/permissions";
import { demoStore } from "@/lib/store/demo-store";
import { mutate, useDemo } from "./core";

export function useSession() {
  const { db, viewer } = useDemo();

  /** The person who represents a role: the named persona, or anyone with that role. */
  const personaFor = (role: Role) => {
    const preferred = db.employees.find((e) => e.id === ROLE_PERSONA[role]);
    if (preferred?.role === role && preferred.status !== "suspended") return preferred;
    return db.employees.find((e) => e.role === role && e.status !== "suspended");
  };

  return {
    viewer,
    personas: ROLES.map((role) => ({ role, person: personaFor(role) })),
    switchTo: (employeeId: string) => mutate((s) => ({ ...s, currentUserId: employeeId })),
    resetDemo: () => {
      const keep = viewer.role;
      demoStore.reset();
      // Stay in the same role after a reset.
      mutate((s) => ({ ...s, currentUserId: ROLE_PERSONA[keep] }));
    },
  };
}

export function useNotifications() {
  const { db, viewer } = useDemo();
  const mine = db.notifications.filter((n) => n.userId === viewer.user.id).sort((a, b) => b.at.localeCompare(a.at));
  return {
    list: mine,
    unread: mine.filter((n) => !n.read).length,
    markRead: (id: string) => mutate((s) => ({ ...s, notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
    markAllRead: () =>
      mutate((s) => ({ ...s, notifications: s.notifications.map((n) => (n.userId === viewer.user.id ? { ...n, read: true } : n)) })),
  };
}
