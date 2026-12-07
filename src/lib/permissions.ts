import type { Role } from "@/data/types";

// The single source of truth for who can do what. Admin edits a copy of this
// matrix in Access Management; the copy lives in the demo store.

export const ROLES: Role[] = ["admin", "hr", "manager", "employee", "intern"];

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  hr: "HR",
  manager: "Manager",
  employee: "Employee",
  intern: "Intern",
};

export const ROLE_DESCRIPTION: Record<Role, string> = {
  admin: "Full access, including Access Management and ticket triage.",
  hr: "Sees every employee's HR records, onboarding and training.",
  manager: "Approves leave and sees records for their reporting line.",
  employee: "Sees their own records and company-wide content.",
  intern: "Like an employee, with restricted contact details and sharing.",
};

/** The person you become when switching to each role. */
export const ROLE_PERSONA: Record<Role, string> = {
  admin: "e04",
  hr: "e03",
  manager: "e05",
  employee: "e06",
  intern: "e07",
};

export const PERMISSIONS = [
  { key: "dashboard.view", group: "Dashboard", label: "View dashboard" },
  { key: "academy.view", group: "Academy", label: "Use the Academy" },
  { key: "academy.generate", group: "Academy", label: "Generate AI assignments" },
  { key: "academy.team", group: "Academy", label: "See team training progress" },
  { key: "knowledge.view", group: "Knowledge Base", label: "Read the knowledge base" },
  { key: "knowledge.restricted", group: "Knowledge Base", label: "Read restricted articles" },
  { key: "documents.view", group: "Documents", label: "Browse documents" },
  { key: "documents.upload", group: "Documents", label: "Upload files and new versions" },
  { key: "documents.share", group: "Documents", label: "Share files" },
  { key: "documents.restricted", group: "Documents", label: "Open restricted folders" },
  { key: "people.view", group: "People", label: "Browse the directory" },
  { key: "people.contact", group: "People", label: "See phone numbers" },
  { key: "hr.view", group: "HR", label: "Use HR self-service" },
  { key: "hr.team", group: "HR", label: "Manage reporting line (approve leave)" },
  { key: "hr.all", group: "HR", label: "Manage all employees" },
  { key: "projects.view", group: "Projects", label: "Browse projects" },
  { key: "projects.confidential", group: "Projects", label: "See confidential projects and budgets" },
  { key: "projects.edit", group: "Projects", label: "Update milestones" },
  { key: "assistant.use", group: "AI Assistant", label: "Use the AI assistant" },
  { key: "support.view", group: "IT & Support", label: "Raise tickets and requests" },
  { key: "support.triage", group: "IT & Support", label: "Triage and assign tickets" },
  { key: "admin.view", group: "Access Management", label: "Open Access Management" },
] as const;

export type Permission = (typeof PERMISSIONS)[number]["key"];
export type PermissionMatrix = Record<Permission, Record<Role, boolean>>;

const all = { admin: true, hr: true, manager: true, employee: true, intern: true };
const only = (...roles: Role[]): Record<Role, boolean> => ({
  admin: roles.includes("admin"),
  hr: roles.includes("hr"),
  manager: roles.includes("manager"),
  employee: roles.includes("employee"),
  intern: roles.includes("intern"),
});

export const DEFAULT_MATRIX: PermissionMatrix = {
  "dashboard.view": all,
  "academy.view": all,
  "academy.generate": all,
  "academy.team": only("admin", "hr", "manager"),
  "knowledge.view": all,
  "knowledge.restricted": only("admin", "hr", "manager"),
  "documents.view": all,
  "documents.upload": only("admin", "hr", "manager", "employee"),
  "documents.share": only("admin", "hr", "manager", "employee"),
  "documents.restricted": only("admin", "manager"),
  "people.view": all,
  "people.contact": only("admin", "hr", "manager", "employee"),
  "hr.view": all,
  "hr.team": only("admin", "hr", "manager"),
  "hr.all": only("admin", "hr"),
  "projects.view": all,
  "projects.confidential": only("admin", "manager"),
  "projects.edit": only("admin", "manager"),
  "assistant.use": all,
  "support.view": all,
  "support.triage": only("admin"),
  "admin.view": only("admin"),
};

/** Cells Admin cannot switch off, so nobody locks themselves out. */
export const LOCKED: Partial<Record<Permission, Role[]>> = {
  "admin.view": ["admin"],
};

/** Route prefix → permission needed to open it. Most specific first. */
export const ROUTE_PERMISSIONS: [prefix: string, permission: Permission][] = [
  ["/academy/generate", "academy.generate"],
  ["/academy/team", "academy.team"],
  ["/academy", "academy.view"],
  ["/knowledge", "knowledge.view"],
  ["/documents", "documents.view"],
  ["/people", "people.view"],
  ["/hr", "hr.view"],
  ["/projects", "projects.view"],
  ["/assistant", "assistant.use"],
  ["/support", "support.view"],
  ["/admin", "admin.view"],
];

export function permissionForPath(pathname: string): Permission {
  for (const [prefix, permission] of ROUTE_PERMISSIONS) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return permission;
  }
  return "dashboard.view";
}

export function normaliseMatrix(matrix: Partial<PermissionMatrix> | undefined): PermissionMatrix {
  const out = {} as PermissionMatrix;
  for (const { key } of PERMISSIONS) {
    out[key] = { ...DEFAULT_MATRIX[key], ...(matrix?.[key] ?? {}) };
    for (const role of LOCKED[key] ?? []) out[key][role] = true;
  }
  return out;
}
