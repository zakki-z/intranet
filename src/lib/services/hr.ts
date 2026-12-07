"use client";

import { INTERN_ALLOWANCE, LEAVE_ALLOWANCE, LEAVE_TYPE_LABEL } from "@/data/hr";
import type { Employee, EmployeeDocument, LeaveRequest, LeaveType } from "@/data/types";
import { formatShort, todayKey, workingDaysBetween } from "@/lib/dates";
import { fullName, mutate, reportingLine, stamp, uid, useDemo, withAudit, withNotification } from "./core";

export type HrScope = "self" | "team" | "all";

export function useHr() {
  const { db, viewer } = useDemo();
  const me = viewer.user;
  const scope: HrScope = viewer.can("hr.all") ? "all" : viewer.can("hr.team") ? "team" : "self";
  const team = reportingLine(db.employees, me.id);
  const inScope: Employee[] = scope === "all" ? db.employees : scope === "team" ? [me, ...team] : [me];
  const scopeIds = new Set(inScope.map((e) => e.id));
  const teamIds = new Set(team.map((e) => e.id));

  const canDecide = (r: LeaveRequest) =>
    r.status === "pending" && r.employeeId !== me.id && (viewer.can("hr.all") || (viewer.can("hr.team") && teamIds.has(r.employeeId)));

  const balance = (employeeId: string) => {
    const emp = db.employees.find((e) => e.id === employeeId);
    const allowance = emp?.role === "intern" ? INTERN_ALLOWANCE : LEAVE_ALLOWANCE[emp?.location ?? "brighton"];
    const annual = db.leave.filter((l) => l.employeeId === employeeId && l.type === "annual");
    const taken = annual.filter((l) => l.status === "approved" && l.end < todayKey()).reduce((n, l) => n + l.days, 0);
    const booked = annual.filter((l) => l.status === "approved" && l.end >= todayKey()).reduce((n, l) => n + l.days, 0);
    const pending = annual.filter((l) => l.status === "pending").reduce((n, l) => n + l.days, 0);
    const sick = db.leave.filter((l) => l.employeeId === employeeId && l.type === "sick" && l.status === "approved").reduce((n, l) => n + l.days, 0);
    return { allowance, taken, booked, pending, sick, remaining: allowance - taken - booked };
  };

  const todayRecord = db.attendance.find((a) => a.employeeId === me.id && a.date === todayKey());

  return {
    scope,
    inScope,
    team,
    canDecide,
    balance,
    leave: db.leave.filter((l) => scopeIds.has(l.employeeId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    myLeave: db.leave.filter((l) => l.employeeId === me.id).sort((a, b) => b.start.localeCompare(a.start)),
    toDecide: db.leave.filter(canDecide).sort((a, b) => a.start.localeCompare(b.start)),
    whoIsOff: (day: string) => db.leave.filter((l) => l.status === "approved" && day >= l.start && day <= l.end && scopeIds.has(l.employeeId)),
    requestLeave: (input: { type: LeaveType; start: string; end: string; reason: string }) => {
      const days = workingDaysBetween(input.start, input.end);
      const request: LeaveRequest = {
        id: uid("lv"), employeeId: me.id, type: input.type, start: input.start, end: input.end, days, reason: input.reason,
        status: "pending", createdAt: stamp(), decidedById: null, decidedAt: null, decisionNote: "",
      };
      mutate((s) => {
        let next = { ...s, leave: [request, ...s.leave] };
        if (me.managerId) {
          next = withNotification(next, me.managerId, `Leave request from ${fullName(me)}`, `${LEAVE_TYPE_LABEL[input.type]}, ${formatShort(input.start)}–${formatShort(input.end)} (${days} day${days === 1 ? "" : "s"})`, "/hr/leave");
        }
        return next;
      });
      return request;
    },
    cancelLeave: (id: string) => mutate((s) => ({ ...s, leave: s.leave.map((l) => (l.id === id && l.employeeId === me.id ? { ...l, status: "cancelled" } : l)) })),
    decide: (id: string, approve: boolean, note: string) =>
      mutate((s) => {
        const r = s.leave.find((l) => l.id === id);
        if (!r) return s;
        const status = approve ? "approved" : "rejected";
        let next = {
          ...s,
          leave: s.leave.map((l) => (l.id === id ? { ...l, status, decidedById: me.id, decidedAt: stamp(), decisionNote: note } as LeaveRequest : l)),
        };
        next = withNotification(next, r.employeeId, approve ? "Leave approved" : "Leave declined", `${fullName(me)} ${approve ? "approved" : "declined"} your ${LEAVE_TYPE_LABEL[r.type].toLowerCase()} from ${formatShort(r.start)}.${note ? ` “${note}”` : ""}`, "/hr/leave");
        return withAudit(next, approve ? "Approved leave" : "Declined leave", `${fullName(s.employees.find((e) => e.id === r.employeeId))}, ${formatShort(r.start)}–${formatShort(r.end)}`);
      }),

    // Attendance
    todayRecord,
    attendanceFor: (employeeId: string) => db.attendance.filter((a) => a.employeeId === employeeId),
    attendanceOn: (day: string) => db.attendance.filter((a) => a.date === day && scopeIds.has(a.employeeId)),
    clockIn: (status: "office" | "remote") =>
      mutate((s) => ({
        ...s,
        attendance: [...s.attendance.filter((a) => !(a.employeeId === me.id && a.date === todayKey())), { employeeId: me.id, date: todayKey(), status, clockIn: stamp(), clockOut: null }],
      })),
    clockOut: () =>
      mutate((s) => ({ ...s, attendance: s.attendance.map((a) => (a.employeeId === me.id && a.date === todayKey() ? { ...a, clockOut: stamp() } : a)) })),

    // Onboarding
    onboarding: db.onboarding.filter((o) => scopeIds.has(o.employeeId)),
    myOnboarding: db.onboarding.find((o) => o.employeeId === me.id),
    canTick: (employeeId: string, owner: string) =>
      viewer.can("hr.all") || (owner === "employee" && employeeId === me.id) || (owner === "manager" && teamIds.has(employeeId)) || (owner === "it" && viewer.role === "admin"),
    toggleOnboarding: (employeeId: string, itemId: string) =>
      mutate((s) => ({
        ...s,
        onboarding: s.onboarding.map((o) => (o.employeeId === employeeId ? { ...o, items: o.items.map((i) => (i.id === itemId ? { ...i, done: !i.done } : i)) } : o)),
      })),

    // Documents
    documents: db.employeeDocuments.filter((d) => scopeIds.has(d.employeeId)).sort((a, b) => b.date.localeCompare(a.date)),
    canAddDocuments: viewer.can("hr.all"),
    addDocument: (input: { employeeId: string; title: string; kind: EmployeeDocument["kind"]; sizeKb: number }) =>
      mutate((s) => {
        const doc: EmployeeDocument = { id: uid("ed"), ...input, date: todayKey() };
        const next = withNotification({ ...s, employeeDocuments: [doc, ...s.employeeDocuments] }, input.employeeId, "New HR document", `${input.title} was added to your documents.`, "/hr/documents");
        return withAudit(next, "Added HR document", `${fullName(s.employees.find((e) => e.id === input.employeeId))}: ${input.title}`);
      }),
  };
}
