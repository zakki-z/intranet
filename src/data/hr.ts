import { addDays, format, parseISO, subDays } from "date-fns";
import { dayFromNow, daysFromNow, now, workdayFromNow, workingDaysBetween } from "@/lib/dates";
import type {
  AttendanceRecord, AttendanceStatus, Employee, EmployeeDocument, LeaveRequest, LeaveType, OnboardingChecklist, OnboardingItem,
} from "./types";

export const LEAVE_ALLOWANCE: Record<Employee["location"], number> = { brighton: 25, oujda: 22 };
export const INTERN_ALLOWANCE = 12;

export const LEAVE_TYPE_LABEL: Record<LeaveType, string> = {
  annual: "Annual leave",
  sick: "Sick leave",
  unpaid: "Unpaid leave",
  compassionate: "Compassionate leave",
};

export function seedLeave(): LeaveRequest[] {
  const r = (
    id: string, employeeId: string, type: LeaveType, startWd: number, lengthWd: number, status: LeaveRequest["status"],
    reason: string, decidedById: string | null = null, createdDaysAgo = 5,
  ): LeaveRequest => {
    const start = workdayFromNow(startWd);
    const end = lengthWd <= 1 ? start : (() => {
      let d = parseISO(start);
      let left = lengthWd - 1;
      while (left > 0) { d = addDays(d, 1); if (d.getDay() !== 0 && d.getDay() !== 6) left -= 1; }
      return format(d, "yyyy-MM-dd");
    })();
    return {
      id, employeeId, type, start, end, days: workingDaysBetween(start, end), reason, status,
      createdAt: daysFromNow(-createdDaysAgo, 10),
      decidedById, decidedAt: decidedById ? daysFromNow(-Math.max(0, createdDaysAgo - 1), 16) : null,
      decisionNote: status === "rejected" ? "Clashes with the Atlas cutover. Can we move it a week later?" : "",
    };
  };
  return [
    // Imane (employee persona)
    r("lv01", "e06", "annual", -40, 5, "approved", "Family visit in Fès", "e05", 60),
    r("lv02", "e06", "sick", -18, 1, "approved", "Migraine", "e05", 18),
    r("lv03", "e06", "annual", 14, 3, "pending", "Long weekend in Chefchaouen", null, 2),
    // Rayan (intern persona)
    r("lv04", "e07", "annual", 20, 1, "pending", "University exam", null, 1),
    // Daniel's team
    r("lv05", "e08", "annual", 9, 5, "pending", "Christmas with family in Valencia", null, 3),
    r("lv06", "e09", "annual", 4, 2, "pending", "Moving house", null, 1),
    r("lv07", "e10", "annual", -8, 3, "approved", "Climbing trip", "e05", 30),
    r("lv08", "e11", "annual", 25, 4, "approved", "Wedding in Rabat", "e05", 20),
    r("lv09", "e10", "annual", 6, 2, "rejected", "Short break", "e05", 9),
    // Others (HR sees everyone)
    r("lv10", "e13", "annual", 2, 3, "approved", "Conference in Lisbon", "e12", 25),
    r("lv11", "e14", "sick", -2, 2, "approved", "Flu", "e12", 2),
    r("lv12", "e18", "annual", 11, 5, "pending", "Holiday", null, 2),
    r("lv13", "e19", "annual", -60, 10, "approved", "Summer holiday", "e17", 90),
    r("lv14", "e21", "compassionate", -12, 2, "approved", "Family bereavement", "e03", 13),
    r("lv15", "e23", "annual", 0, 1, "approved", "Dentist and afternoon off", "e04", 10),
    r("lv16", "e15", "annual", 15, 3, "pending", "Family visit", null, 1),
    r("lv17", "e05", "annual", 22, 5, "approved", "End-of-year break", "e02", 14),
    r("lv18", "e04", "annual", -30, 3, "approved", "Eid with family", "e24", 50),
  ];
}

// Deterministic pseudo-random so attendance looks varied but stable per person.
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}

const PERSONA_IDS = ["e03", "e04", "e05", "e06", "e07"];

export function seedAttendance(employees: Employee[], leave: LeaveRequest[]): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const today = now();
  for (const emp of employees) {
    const started = parseISO(emp.startDate);
    for (let back = 35; back >= 0; back -= 1) {
      const d = subDays(today, back);
      if (d.getDay() === 0 || d.getDay() === 6 || d < started) continue;
      const key = format(d, "yyyy-MM-dd");
      const onLeave = leave.some((l) => l.employeeId === emp.id && l.status === "approved" && key >= l.start && key <= l.end);
      const roll = hash(`${emp.id}-${key}`);
      let status: AttendanceStatus = d.getDay() === 2 ? "office" : roll < 0.5 ? "office" : roll < 0.96 ? "remote" : "absent";
      if (onLeave) status = "leave";
      const startMin = 8 * 60 + 15 + Math.floor(hash(`${key}-${emp.id}-in`) * 90);
      const lengthMin = 7 * 60 + 30 + Math.floor(hash(`${key}-${emp.id}-out`) * 90);
      const at = (mins: number) => { const t = new Date(d); t.setHours(Math.floor(mins / 60), mins % 60, 0, 0); return t.toISOString(); };
      const working = status === "office" || status === "remote";
      if (back === 0) {
        // Today: colleagues who have already started are clocked in; the role personas start fresh.
        if (PERSONA_IDS.includes(emp.id) || !working || Date.parse(at(startMin)) > today.getTime()) continue;
        records.push({ employeeId: emp.id, date: key, status, clockIn: at(startMin), clockOut: null });
        continue;
      }
      records.push({
        employeeId: emp.id, date: key, status,
        clockIn: working ? at(startMin) : null,
        clockOut: working ? at(startMin + lengthMin) : null,
      });
    }
  }
  return records;
}

function checklist(employeeId: string, buddyId: string, doneIds: string[]): OnboardingChecklist {
  const items: Omit<OnboardingItem, "done">[] = [
    { id: "o1", title: "Contract signed and right-to-work checked", owner: "hr", dueInDays: -7 },
    { id: "o2", title: "Laptop and accessories ready", owner: "it", dueInDays: -1 },
    { id: "o3", title: "Google Workspace, GitHub and Slack accounts", owner: "it", dueInDays: 0 },
    { id: "o4", title: "Welcome lunch with buddy", owner: "manager", dueInDays: 0 },
    { id: "o5", title: "Complete Onboarding Essentials in the Academy", owner: "employee", dueInDays: 5 },
    { id: "o6", title: "Read the information security policy", owner: "employee", dueInDays: 3 },
    { id: "o7", title: "Set up local development environment", owner: "employee", dueInDays: 4 },
    { id: "o8", title: "Agree a 30-day plan", owner: "manager", dueInDays: 10 },
    { id: "o9", title: "Payroll and bank details submitted", owner: "hr", dueInDays: 7 },
    { id: "o10", title: "First-month check-in with HR", owner: "hr", dueInDays: 28 },
  ];
  return { employeeId, buddyId, items: items.map((i) => ({ ...i, done: doneIds.includes(i.id) })) };
}

export function seedOnboarding(): OnboardingChecklist[] {
  return [
    checklist("e07", "e06", ["o1", "o2", "o3", "o4", "o6"]),
    checklist("e25", "e08", ["o1", "o2", "o3", "o4"]),
    checklist("e16", "e13", ["o1", "o2", "o3", "o4", "o5", "o6", "o7", "o8", "o9"]),
  ];
}

export function seedEmployeeDocuments(employees: Employee[]): EmployeeDocument[] {
  const docs: EmployeeDocument[] = [];
  for (const emp of employees) {
    docs.push({ id: `${emp.id}-contract`, employeeId: emp.id, title: emp.role === "intern" ? "Internship agreement" : "Employment contract", kind: "contract", date: emp.startDate, sizeKb: 220 });
    docs.push({ id: `${emp.id}-security`, employeeId: emp.id, title: "Information security policy acknowledgement", kind: "policy", date: dayFromNow(-5), sizeKb: 48 });
    if (emp.status !== "onboarding") {
      for (let m = 1; m <= 3; m += 1) {
        const d = subDays(now(), m * 30);
        docs.push({ id: `${emp.id}-pay-${m}`, employeeId: emp.id, title: `Payslip ${format(d, "MMMM yyyy")}`, kind: "payslip", date: `${format(d, "yyyy-MM")}-28`, sizeKb: 64 });
      }
    }
  }
  docs.push({ id: "e06-cert", employeeId: "e06", title: "Applied LLM Engineering certificate", kind: "certificate", date: dayFromNow(-42), sizeKb: 120 });
  docs.push({ id: "e05-letter", employeeId: "e05", title: "Promotion letter: Engineering Manager", kind: "letter", date: dayFromNow(-300), sizeKb: 90 });
  return docs;
}
