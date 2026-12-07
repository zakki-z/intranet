"use client";

import type { EmployeeStatus, Role } from "@/data/types";
import { LOCKED, PERMISSIONS, ROLE_LABEL, type Permission } from "@/lib/permissions";
import { fullName, mutate, uid, useDemo, withAudit } from "./core";

export function useAdmin() {
  const { db } = useDemo();
  const name = (id: string) => fullName(db.employees.find((e) => e.id === id));

  return {
    users: db.employees,
    departments: db.departments,
    matrix: db.permissions,
    audit: db.audit,
    isLocked: (permission: Permission, role: Role) => (LOCKED[permission] ?? []).includes(role),
    setRole: (employeeId: string, role: Role) =>
      mutate((s) => {
        const e = s.employees.find((x) => x.id === employeeId);
        if (!e || e.role === role) return s;
        const next = { ...s, employees: s.employees.map((x) => (x.id === employeeId ? { ...x, role } : x)) };
        return withAudit(next, "Changed role", `${name(employeeId)}: ${ROLE_LABEL[e.role]} → ${ROLE_LABEL[role]}`);
      }),
    setDepartment: (employeeId: string, departmentId: string) =>
      mutate((s) => {
        const next = { ...s, employees: s.employees.map((x) => (x.id === employeeId ? { ...x, departmentId } : x)) };
        return withAudit(next, "Moved department", `${name(employeeId)} → ${s.departments.find((d) => d.id === departmentId)?.name}`);
      }),
    setStatus: (employeeId: string, status: EmployeeStatus) =>
      mutate((s) => {
        const next = { ...s, employees: s.employees.map((x) => (x.id === employeeId ? { ...x, status } : x)) };
        return withAudit(next, status === "suspended" ? "Suspended account" : "Reactivated account", name(employeeId));
      }),
    addDepartment: (input: { name: string; description: string; headId: string }) =>
      mutate((s) => withAudit({ ...s, departments: [...s.departments, { id: uid("d"), ...input }] }, "Created department", input.name)),
    updateDepartment: (id: string, input: { name: string; description: string; headId: string }) =>
      mutate((s) => withAudit({ ...s, departments: s.departments.map((d) => (d.id === id ? { ...d, ...input } : d)) }, "Updated department", input.name)),
    togglePermission: (permission: Permission, role: Role) =>
      mutate((s) => {
        if ((LOCKED[permission] ?? []).includes(role)) return s;
        const value = !s.permissions[permission][role];
        const next = { ...s, permissions: { ...s.permissions, [permission]: { ...s.permissions[permission], [role]: value } } };
        const label = PERMISSIONS.find((p) => p.key === permission)?.label ?? permission;
        return withAudit(next, value ? "Granted permission" : "Revoked permission", `${ROLE_LABEL[role]} · ${label}`);
      }),
    resetPermissions: (defaults: typeof db.permissions) => mutate((s) => withAudit({ ...s, permissions: defaults }, "Reset permissions", "All roles → defaults")),
  };
}
