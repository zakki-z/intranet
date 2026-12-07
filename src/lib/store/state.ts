import { seedEnrolments } from "@/data/academy";
import { seedDrive } from "@/data/documents";
import { seedAttendance, seedEmployeeDocuments, seedLeave, seedOnboarding } from "@/data/hr";
import { seedDepartments, seedEmployees } from "@/data/people";
import { seedProjects, seedTasks } from "@/data/projects";
import { seedNotifications, seedTickets } from "@/data/support";
import type {
  AttendanceRecord, AuditEntry, Department, DriveItem, Employee, EmployeeDocument, Enrolment, GeneratedAssignment,
  LeaveRequest, Notification, OnboardingChecklist, Project, Task, Ticket,
} from "@/data/types";
import { daysFromNow, todayKey } from "@/lib/dates";
import { DEFAULT_MATRIX, ROLE_PERSONA, type PermissionMatrix } from "@/lib/permissions";

/** Everything the demo can change. Static content (articles, programmes…) is not stored. */
export interface DemoState {
  version: number;
  seededOn: string;
  currentUserId: string;
  employees: Employee[];
  departments: Department[];
  projects: Project[];
  tasks: Task[];
  enrolments: Enrolment[];
  generatedAssignments: GeneratedAssignment[];
  drive: DriveItem[];
  leave: LeaveRequest[];
  attendance: AttendanceRecord[];
  onboarding: OnboardingChecklist[];
  employeeDocuments: EmployeeDocument[];
  tickets: Ticket[];
  notifications: Notification[];
  audit: AuditEntry[];
  permissions: PermissionMatrix;
}

export const STATE_VERSION = 5;

export function seedState(): DemoState {
  const employees = seedEmployees();
  const leave = seedLeave();
  return {
    version: STATE_VERSION,
    seededOn: todayKey(),
    currentUserId: ROLE_PERSONA.employee,
    employees,
    departments: seedDepartments(),
    projects: seedProjects(),
    tasks: seedTasks(),
    enrolments: seedEnrolments(),
    generatedAssignments: [],
    drive: seedDrive(),
    leave,
    attendance: seedAttendance(employees, leave),
    onboarding: seedOnboarding(),
    employeeDocuments: seedEmployeeDocuments(employees),
    tickets: seedTickets(),
    notifications: seedNotifications(),
    audit: [
      { id: "au1", at: daysFromNow(-1, 16), actorId: "e04", action: "Changed role", target: "Nour El Fassi: Employee → Intern" },
      { id: "au2", at: daysFromNow(-2, 10), actorId: "e04", action: "Granted permission", target: "Manager · Open restricted folders" },
      { id: "au3", at: daysFromNow(-3, 9), actorId: "e03", action: "Created account", target: "Ethan Clarke (QA Engineer)" },
      { id: "au4", at: daysFromNow(-5, 14), actorId: "e04", action: "Moved department", target: "Youssef Amrani → Operations & IT" },
      { id: "au5", at: daysFromNow(-12, 11), actorId: "e03", action: "Created account", target: "Rayan Ziani (Intern)" },
    ],
    permissions: DEFAULT_MATRIX,
  };
}
