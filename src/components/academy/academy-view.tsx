"use client";

import Link from "next/link";
import { ArrowRight, BookMarked, Clock, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, PageHeader, StatCard, SubNav } from "@/components/common/page";
import { StatusPill, Tag } from "@/components/common/status";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { Level } from "@/data/types";
import { relative } from "@/lib/dates";
import { useAcademy } from "@/lib/services/academy";
import { usePeople } from "@/lib/services/people";

export const LEVEL_LABEL: Record<Level, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

export function AcademyNav() {
  const academy = useAcademy();
  return (
    <SubNav
      items={[
        { href: "/academy", label: "Programmes", exact: true },
        { href: "/academy/library", label: "Resource library" },
        { href: "/academy/generate", label: "Generate assignment", hidden: !academy.canGenerate },
        { href: "/academy/team", label: "Team progress", hidden: !academy.canSeeTeam },
      ]}
    />
  );
}

export function AcademyView() {
  const academy = useAcademy();
  const people = usePeople();
  const mine = academy.programmes
    .map((p) => ({ p, e: academy.enrolment(p.id) }))
    .filter((x) => x.e)
    .map((x) => ({ ...x, progress: academy.progress(x.p, x.e) }));
  const active = mine.filter((m) => m.progress < 100);
  const completed = mine.filter((m) => m.progress === 100);
  const lessonsDone = academy.myEnrolments.reduce((n, e) => n + e.completedLessonIds.length, 0);
  const quizzesPassed = academy.myEnrolments.filter((e) => e.quizAttempts.some((a) => a.passed)).length;
  const requiredOutstanding = academy.programmes.filter((p) => p.required && (academy.progress(p, academy.enrolment(p.id)) < 100));

  return (
    <div>
      <PageHeader
        title="Academy"
        description="Training programmes, a resource library and practice assignments for both studios."
        actions={academy.canGenerate && <Button asChild><Link href="/academy/generate"><Sparkles /> Generate assignment</Link></Button>}
      />
      <AcademyNav />

      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="In progress" value={active.length} />
        <StatCard label="Completed" value={completed.length} />
        <StatCard label="Lessons finished" value={lessonsDone} />
        <StatCard label="Assessments passed" value={quizzesPassed} hint={requiredOutstanding.length ? `${requiredOutstanding.length} required programme${requiredOutstanding.length === 1 ? "" : "s"} outstanding` : "All required training done"} />
      </div>

      <h2 className="mb-3 text-lg font-semibold tracking-tight">My learning</h2>
      {mine.length === 0 ? (
        <EmptyState icon={BookMarked} title="You have not enrolled yet" description="Pick a programme below to get started." className="mb-10" />
      ) : (
        <ul className="mb-10 grid gap-3 md:grid-cols-2">
          {[...active, ...completed].map(({ p, e, progress }) => {
            const next = p.lessons.find((l) => !e!.completedLessonIds.includes(l.id));
            return (
              <li key={p.id} className="flex flex-col rounded-xl border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/academy/${p.id}`} className="font-semibold hover:underline">{p.title}</Link>
                    <p className="text-sm text-muted-foreground">Enrolled {relative(e!.enrolledAt)}</p>
                  </div>
                  {progress === 100 ? <StatusPill tone="success">Completed</StatusPill> : <span className="text-sm tabular-nums text-muted-foreground">{progress}%</span>}
                </div>
                <Progress value={progress} className="mt-4" aria-label={`${p.title} progress`} />
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="truncate text-sm text-muted-foreground">{next ? `Next: ${next.title}` : progress < 100 ? "Assignments and assessment left" : "All done"}</p>
                  <Button size="sm" variant={progress === 100 ? "outline" : "default"} asChild>
                    <Link href={`/academy/${p.id}`}>{progress === 100 ? "Review" : "Continue"} <ArrowRight /></Link>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <h2 className="mb-3 text-lg font-semibold tracking-tight">All programmes</h2>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {academy.programmes.map((p) => {
          const e = academy.enrolment(p.id);
          return (
            <li key={p.id} className="flex flex-col rounded-xl border bg-card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill dot={false}>{LEVEL_LABEL[p.level]}</StatusPill>
                {p.required && <StatusPill tone="warning" dot={false}>Required</StatusPill>}
              </div>
              <Link href={`/academy/${p.id}`} className="mt-3 text-lg font-semibold tracking-tight hover:underline">{p.title}</Link>
              <p className="mt-1 text-sm text-muted-foreground">{p.summary}</p>
              <div className="mt-3 flex flex-wrap gap-1">{p.topics.map((t) => <Tag key={t}>{t}</Tag>)}</div>
              <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><Clock className="size-4" /> {p.weeks} week{p.weeks === 1 ? "" : "s"} · {p.lessons.length} lessons</span>
                {e ? (
                  <Button size="sm" variant="outline" asChild><Link href={`/academy/${p.id}`}>Open</Link></Button>
                ) : (
                  <Button size="sm" onClick={() => { academy.enrol(p.id); toast.success(`Enrolled in ${p.title}`); }}>Enrol</Button>
                )}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Owner: <Link href={`/people/${p.ownerId}`} className="hover:underline">{people.name(p.ownerId)}</Link></p>
            </li>
          );
        })}
      </ul>

      {academy.generated.length > 0 && (
        <>
          <h2 className="mt-10 mb-3 text-lg font-semibold tracking-tight">Your generated assignments</h2>
          <ul className="divide-y rounded-xl border bg-card">
            {academy.generated.map((g) => (
              <li key={g.id} className="flex items-center gap-3 px-5 py-3">
                <Sparkles className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{g.title}</p>
                  <p className="text-xs text-muted-foreground">{g.topic} · {LEVEL_LABEL[g.level]} · {relative(g.createdAt)}</p>
                </div>
                <Button size="sm" variant="ghost" asChild><Link href={`/academy/generate?open=${g.id}`}>View</Link></Button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
