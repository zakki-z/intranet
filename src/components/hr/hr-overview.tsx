"use client";

import Link from "next/link";
import { ArrowRight, ClipboardCheck, FileText } from "lucide-react";
import { EmptyState, Section, StatCard } from "@/components/common/page";
import { PersonChip } from "@/components/common/person";
import { LEAVE_STATUS, StatusPill } from "@/components/common/status";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LEAVE_TYPE_LABEL } from "@/data/hr";
import { formatShort, friendlyDay, todayKey } from "@/lib/dates";
import { useViewer } from "@/lib/services/core";
import { useHr } from "@/lib/services/hr";
import { usePeople } from "@/lib/services/people";
import { ClockCard, HrHeader } from "./hr-common";

export function HrOverview() {
  const hr = useHr();
  const people = usePeople();
  const viewer = useViewer();
  const balance = hr.balance(viewer.user.id);
  const upcoming = hr.myLeave.filter((l) => l.end >= todayKey() && (l.status === "approved" || l.status === "pending"));
  const onboarding = hr.myOnboarding;
  const today = hr.attendanceOn(todayKey());
  const off = hr.whoIsOff(todayKey());
  const myDocs = hr.documents.filter((d) => d.employeeId === viewer.user.id).slice(0, 4);

  return (
    <div>
      <HrHeader />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Annual leave left" value={`${balance.remaining} days`} hint={`of ${balance.allowance} · ${balance.booked} booked`} />
        <StatCard label="Pending requests" value={balance.pending ? `${balance.pending} days` : "None"} />
        <StatCard label="Sick days this year" value={balance.sick} />
        {hr.scope !== "self" ? <StatCard label="Waiting for your approval" value={hr.toDecide.length} hint={hr.scope === "all" ? "Across the company" : "From your reporting line"} /> : <StatCard label="Taken so far" value={`${balance.taken} days`} />}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {hr.toDecide.length > 0 && (
            <Section title="Needs your decision" action={<Button size="sm" asChild><Link href="/hr/leave">Review all</Link></Button>}>
              <ul className="divide-y">
                {hr.toDecide.slice(0, 4).map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                    <PersonChip person={people.get(r.employeeId)} subtitle={`${LEAVE_TYPE_LABEL[r.type]} · ${formatShort(r.start)}–${formatShort(r.end)} · ${r.days}d`} />
                    <StatusPill tone="warning">Pending</StatusPill>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {onboarding && (
            <Section title="Your onboarding" description={`Buddy: ${people.name(onboarding.buddyId)}`} action={<Link href="/hr/onboarding" className="text-sm text-muted-foreground hover:text-foreground">Open</Link>}>
              {(() => {
                const done = onboarding.items.filter((i) => i.done).length;
                return (
                  <>
                    <div className="mb-1.5 flex justify-between text-sm"><span>{done} of {onboarding.items.length} steps done</span><span className="tabular-nums">{Math.round((done / onboarding.items.length) * 100)}%</span></div>
                    <Progress value={(done / onboarding.items.length) * 100} aria-label="Onboarding progress" />
                    <ul className="mt-4 space-y-1.5 text-sm">
                      {onboarding.items.filter((i) => !i.done).slice(0, 4).map((i) => <li key={i.id} className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-foreground" aria-hidden />{i.title}</li>)}
                    </ul>
                  </>
                );
              })()}
            </Section>
          )}

          <Section title="My upcoming leave" action={<Link href="/hr/leave" className="text-sm text-muted-foreground hover:text-foreground">All leave</Link>}>
            {upcoming.length === 0 ? (
              <EmptyState icon={ClipboardCheck} title="No upcoming leave" description="Book some time off from the button above." className="py-8" />
            ) : (
              <ul className="divide-y">
                {upcoming.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span>
                      <span className="font-medium">{formatShort(l.start)}{l.end !== l.start && `–${formatShort(l.end)}`}</span>
                      <span className="text-muted-foreground"> · {LEAVE_TYPE_LABEL[l.type]} · {l.days} day{l.days === 1 ? "" : "s"}</span>
                    </span>
                    <StatusPill tone={LEAVE_STATUS[l.status].tone}>{LEAVE_STATUS[l.status].label}</StatusPill>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {hr.scope !== "self" && (
            <Section title={hr.scope === "all" ? "Company today" : "Your team today"} action={<Link href="/hr/attendance" className="text-sm text-muted-foreground hover:text-foreground">Attendance</Link>}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Mini label="In the studio" value={today.filter((a) => a.status === "office").length} dot="bg-foreground" />
                <Mini label="Remote" value={today.filter((a) => a.status === "remote").length} dot="bg-info" />
                <Mini label="On leave" value={off.length} dot="bg-warning" />
                <Mini label="Not clocked in" value={hr.inScope.length - today.filter((a) => a.clockIn).length - off.length} dot="bg-muted-foreground" />
              </div>
              {off.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {off.map((l) => <li key={l.id}><PersonChip person={people.get(l.employeeId)} subtitle={`${LEAVE_TYPE_LABEL[l.type]} until ${friendlyDay(l.end)}`} /></li>)}
                </ul>
              )}
            </Section>
          )}
        </div>

        <div className="space-y-6">
          <ClockCard />
          <Section title="My documents" action={<Link href="/hr/documents" className="text-sm text-muted-foreground hover:text-foreground">All</Link>}>
            <ul className="space-y-2.5">
              {myDocs.map((d) => (
                <li key={d.id} className="flex items-center gap-3 text-sm">
                  <FileText className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate">{d.title}</span>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Policies">
            <ul className="space-y-2 text-sm">
              {[["leave-policy", "Annual leave policy"], ["booking-leave", "Booking leave"], ["remote-working", "Remote and hybrid working"], ["code-of-conduct", "Code of conduct"]].map(([slug, label]) => (
                <li key={slug}><Link href={`/knowledge/${slug}`} className="flex items-center justify-between hover:underline">{label}<ArrowRight className="size-3.5 text-muted-foreground" /></Link></li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Mini({ label, value, dot }: { label: string; value: number; dot: string }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className={`size-2 rounded-full ${dot}`} aria-hidden />{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{Math.max(0, value)}</p>
    </div>
  );
}
