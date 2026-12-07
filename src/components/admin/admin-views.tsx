"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { Lock, Pencil, Plus, RotateCcw, ScrollText, SearchX } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, PageHeader, StatCard, SubNav } from "@/components/common/page";
import { PersonAvatar } from "@/components/common/person";
import { StatusPill } from "@/components/common/status";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { Department, Role } from "@/data/types";
import { formatDate, relative } from "@/lib/dates";
import { DEFAULT_MATRIX, PERMISSIONS, ROLE_DESCRIPTION, ROLE_LABEL, ROLES } from "@/lib/permissions";
import { useAdmin } from "@/lib/services/admin";
import { fullName, useViewer } from "@/lib/services/core";
import { usePeople } from "@/lib/services/people";

function AdminHeader({ description }: { description: string }) {
  return (
    <>
      <PageHeader title="Access Management" description={description} eyebrow="Admin only" />
      <SubNav
        items={[
          { href: "/admin", label: "Users", exact: true },
          { href: "/admin/roles", label: "Roles & permissions" },
          { href: "/admin/departments", label: "Departments" },
          { href: "/admin/audit", label: "Audit log" },
        ]}
      />
    </>
  );
}

export function AdminUsersView() {
  const admin = useAdmin();
  const viewer = useViewer();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const q = query.trim().toLowerCase();
  const users = admin.users
    .filter((u) => roleFilter === "all" || u.role === roleFilter)
    .filter((u) => !q || `${fullName(u)} ${u.email} ${u.title}`.toLowerCase().includes(q))
    .sort((a, b) => a.firstName.localeCompare(b.firstName));

  return (
    <div>
      <AdminHeader description="Manage accounts, roles and departments. Every change is written to the audit log." />
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Accounts" value={admin.users.length} />
        {ROLES.map((r) => <StatCard key={r} label={ROLE_LABEL[r]} value={admin.users.filter((u) => u.role === r).length} />)}
      </div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="user-search" className="sr-only">Search users</label>
        <Input id="user-search" placeholder="Search by name, email or title…" value={query} onChange={(e) => setQuery(e.target.value)} className="h-9 sm:max-w-sm" />
        <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as typeof roleFilter)}>
          <SelectTrigger className="h-9 w-40" aria-label="Filter by role"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            {ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {users.length === 0 ? (
        <EmptyState icon={SearchX} title="No users match" />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="hidden md:table-cell">Department</TableHead>
                <TableHead className="hidden lg:table-cell">Location</TableHead>
                <TableHead>Active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => {
                const self = u.id === viewer.user.id;
                return (
                  <TableRow key={u.id}>
                    <TableCell>
                      <Link href={`/people/${u.id}`} className="flex items-center gap-3 hover:underline">
                        <PersonAvatar person={u} size="sm" />
                        <span className="min-w-0">
                          <span className="block font-medium">{fullName(u)}{self && <span className="font-normal text-muted-foreground"> (you)</span>}</span>
                          <span className="block text-xs text-muted-foreground">{u.email}</span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={u.role}
                        disabled={self}
                        onValueChange={(v) => { admin.setRole(u.id, v as Role); toast.success(`${fullName(u)} is now ${ROLE_LABEL[v as Role]}`); }}
                      >
                        <SelectTrigger className="h-8 w-32" aria-label={`Role for ${fullName(u)}`} title={self ? "You cannot change your own role" : undefined}><SelectValue /></SelectTrigger>
                        <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}</SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Select value={u.departmentId} onValueChange={(v) => { admin.setDepartment(u.id, v); toast.success("Department updated"); }}>
                        <SelectTrigger className="h-8 w-44" aria-label={`Department for ${fullName(u)}`}><SelectValue /></SelectTrigger>
                        <SelectContent>{admin.departments.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">{u.location === "brighton" ? "Brighton" : "Oujda"}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={u.status !== "suspended"}
                          disabled={self}
                          aria-label={`${u.status === "suspended" ? "Reactivate" : "Suspend"} ${fullName(u)}`}
                          onCheckedChange={(on) => { admin.setStatus(u.id, on ? "active" : "suspended"); toast.success(on ? `${fullName(u)} reactivated` : `${fullName(u)} suspended`); }}
                        />
                        {u.status === "onboarding" && <StatusPill tone="info" dot={false}>New</StatusPill>}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      <p className="mt-4 text-sm text-muted-foreground">Tip: changing someone&rsquo;s role changes what the role switcher shows. Suspended people cannot be switched to.</p>
    </div>
  );
}

export function AdminRolesView() {
  const admin = useAdmin();
  const [confirm, setConfirm] = useState(false);
  const groups = Array.from(new Set(PERMISSIONS.map((p) => p.group)));
  const changed = PERMISSIONS.reduce((n, p) => n + ROLES.filter((r) => admin.matrix[p.key][r] !== DEFAULT_MATRIX[p.key][r]).length, 0);

  return (
    <div>
      <AdminHeader description="The permission matrix drives navigation, pages and actions across the whole app. Changes apply immediately." />
      <div className="mb-4 grid gap-3 md:grid-cols-5">
        {ROLES.map((r) => (
          <div key={r} className="rounded-xl border bg-card p-4">
            <p className="font-medium">{ROLE_LABEL[r]}</p>
            <p className="mt-1 text-xs text-muted-foreground">{ROLE_DESCRIPTION[r]}</p>
            <p className="mt-2 text-xs tabular-nums text-muted-foreground">{PERMISSIONS.filter((p) => admin.matrix[p.key][r]).length} of {PERMISSIONS.length} permissions</p>
          </div>
        ))}
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{changed ? `${changed} change${changed === 1 ? "" : "s"} from the defaults.` : "Using the default permissions."} Try revoking “Use the AI assistant” from Employee, then switch to the Employee role.</p>
        <Button variant="outline" size="sm" disabled={!changed} onClick={() => setConfirm(true)}><RotateCcw /> Reset to defaults</Button>
      </div>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b">
              <th scope="col" className="px-4 py-3 text-left font-medium">Permission</th>
              {ROLES.map((r) => <th key={r} scope="col" className="w-24 px-2 py-3 text-center font-medium">{ROLE_LABEL[r]}</th>)}
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <Fragment key={g}>
                <tr className="bg-muted/50">
                  <th colSpan={ROLES.length + 1} scope="colgroup" className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{g}</th>
                </tr>
                {PERMISSIONS.filter((p) => p.group === g).map((p) => (
                  <tr key={p.key} className="border-b last:border-0">
                    <th scope="row" className="px-4 py-2.5 text-left font-normal">
                      {p.label}
                      <span className="ml-2 font-mono text-[0.7rem] text-muted-foreground max-md:hidden">{p.key}</span>
                    </th>
                    {ROLES.map((r) => {
                      const locked = admin.isLocked(p.key, r);
                      const on = admin.matrix[p.key][r];
                      const differs = on !== DEFAULT_MATRIX[p.key][r];
                      return (
                        <td key={r} className="px-2 py-2.5 text-center">
                          <span className="inline-flex items-center gap-1">
                            <Checkbox
                              checked={on}
                              disabled={locked}
                              aria-label={`${ROLE_LABEL[r]}: ${p.label}`}
                              onCheckedChange={() => {
                                admin.togglePermission(p.key, r);
                                toast.success(`${on ? "Revoked" : "Granted"}: ${p.label}`, { description: `${ROLE_LABEL[r]} role` });
                              }}
                            />
                            {locked && <Lock className="size-3 text-muted-foreground" aria-label="Locked so admins keep access" />}
                            {differs && <span className="size-1.5 rounded-full bg-warning" aria-label="Changed from default" />}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset all permissions?</AlertDialogTitle>
            <AlertDialogDescription>Every role goes back to the default matrix. This is recorded in the audit log.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { admin.resetPermissions(DEFAULT_MATRIX); toast.success("Permissions reset"); }}>Reset</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function AdminDepartmentsView() {
  const admin = useAdmin();
  const people = usePeople();
  const [editing, setEditing] = useState<Department | "new" | null>(null);
  return (
    <div>
      <AdminHeader description="Departments group people for reporting, the directory and HR scope." />
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setEditing("new")}><Plus /> New department</Button>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {admin.departments.map((d) => {
          const count = admin.users.filter((u) => u.departmentId === d.id).length;
          return (
            <li key={d.id} className="flex flex-col rounded-xl border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-semibold">{d.name}</h2>
                <Button variant="ghost" size="icon-sm" aria-label={`Edit ${d.name}`} onClick={() => setEditing(d)}><Pencil /></Button>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{d.description}</p>
              <div className="mt-auto flex items-center justify-between pt-4 text-sm">
                <span>Head: <Link href={`/people/${d.headId}`} className="font-medium hover:underline">{people.name(d.headId)}</Link></span>
                <Link href={`/people?department=${d.id}`} className="text-muted-foreground hover:text-foreground hover:underline">{count} {count === 1 ? "person" : "people"}</Link>
              </div>
            </li>
          );
        })}
      </ul>
      <DepartmentDialog key={editing === null ? "closed" : editing === "new" ? "new" : editing.id} value={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function DepartmentDialog({ value, onClose }: { value: Department | "new" | null; onClose: () => void }) {
  const admin = useAdmin();
  const existing = value && value !== "new" ? value : null;
  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [headId, setHeadId] = useState(existing?.headId ?? "");
  return (
    <Dialog open={value !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !headId) return;
            const input = { name: name.trim(), description: description.trim(), headId };
            if (existing) admin.updateDepartment(existing.id, input);
            else admin.addDepartment(input);
            toast.success(existing ? "Department updated" : "Department created");
            onClose();
          }}
        >
          <DialogHeader>
            <DialogTitle>{existing ? `Edit ${existing.name}` : "New department"}</DialogTitle>
            <DialogDescription>Departments appear in the directory filters and on profiles.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="dept-name">Name</Label>
            <Input id="dept-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dept-desc">Description</Label>
            <Textarea id="dept-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dept-head">Head of department</Label>
            <Select value={headId} onValueChange={setHeadId}>
              <SelectTrigger id="dept-head" className="h-9 w-full"><SelectValue placeholder="Choose a person" /></SelectTrigger>
              <SelectContent className="max-h-72">{admin.users.map((u) => <SelectItem key={u.id} value={u.id}>{fullName(u)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={!name.trim() || !headId}>{existing ? "Save" : "Create"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminAuditView() {
  const admin = useAdmin();
  const people = usePeople();
  const [query, setQuery] = useState("");
  const [action, setAction] = useState("all");
  const actions = Array.from(new Set(admin.audit.map((a) => a.action))).sort();
  const q = query.trim().toLowerCase();
  const rows = admin.audit
    .filter((a) => action === "all" || a.action === action)
    .filter((a) => !q || `${a.action} ${a.target} ${people.name(a.actorId)}`.toLowerCase().includes(q))
    .sort((a, b) => b.at.localeCompare(a.at));

  return (
    <div>
      <AdminHeader description="A record of role changes, permission changes, approvals, sharing and triage." />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="audit-search" className="sr-only">Search the audit log</label>
        <Input id="audit-search" placeholder="Search actor, action or target…" value={query} onChange={(e) => setQuery(e.target.value)} className="h-9 sm:max-w-sm" />
        <Select value={action} onValueChange={setAction}>
          <SelectTrigger className="h-9 w-52" aria-label="Filter by action"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All actions</SelectItem>
            {actions.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={ScrollText} title="No entries" description="Actions you take in the demo appear here." />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Target</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="whitespace-nowrap text-muted-foreground" title={formatDate(a.at, "d MMM yyyy, HH:mm")}>{relative(a.at)}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Link href={`/people/${a.actorId}`} className="flex items-center gap-2 hover:underline">
                      <PersonAvatar person={people.get(a.actorId)} size="xs" />
                      {people.name(a.actorId)}
                    </Link>
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium">{a.action}</TableCell>
                  <TableCell className="min-w-56">{a.target}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
