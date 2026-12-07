"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BookOpen, CheckCircle2, ChevronDown, Circle, FlaskConical, Lock, PlayCircle, RotateCcw, Send, Trophy, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Markdown } from "@/components/common/markdown";
import { NotFoundState } from "@/components/common/not-found";
import { PersonChip } from "@/components/common/person";
import { StatusPill, Tag } from "@/components/common/status";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { Enrolment, Programme } from "@/data/types";
import { formatDate, relative } from "@/lib/dates";
import { useAcademy } from "@/lib/services/academy";
import { usePeople } from "@/lib/services/people";
import { cn } from "@/lib/utils";
import { LEVEL_LABEL } from "./academy-view";

const LESSON_ICON = { reading: BookOpen, video: PlayCircle, lab: FlaskConical };

export function ProgrammeView() {
  const { id } = useParams<{ id: string }>();
  const academy = useAcademy();
  const people = usePeople();
  const programme = academy.get(id);

  if (!programme) return <NotFoundState title="Programme not found" backHref="/academy" backLabel="Back to the Academy" />;
  if (!academy.isAvailable(programme)) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <Lock className="mx-auto size-8" />
        <h1 className="mt-4 text-xl font-semibold">Not available for your role</h1>
        <p className="mt-2 text-sm text-muted-foreground">{programme.title} is offered to {programme.audience.join(", ")} roles.</p>
        <Button className="mt-6" asChild><Link href="/academy">Back to the Academy</Link></Button>
      </div>
    );
  }

  const enrolment = academy.enrolment(programme.id);
  const progress = academy.progress(programme, enrolment);

  return (
    <div>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink asChild><Link href="/academy">Academy</Link></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{programme.title}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mb-6 rounded-xl border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <StatusPill dot={false}>{LEVEL_LABEL[programme.level]}</StatusPill>
              {programme.required && <StatusPill tone="warning" dot={false}>Required</StatusPill>}
              {progress === 100 && <StatusPill tone="success">Completed</StatusPill>}
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">{programme.title}</h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">{programme.summary}</p>
            <div className="mt-3 flex flex-wrap gap-1">{programme.topics.map((t) => <Tag key={t}>{t}</Tag>)}</div>
          </div>
          <div className="w-full shrink-0 md:w-64">
            {enrolment ? (
              <>
                <div className="mb-1.5 flex justify-between text-sm"><span>Your progress</span><span className="tabular-nums">{progress}%</span></div>
                <Progress value={progress} aria-label="Programme progress" />
                <p className="mt-2 text-xs text-muted-foreground">Enrolled {relative(enrolment.enrolledAt)}</p>
              </>
            ) : (
              <Button className="w-full" size="lg" onClick={() => { academy.enrol(programme.id); toast.success(`Enrolled in ${programme.title}`); }}>Enrol in this programme</Button>
            )}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-t pt-5 text-sm text-muted-foreground">
          <PersonChip person={people.get(programme.ownerId)} subtitle="Programme owner" />
          <span>{programme.weeks} week{programme.weeks === 1 ? "" : "s"}</span>
          <span>{programme.lessons.length} lessons · {programme.lessons.reduce((n, l) => n + l.minutes, 0)} min</span>
          <span>{programme.assignments.length} assignment{programme.assignments.length === 1 ? "" : "s"}</span>
          <span>Assessment pass mark {programme.quiz.passMark}%</span>
        </div>
      </div>

      <Tabs defaultValue="lessons">
        <TabsList className="mb-4">
          <TabsTrigger value="lessons">Lessons</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="assessment">Assessment</TabsTrigger>
        </TabsList>
        <TabsContent value="lessons"><Lessons programme={programme} enrolment={enrolment} /></TabsContent>
        <TabsContent value="assignments"><Assignments programme={programme} enrolment={enrolment} /></TabsContent>
        <TabsContent value="assessment"><Quiz programme={programme} enrolment={enrolment} /></TabsContent>
      </Tabs>
    </div>
  );
}

function EnrolFirst({ programme }: { programme: Programme }) {
  const academy = useAcademy();
  return (
    <div className="rounded-xl border border-dashed p-8 text-center">
      <p className="font-medium">Enrol to track your progress</p>
      <p className="mt-1 text-sm text-muted-foreground">Lessons are open to preview. Enrol to mark them complete, submit assignments and take the assessment.</p>
      <Button className="mt-4" onClick={() => { academy.enrol(programme.id); toast.success(`Enrolled in ${programme.title}`); }}>Enrol</Button>
    </div>
  );
}

function Lessons({ programme, enrolment }: { programme: Programme; enrolment: Enrolment | undefined }) {
  const academy = useAcademy();
  const firstOpen = programme.lessons.find((l) => !enrolment?.completedLessonIds.includes(l.id))?.id ?? programme.lessons[0]?.id;
  const [open, setOpen] = useState<string | null>(firstOpen ?? null);

  return (
    <div className="space-y-4">
      {!enrolment && <EnrolFirst programme={programme} />}
      <ol className="divide-y rounded-xl border bg-card">
        {programme.lessons.map((l, i) => {
          const done = enrolment?.completedLessonIds.includes(l.id) ?? false;
          const Icon = LESSON_ICON[l.kind];
          const expanded = open === l.id;
          return (
            <li key={l.id}>
              <button
                type="button"
                onClick={() => setOpen(expanded ? null : l.id)}
                aria-expanded={expanded}
                className="flex w-full items-center gap-4 px-5 py-4 text-left outline-none hover:bg-muted/50 focus-visible:bg-muted/50"
              >
                {done ? <CheckCircle2 className="size-5 shrink-0 fill-foreground text-card" aria-label="Completed" /> : <Circle className="size-5 shrink-0 text-muted-foreground" aria-label="Not completed" />}
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{i + 1}. {l.title}</span>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Icon className="size-3.5" /> <span className="capitalize">{l.kind}</span> · {l.minutes} min</span>
                </span>
                <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", expanded && "rotate-180")} />
              </button>
              {expanded && (
                <div className="border-t bg-background/50 px-5 py-5 sm:px-14">
                  {l.kind === "video" && (
                    <div className="mb-5 flex aspect-video max-w-xl items-center justify-center rounded-lg border bg-penrose-ink text-penrose-paper">
                      <div className="text-center">
                        <PlayCircle className="mx-auto size-10 opacity-80" />
                        <p className="mt-2 text-xs opacity-70">Video player (simulated) · {l.minutes} min</p>
                      </div>
                    </div>
                  )}
                  <Markdown>{l.body}</Markdown>
                  {enrolment && (
                    <Button
                      className="mt-6"
                      variant={done ? "outline" : "default"}
                      onClick={() => {
                        academy.toggleLesson(programme.id, l.id);
                        if (!done) {
                          toast.success("Lesson completed");
                          const next = programme.lessons[i + 1];
                          if (next) setOpen(next.id);
                        }
                      }}
                    >
                      {done ? <><RotateCcw /> Mark as not done</> : <><CheckCircle2 /> Mark as complete</>}
                    </Button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Assignments({ programme, enrolment }: { programme: Programme; enrolment: Enrolment | undefined }) {
  const academy = useAcademy();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  if (!enrolment) return <EnrolFirst programme={programme} />;
  return (
    <ul className="space-y-4">
      {programme.assignments.map((a) => {
        const submitted = enrolment.submittedAssignmentIds.includes(a.id);
        const due = new Date(Date.parse(enrolment.enrolledAt) + a.dueInDays * 86_400_000).toISOString();
        return (
          <li key={a.id} className="rounded-xl border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">{a.title}</h3>
                <p className="text-xs text-muted-foreground">Due {formatDate(due)}</p>
              </div>
              {submitted ? <StatusPill tone="success">Submitted</StatusPill> : <StatusPill tone="warning">To do</StatusPill>}
            </div>
            <p className="mt-3 text-sm">{a.brief}</p>
            {!submitted && (
              <div className="mt-4 space-y-2">
                <Label htmlFor={`sub-${a.id}`}>Your submission</Label>
                <Textarea
                  id={`sub-${a.id}`}
                  placeholder="Paste a link to your pull request or write a short summary…"
                  value={drafts[a.id] ?? ""}
                  onChange={(e) => setDrafts((d) => ({ ...d, [a.id]: e.target.value }))}
                />
                <Button
                  disabled={!(drafts[a.id] ?? "").trim()}
                  onClick={() => {
                    academy.submitAssignment(programme.id, a.id);
                    toast.success("Assignment submitted", { description: `${programme.title}: ${a.title}` });
                  }}
                >
                  <Send /> Submit
                </Button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Quiz({ programme, enrolment }: { programme: Programme; enrolment: Enrolment | undefined }) {
  const academy = useAcademy();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ score: number; passed: boolean; correct: number; total: number } | null>(null);
  if (!enrolment) return <EnrolFirst programme={programme} />;
  const { questions, passMark } = programme.quiz;
  const best = enrolment.quizAttempts.reduce((m, a) => Math.max(m, a.score), 0);
  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
      <div className="space-y-4">
        {result && (
          <div className={cn("flex items-center gap-4 rounded-xl border p-5", result.passed ? "border-success/40 bg-success/5" : "border-danger/40 bg-danger/5")} role="status">
            {result.passed ? <Trophy className="size-8 text-success" /> : <XCircle className="size-8 text-danger" />}
            <div className="flex-1">
              <p className="text-lg font-semibold">{result.score}% · {result.passed ? "Passed" : "Not passed yet"}</p>
              <p className="text-sm text-muted-foreground">{result.correct} of {result.total} correct. Pass mark is {passMark}%.</p>
            </div>
            <Button variant="outline" onClick={() => { setAnswers({}); setResult(null); }}><RotateCcw /> Retake</Button>
          </div>
        )}
        <ol className="space-y-4">
          {questions.map((q, i) => {
            const chosen = answers[q.id];
            return (
              <li key={q.id} className="rounded-xl border bg-card p-5">
                <fieldset disabled={result !== null}>
                  <legend className="font-medium">{i + 1}. {q.prompt}</legend>
                  <RadioGroup
                    className="mt-3"
                    value={chosen === undefined ? "" : String(chosen)}
                    onValueChange={(v) => setAnswers((a) => ({ ...a, [q.id]: Number(v) }))}
                  >
                    {q.options.map((opt, oi) => {
                      const isAnswer = result && oi === q.answer;
                      const isWrong = result && oi === chosen && chosen !== q.answer;
                      return (
                        <div key={oi} className={cn("flex items-center gap-3 rounded-lg border px-3 py-2.5", isAnswer && "border-success/50 bg-success/5", isWrong && "border-danger/50 bg-danger/5")}>
                          <RadioGroupItem id={`${q.id}-${oi}`} value={String(oi)} />
                          <Label htmlFor={`${q.id}-${oi}`} className="flex-1 font-normal">{opt}</Label>
                          {isAnswer && <CheckCircle2 className="size-4 text-success" aria-label="Correct answer" />}
                          {isWrong && <XCircle className="size-4 text-danger" aria-label="Your answer" />}
                        </div>
                      );
                    })}
                  </RadioGroup>
                  {result && <p className="mt-3 text-sm text-muted-foreground">{q.explanation}</p>}
                </fieldset>
              </li>
            );
          })}
        </ol>
        {!result && (
          <Button
            size="lg"
            disabled={!allAnswered}
            onClick={() => {
              const r = academy.submitQuiz(programme.id, answers);
              if (r) {
                setResult(r);
                window.scrollTo({ top: 0, behavior: "smooth" });
                if (r.passed) toast.success(`Passed with ${r.score}%`);
                else toast.error(`Scored ${r.score}%. You need ${passMark}% to pass.`);
              }
            }}
          >
            Submit answers
          </Button>
        )}
        {!allAnswered && !result && <p className="text-sm text-muted-foreground">Answer all {questions.length} questions to submit.</p>}
      </div>
      <aside className="rounded-xl border bg-card p-5 lg:self-start">
        <h3 className="font-semibold">Attempts</h3>
        <p className="mt-1 text-sm text-muted-foreground">Best score: {enrolment.quizAttempts.length ? `${best}%` : "no attempts yet"}</p>
        <ul className="mt-4 space-y-2 text-sm">
          {[...enrolment.quizAttempts].reverse().map((a) => (
            <li key={a.at} className="flex items-center justify-between">
              <span className="text-muted-foreground">{relative(a.at)}</span>
              <StatusPill tone={a.passed ? "success" : "danger"}>{a.score}%</StatusPill>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
