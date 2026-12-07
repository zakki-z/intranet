"use client";

import { useState } from "react";
import { CalendarPlus, LogIn, LogOut } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, SubNav } from "@/components/common/page";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LEAVE_TYPE_LABEL } from "@/data/hr";
import type { LeaveType } from "@/data/types";
import { dayFromNow, formatTime, workingDaysBetween } from "@/lib/dates";
import { useViewer } from "@/lib/services/core";
import { useHr } from "@/lib/services/hr";

export function HrHeader({ description }: { description?: string }) {
  const hr = useHr();
  const scopeText = hr.scope === "all" ? `You can see records for everyone (${hr.inScope.length} people).` : hr.scope === "team" ? `You can see your own records and your reporting line (${hr.team.length} people).` : "You can see your own records.";
  return (
    <>
      <PageHeader title="HR & Administration" description={description ?? scopeText} actions={<RequestLeaveButton />} />
      <SubNav
        items={[
          { href: "/hr", label: "Overview", exact: true },
          { href: "/hr/leave", label: `Leave${hr.toDecide.length ? ` (${hr.toDecide.length})` : ""}` },
          { href: "/hr/attendance", label: "Attendance" },
          { href: "/hr/onboarding", label: "Onboarding" },
          { href: "/hr/documents", label: "Documents" },
        ]}
      />
    </>
  );
}

export function RequestLeaveButton({ variant = "default" }: { variant?: "default" | "outline" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)}><CalendarPlus /> Request leave</Button>
      <RequestLeaveDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

export function RequestLeaveDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const hr = useHr();
  const viewer = useViewer();
  const [type, setType] = useState<LeaveType>("annual");
  const [start, setStart] = useState(dayFromNow(7));
  const [end, setEnd] = useState(dayFromNow(8));
  const [reason, setReason] = useState("");
  const balance = hr.balance(viewer.user.id);
  const valid = start && end && end >= start;
  const days = valid ? workingDaysBetween(start, end) : 0;
  const over = type === "annual" && days > balance.remaining - balance.pending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid || days === 0) return;
            hr.requestLeave({ type, start, end, reason: reason.trim() });
            toast.success("Leave requested", { description: viewer.user.managerId ? "Your manager has been notified." : "Recorded." });
            setReason("");
            onOpenChange(false);
          }}
        >
          <DialogHeader>
            <DialogTitle>Request leave</DialogTitle>
            <DialogDescription>{balance.remaining} days of annual leave remaining{balance.pending ? `, ${balance.pending} pending` : ""}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="leave-type">Type</Label>
            <Select value={type} onValueChange={(v) => setType(v as LeaveType)}>
              <SelectTrigger id="leave-type" className="h-9 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{(Object.keys(LEAVE_TYPE_LABEL) as LeaveType[]).map((t) => <SelectItem key={t} value={t}>{LEAVE_TYPE_LABEL[t]}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="leave-start">First day</Label>
              <Input id="leave-start" type="date" value={start} onChange={(e) => { setStart(e.target.value); if (e.target.value > end) setEnd(e.target.value); }} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="leave-end">Last day</Label>
              <Input id="leave-end" type="date" value={end} min={start} onChange={(e) => setEnd(e.target.value)} required aria-invalid={!valid} />
            </div>
          </div>
          <p className="text-sm" aria-live="polite">
            {!valid ? <span className="text-danger">The last day must be on or after the first day.</span> : days === 0 ? <span className="text-danger">Those dates fall on a weekend.</span> : <>That is <strong>{days} working day{days === 1 ? "" : "s"}</strong>.{over && <span className="text-warning"> This is more than your remaining balance.</span>}</>}
          </p>
          <div className="space-y-2">
            <Label htmlFor="leave-reason">Note for your manager (optional)</Label>
            <Textarea id="leave-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Anything that helps plan cover" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={!valid || days === 0}>Submit request</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ClockCard() {
  const hr = useHr();
  const rec = hr.todayRecord;
  const clockedIn = Boolean(rec?.clockIn && !rec.clockOut);
  return (
    <div className="rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">Today</p>
      <p className="mt-1 text-lg font-semibold">
        {!rec?.clockIn ? "Not clocked in" : clockedIn ? `Clocked in at ${formatTime(rec.clockIn)}` : `Worked ${formatTime(rec.clockIn)}–${formatTime(rec.clockOut!)}`}
      </p>
      <p className="text-sm text-muted-foreground">{rec?.clockIn ? (rec.status === "office" ? "In the studio" : "Working remotely") : "Clock in when you start work."}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {!rec?.clockIn && (
          <>
            <Button onClick={() => { hr.clockIn("office"); toast.success("Clocked in at the studio"); }}><LogIn /> Clock in (studio)</Button>
            <Button variant="outline" onClick={() => { hr.clockIn("remote"); toast.success("Clocked in remotely"); }}>Remote</Button>
          </>
        )}
        {clockedIn && <Button variant="outline" onClick={() => { hr.clockOut(); toast.success("Clocked out. Have a good evening."); }}><LogOut /> Clock out</Button>}
        {rec?.clockOut && <Button variant="ghost" onClick={() => { hr.clockIn(rec.status === "remote" ? "remote" : "office"); toast.success("Clocked in again"); }}>Clock in again</Button>}
      </div>
    </div>
  );
}
