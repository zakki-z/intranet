"use client";

import type { Priority, Ticket, TicketKind, TicketStatus } from "@/data/types";
import { fullName, mutate, stamp, uid, useDemo, withAudit, withNotification } from "./core";

const isClosed = (t: Ticket) => t.status === "resolved" || t.status === "closed";

export function useSupport() {
  const { db, viewer } = useDemo();
  const me = viewer.user.id;
  const canTriage = viewer.can("support.triage");
  const visible = (t: Ticket) => canTriage || t.requesterId === me || t.assigneeId === me;
  const sort = (a: Ticket, b: Ticket) => b.updatedAt.localeCompare(a.updatedAt);
  const agents = db.employees.filter((e) => e.departmentId === "d-ops" || e.id === "e10");

  const patch = (id: string, recipe: (t: Ticket) => Ticket) =>
    mutate((s) => ({ ...s, tickets: s.tickets.map((t) => (t.id === id ? { ...recipe(t), updatedAt: stamp() } : t)) }));

  return {
    canTriage,
    agents,
    all: db.tickets.filter(visible).sort(sort),
    mine: db.tickets.filter((t) => t.requesterId === me).sort(sort),
    assignedToMe: db.tickets.filter((t) => t.assigneeId === me && t.status !== "closed").sort(sort),
    unassigned: db.tickets.filter((t) => !t.assigneeId && t.status === "open"),
    get: (id: string): Ticket | "denied" | undefined => {
      const t = db.tickets.find((x) => x.id === id);
      if (!t) return undefined;
      return visible(t) ? t : "denied";
    },
    create: (input: { kind: TicketKind; title: string; description: string; category: string; priority: Priority }) => {
      const number = Math.max(1000, ...db.tickets.map((t) => t.number)) + 1;
      const ticket: Ticket = {
        id: `tkt-${number}`, number, ...input, status: "open", requesterId: me, assigneeId: null, createdAt: stamp(), updatedAt: stamp(), comments: [],
      };
      mutate((s) => {
        let next = { ...s, tickets: [ticket, ...s.tickets] };
        for (const admin of s.employees.filter((e) => s.permissions["support.triage"][e.role] && e.id !== me)) {
          next = withNotification(next, admin.id, `New ${input.kind}: ${input.title}`, `Raised by ${fullName(viewer.user)} · ${input.priority} priority`, `/support/${ticket.id}`);
        }
        return next;
      });
      return ticket;
    },
    comment: (id: string, body: string, internal = false) =>
      mutate((s) => {
        const t = s.tickets.find((x) => x.id === id);
        if (!t) return s;
        const comment = { id: uid("c"), authorId: me, body, at: stamp(), internal };
        const reopen = !internal && isClosed(t) && t.requesterId === me;
        let next = { ...s, tickets: s.tickets.map((x) => (x.id === id ? { ...x, comments: [...x.comments, comment], updatedAt: stamp(), status: reopen ? ("open" as const) : x.status } : x)) };
        if (!internal) {
          for (const uidTarget of [t.requesterId, t.assigneeId]) {
            if (uidTarget) next = withNotification(next, uidTarget, `${fullName(viewer.user)} replied on #${t.number}`, body.slice(0, 90), `/support/${t.id}`);
          }
        }
        return next;
      }),
    setStatus: (id: string, status: TicketStatus) => {
      patch(id, (t) => ({ ...t, status }));
      mutate((s) => {
        const t = s.tickets.find((x) => x.id === id)!;
        const next = withNotification(s, t.requesterId, `Ticket #${t.number} is now ${status.replace("-", " ")}`, t.title, `/support/${t.id}`);
        return canTriage ? withAudit(next, "Changed ticket status", `#${t.number} → ${status}`) : next;
      });
    },
    assign: (id: string, assigneeId: string | null) => {
      patch(id, (t) => ({ ...t, assigneeId, status: assigneeId && t.status === "open" ? "in-progress" : t.status }));
      mutate((s) => {
        const t = s.tickets.find((x) => x.id === id)!;
        let next = withAudit(s, "Assigned ticket", `#${t.number} → ${assigneeId ? fullName(s.employees.find((e) => e.id === assigneeId)) : "Unassigned"}`);
        if (assigneeId) next = withNotification(next, assigneeId, `Ticket #${t.number} assigned to you`, t.title, `/support/${t.id}`);
        return next;
      });
    },
    setPriority: (id: string, priority: Priority) => patch(id, (t) => ({ ...t, priority })),
  };
}
