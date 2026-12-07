"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Inbox, X } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, StatCard } from "@/components/common/page";
import { PersonAvatar } from "@/components/common/person";
import { LEAVE_STATUS, StatusPill } from "@/components/common/status";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { LEAVE_TYPE_LABEL } from "@/data/hr";
import type { LeaveRequest } from "@/data/types";
import { formatShort, relative, todayKey } from "@/lib/dates";
import { fullName, useViewer } from "@/lib/services/core";
import { useHr } from "@/lib/services/hr";
import { usePeople } from "@/lib/services/people";
import { HrHeader } from "./hr-common";

export function LeaveView() {
  const hr = useHr();
  const viewer = useViewer();
  const balance = hr.balance(viewer.user.id);
  const [deciding, setDeciding] = useState<{ request: LeaveRequest; approve: boolean } | null>(null);
  const others = hr.leave.filter((l) => l.employeeId !== viewer.user.id);

  return (
    <div>
      <HrHeader description="Request time off, track balances and approve your team's requests." />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Allowance" value={`${balance.allowance} days`} hint={viewer.user.location === "brighton" ? "UK entity" : "Morocco entity"} />
        <StatCard label="Taken" value={`${balance.taken} days`} />
        <StatCard label="Booked" value={`${balance.booked} days`} hint={balance.pending ? `+ ${balance.pending} pending` : undefined} />
        <StatCard label="Remaining" value={`${balance.remaining} days`} />
      </div>

      <Tabs defaultValue={hr.toDecide.length ? "approvals" : "mine"}>
        <TabsList className="mb-4">
          <TabsTrigger value="mine">My requests</TabsTrigger>
          {hr.scope !== "self" && <TabsTrigger value="approvals">Approvals{hr.toDecide.length ? ` (${hr.toDecide.length})` : ""}</TabsTrigger>}
          {hr.scope !== "self" && <TabsTrigger value="all">{hr.scope === "all" ? "Everyone" : "My team"}</TabsTrigger>}
        </TabsList>
        <TabsContent value="mine">
          <LeaveTable rows={hr.myLeave} showPerson={false} onCancel={(r) => { hr.cancelLeave(r.id); toast.success("Request cancelled"); }} />
        </TabsContent>
        {hr.scope !== "self" && (
          <TabsContent value="approvals">
            {hr.toDecide.length === 0 ? (
              <EmptyState icon={Inbox} title="Nothing to approve" description="New requests from your reporting line will appear here." />
            ) : (
              <ul className="space-y-3">
                {hr.toDecide.map((r) => <ApprovalCard key={r.id} request={r} onDecide={(approve) => setDeciding({ request: r, approve })} />)}
              </ul>
            )}
          </TabsContent>
        )}
        {hr.scope !== "self" && (
          <TabsContent value="all">
            <LeaveTable rows={others} showPerson onDecide={(request, approve) => setDeciding({ request, approve })} />
          </TabsContent>
        )}
      </Tabs>

      <DecisionDialog state={deciding} onClose={() => setDeciding(null)} />
    </div>
  );
}

function ApprovalCard({ request: r, onDecide }: { request: LeaveRequest; onDecide: (approve: boolean) => void }) {
  const people = usePeople();
  const hr = useHr();
  const person = people.get(r.employeeId);
  const b = hr.balance(r.employeeId);
  const overlap = hr.leave.filter((l) => l.id !== r.id && l.status === "approved" && l.employeeId !== r.employeeId && l.start <= r.end && l.end >= r.start && person?.managerId && people.get(l.employeeId)?.managerId === person.managerId);
  return (
    <li className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center">
      <PersonAvatar person={person} size="md" />
      <div className="min-w-0 flex-1">
        <p className="font-medium"><Link href={`/people/${r.employeeId}`} className="hover:underline">{fullName(person)}</Link> <span className="font-normal text-muted-foreground">· {LEAVE_TYPE_LABEL[r.type]}</span></p>
        <p className="text-sm">{formatShort(r.start)}{r.end !== r.start && ` – ${formatShort(r.end)}`} · <strong>{r.days} day{r.days === 1 ? "" : "s"}</strong></p>
        {r.reason && <p className="mt-1 text-sm text-muted-foreground">“{r.reason}”</p>}
        <p className="mt-1 text-xs text-muted-foreground">
          Requested {relative(r.createdAt)} · {b.remaining} days remaining after approved leave
          {overlap.length > 0 && <span className="text-warning"> · Overlaps with {overlap.map((o) => people.get(o.employeeId)?.firstName).join(", ")}</span>}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => onDecide(false)}><X /> Decline</Button>
        <Button onClick={() => onDecide(true)}><Check /> Approve</Button>
      </div>
    </li>
  );
}

function LeaveTable({ rows, showPerson, onCancel, onDecide }: { rows: LeaveRequest[]; showPerson: boolean; onCancel?: (r: LeaveRequest) => void; onDecide?: (r: LeaveRequest, approve: boolean) => void }) {
  const people = usePeople();
  const hr = useHr();
  if (rows.length === 0) return <EmptyState icon={Inbox} title="No leave requests yet" />;
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            {showPerson && <TableHead>Person</TableHead>}
            <TableHead>Dates</TableHead>
            <TableHead className="hidden sm:table-cell">Type</TableHead>
            <TableHead className="hidden md:table-cell">Days</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden lg:table-cell">Decided by</TableHead>
            <TableHead className="text-right"><span className="sr-only">Actions</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.id}>
              {showPerson && (
                <TableCell>
                  <Link href={`/people/${r.employeeId}`} className="flex items-center gap-2 hover:underline">
                    <PersonAvatar person={people.get(r.employeeId)} size="xs" />
                    <span className="truncate">{people.name(r.employeeId)}</span>
                  </Link>
                </TableCell>
              )}
              <TableCell className="whitespace-nowrap">{formatShort(r.start)}{r.end !== r.start && ` – ${formatShort(r.end)}`}</TableCell>
              <TableCell className="hidden sm:table-cell">{LEAVE_TYPE_LABEL[r.type]}</TableCell>
              <TableCell className="hidden tabular-nums md:table-cell">{r.days}</TableCell>
              <TableCell>
                <StatusPill tone={LEAVE_STATUS[r.status].tone}>{LEAVE_STATUS[r.status].label}</StatusPill>
                {r.decisionNote && <p className="mt-1 max-w-56 truncate text-xs text-muted-foreground" title={r.decisionNote}>“{r.decisionNote}”</p>}
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">{r.decidedById ? people.name(r.decidedById) : "—"}</TableCell>
              <TableCell className="text-right whitespace-nowrap">
                {onCancel && r.status === "pending" && <Button variant="ghost" size="sm" onClick={() => onCancel(r)}>Cancel</Button>}
                {onCancel && r.status === "approved" && r.start > todayKey() && <Button variant="ghost" size="sm" onClick={() => onCancel(r)}>Cancel</Button>}
                {onDecide && hr.canDecide(r) && (
                  <span className="inline-flex gap-1">
                    <Button variant="ghost" size="icon-sm" aria-label={`Decline ${people.name(r.employeeId)}'s request`} onClick={() => onDecide(r, false)}><X /></Button>
                    <Button variant="outline" size="icon-sm" aria-label={`Approve ${people.name(r.employeeId)}'s request`} onClick={() => onDecide(r, true)}><Check /></Button>
                  </span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function DecisionDialog({ state, onClose }: { state: { request: LeaveRequest; approve: boolean } | null; onClose: () => void }) {
  const hr = useHr();
  const people = usePeople();
  const [note, setNote] = useState("");
  return (
    <Dialog open={state !== null} onOpenChange={(o) => { if (!o) { setNote(""); onClose(); } }}>
      <DialogContent>
        {state && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              hr.decide(state.request.id, state.approve, note.trim());
              toast.success(state.approve ? "Leave approved" : "Leave declined", { description: `${people.name(state.request.employeeId)} has been notified.` });
              setNote("");
              onClose();
            }}
          >
            <DialogHeader>
              <DialogTitle>{state.approve ? "Approve" : "Decline"} leave for {people.name(state.request.employeeId)}?</DialogTitle>
              <DialogDescription>
                {LEAVE_TYPE_LABEL[state.request.type]}, {formatShort(state.request.start)}{state.request.end !== state.request.start && ` – ${formatShort(state.request.end)}`} ({state.request.days} day{state.request.days === 1 ? "" : "s"}).
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="decision-note">{state.approve ? "Note (optional)" : "Reason (shown to the employee)"}</Label>
              <Textarea id="decision-note" value={note} onChange={(e) => setNote(e.target.value)} required={!state.approve} placeholder={state.approve ? "Enjoy the break!" : "e.g. Clashes with the release. Could you move it a week?"} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit" variant={state.approve ? "default" : "destructive"} disabled={!state.approve && !note.trim()}>{state.approve ? "Approve" : "Decline"}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
