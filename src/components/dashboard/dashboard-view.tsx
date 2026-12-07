"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, CalendarDays, CheckSquare, GraduationCap, LifeBuoy, Megaphone, Palmtree, Pin } from "lucide-react";
import { EmptyState, PageHeader, Section, StatCard } from "@/components/common/page";
import { PersonChip } from "@/components/common/person";
import { StatusPill } from "@/components/common/status";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { QUICK_LINKS } from "@/data/company";
import { LEAVE_TYPE_LABEL } from "@/data/hr";
import type { CalendarEvent } from "@/data/types";
import { formatDate, formatShort, friendlyDay, now, relative, todayKey } from "@/lib/dates";
import { useAcademy } from "@/lib/services/academy";
import { getContent } from "@/lib/services/content";
import { fullName, useViewer } from "@/lib/services/core";
import { useHr } from "@/lib/services/hr";
import { usePeople } from "@/lib/services/people";
import { useTasks } from "@/lib/services/projects";
import { useSupport } from "@/lib/services/support";
import { MyTasks } from "./my-tasks";

const EVENT_DOT: Record<CalendarEvent["kind"], string> = { company: "bg-foreground", learning: "bg-info", social: "bg-success", holiday: "bg-warning" };

function greeting() {
  const h = now().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function DashboardView() {
  const viewer = useViewer();
  const { user } = viewer;
  const people = usePeople();
  const tasks = useTasks();
  const academy = useAcademy();
  const hr = useHr();
  const support = useSupport();
  const { news, announcements, events } = getContent();

  const openTasks = tasks.mine.filter((t) => !t.done);
  const myAnnouncements = announcements
    .filter((a) => a.audience === "all" || a.audience === user.location)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date));
  const myTraining = academy.myEnrolments
    .map((e) => ({ e, p: academy.get(e.programmeId)! }))
    .filter((x) => x.p)
    .map((x) => ({ ...x, progress: academy.progress(x.p, x.e) }))
    .sort((a, b) => Number(a.progress === 100) - Number(b.progress === 100) || b.progress - a.progress);
  const inProgress = myTraining.filter((t) => t.progress < 100);
  const avg = inProgress.length ? Math.round(inProgress.reduce((n, t) => n + t.progress, 0) / inProgress.length) : 100;
  const balance = hr.balance(user.id);
  const myOpenTickets = support.mine.filter((t) => t.status !== "resolved" && t.status !== "closed");

  return (
    <div>
      <PageHeader
        eyebrow={formatDate(now().toISOString(), "EEEE d MMMM")}
        title={`${greeting()}, ${user.firstName}`}
        description={`${user.title} · ${people.department(user.departmentId)?.name} · ${people.locationLabel(user.location)}`}
        actions={
          <>
            {viewer.can("hr.view") && (
              <Button variant="outline" asChild>
                <Link href="/hr/attendance">{hr.todayRecord?.clockIn && !hr.todayRecord.clockOut ? "Clocked in · Clock out" : "Clock in"}</Link>
              </Button>
            )}
            {viewer.can("assistant.use") && (
              <Button asChild>
                <Link href="/assistant">Ask the assistant</Link>
              </Button>
            )}
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Link href="#tasks" className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <StatCard label="Open tasks" value={openTasks.length} hint={`${openTasks.filter((t) => t.due <= todayKey()).length} due today or overdue`} icon={CheckSquare} />
        </Link>
        <Link href="/academy" className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <StatCard label="Training in progress" value={`${inProgress.length}`} hint={inProgress.length ? `${avg}% average progress` : "All caught up"} icon={GraduationCap} />
        </Link>
        <Link href="/hr/leave" className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <StatCard label="Leave remaining" value={`${balance.remaining} days`} hint={balance.pending ? `${balance.pending} days pending approval` : `of ${balance.allowance} this year`} icon={Palmtree} />
        </Link>
        <Link href="/support" className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <StatCard label="Open tickets" value={myOpenTickets.length} hint={support.canTriage ? `${support.unassigned.length} unassigned in the queue` : "Raised by you"} icon={LifeBuoy} />
        </Link>
      </div>

      {(hr.toDecide.length > 0 || (support.canTriage && support.unassigned.length > 0)) && (
        <div className="mb-6 space-y-2">
          {hr.toDecide.length > 0 && (
            <ActionBanner
              title={`${hr.toDecide.length} leave request${hr.toDecide.length === 1 ? "" : "s"} waiting for you`}
              body={hr.toDecide.slice(0, 3).map((r) => `${people.name(r.employeeId)} (${formatShort(r.start)})`).join(", ")}
              href="/hr/leave"
              cta="Review"
            />
          )}
          {support.canTriage && support.unassigned.length > 0 && (
            <ActionBanner
              title={`${support.unassigned.length} ticket${support.unassigned.length === 1 ? "" : "s"} need triage`}
              body={support.unassigned.slice(0, 3).map((t) => `#${t.number} ${t.title}`).join(" · ")}
              href="/support?view=triage"
              cta="Triage"
            />
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section title="My tasks" description="Add, complete and plan your work." className="scroll-mt-20" action={<span id="tasks" />}>
            <MyTasks />
          </Section>

          <Section title="Announcements" description={`For everyone and the ${user.location === "brighton" ? "Brighton" : "Oujda"} studio`}>
            {myAnnouncements.length === 0 ? (
              <EmptyState icon={Megaphone} title="No announcements" />
            ) : (
              <ul className="space-y-5">
                {myAnnouncements.map((a) => (
                  <li key={a.id} className="flex gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {a.pinned && <Pin className="size-3.5" aria-label="Pinned" />}
                        <h3 className="font-medium">{a.title}</h3>
                        {a.audience !== "all" && <StatusPill dot={false}>{a.audience === "brighton" ? "Brighton" : "Oujda"}</StatusPill>}
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{a.body}</p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        <Link href={`/people/${a.authorId}`} className="hover:text-foreground hover:underline">{people.name(a.authorId)}</Link> · {relative(a.date)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Company updates" description="News from across Penrose.">
            <ul className="divide-y">
              {news.map((n) => (
                <li key={n.id}>
                  <Link href={n.href} className="group -mx-2 flex gap-4 rounded-md px-2 py-3 outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring">
                    <div className="w-20 shrink-0 pt-0.5 text-xs text-muted-foreground">{formatShort(n.date)}</div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[0.7rem] font-medium uppercase tracking-[0.16em] text-muted-foreground">{n.category}</div>
                      <p className="mt-0.5 font-medium group-hover:underline">{n.title}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">{n.summary}</p>
                    </div>
                    <ArrowUpRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Upcoming events" action={<CalendarDays className="size-4 text-muted-foreground" />}>
            <ul className="space-y-4">
              {events.slice(0, 6).map((ev) => (
                <li key={ev.id} className="flex gap-3">
                  <div className="flex w-11 shrink-0 flex-col items-center rounded-md border bg-background py-1 text-center">
                    <span className="text-[0.6rem] font-medium uppercase text-muted-foreground">{formatDate(ev.date, "MMM")}</span>
                    <span className="text-lg font-semibold leading-none">{formatDate(ev.date, "d")}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{ev.title}</p>
                    <p className="text-xs text-muted-foreground">{friendlyDay(ev.date)} · {ev.time}</p>
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className={`size-1.5 shrink-0 rounded-full ${EVENT_DOT[ev.kind]}`} aria-hidden />
                      <span className="capitalize">{ev.kind}</span> · <span className="truncate">{ev.location}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Training progress" action={<Link href="/academy" className="text-sm text-muted-foreground hover:text-foreground">Academy</Link>}>
            {myTraining.length === 0 ? (
              <EmptyState icon={GraduationCap} title="No programmes yet" description="Browse the Academy to enrol." action={<Button size="sm" asChild><Link href="/academy">Browse</Link></Button>} className="py-8" />
            ) : (
              <ul className="space-y-4">
                {myTraining.slice(0, 4).map(({ p, progress }) => (
                  <li key={p.id}>
                    <Link href={`/academy/${p.id}`} className="group block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                        <span className="truncate font-medium group-hover:underline">{p.title}</span>
                        <span className="shrink-0 tabular-nums text-muted-foreground">{progress}%</span>
                      </div>
                      <Progress value={progress} aria-label={`${p.title} progress`} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Quick links">
            <ul className="grid grid-cols-2 gap-2">
              {QUICK_LINKS.filter((l) => viewer.can(l.permission)).map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="group flex h-full flex-col rounded-lg border p-3 outline-none transition-colors hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="flex items-center justify-between text-sm font-medium">
                      {l.label}
                      <ArrowRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                    </span>
                    <span className="mt-0.5 text-xs text-muted-foreground">{l.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>

          {hr.whoIsOff(todayKey()).length > 0 && (
            <Section title="Out today">
              <ul className="space-y-3">
                {hr.whoIsOff(todayKey()).map((l) => (
                  <li key={l.id}>
                    <PersonChip person={people.get(l.employeeId)} subtitle={`${LEAVE_TYPE_LABEL[l.type]} until ${friendlyDay(l.end)}`} />
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
      <p className="sr-only">Signed in as {fullName(user)}</p>
    </div>
  );
}

function ActionBanner({ title, body, href, cta }: { title: string; body: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-foreground/15 bg-card p-4 sm:flex-row sm:items-center">
      <span className="hidden size-2 shrink-0 rounded-full bg-warning sm:block" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="truncate text-sm text-muted-foreground">{body}</p>
      </div>
      <Button size="sm" asChild>
        <Link href={href}>{cta}</Link>
      </Button>
    </div>
  );
}
