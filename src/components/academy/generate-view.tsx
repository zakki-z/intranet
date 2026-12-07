"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Loader2, RefreshCw, Save, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DemoBadge, PageHeader } from "@/components/common/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { GeneratedAssignment, Level } from "@/data/types";
import { relative } from "@/lib/dates";
import { generateAssignment, GENERATOR_TOPICS, useAcademy } from "@/lib/services/academy";
import { AcademyNav, LEVEL_LABEL } from "./academy-view";

type Draft = Omit<GeneratedAssignment, "id" | "employeeId" | "createdAt">;

const STEPS = ["Reading the topic outline", "Matching examples from Penrose projects", "Writing tasks and acceptance criteria"];

export function GenerateView() {
  const academy = useAcademy();
  const params = useSearchParams();
  const [topic, setTopic] = useState("Redis");
  const [level, setLevel] = useState<Level>("intermediate");
  const [focus, setFocus] = useState("");
  const [step, setStep] = useState(-1);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  const openParam = params.get("open");
  const opened = openParam ? academy.generated.find((g) => g.id === openParam) : undefined;
  const shown: Draft | null = draft ?? opened ?? null;

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const run = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    setDraft(null);
    setSavedId(null);
    setStep(0);
    timers.current = [
      window.setTimeout(() => setStep(1), 700),
      window.setTimeout(() => setStep(2), 1400),
      window.setTimeout(() => {
        setStep(-1);
        setDraft(generateAssignment(topic, level, focus));
      }, 2200),
    ];
  };

  const loading = step >= 0;

  return (
    <div>
      <PageHeader title="Academy" description="Generate a practice assignment for any topic and level." />
      <AcademyNav />
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <form
          className="space-y-5 rounded-xl border bg-card p-5 lg:self-start"
          onSubmit={(e) => {
            e.preventDefault();
            run();
          }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Assignment generator</h2>
            <DemoBadge>Simulated AI</DemoBadge>
          </div>
          <div className="space-y-2">
            <Label htmlFor="gen-topic">Topic</Label>
            <Select value={topic} onValueChange={setTopic}>
              <SelectTrigger id="gen-topic" className="h-9 w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{GENERATOR_TOPICS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <fieldset className="space-y-2">
            <legend className="mb-2 text-sm font-medium">Level</legend>
            <RadioGroup value={level} onValueChange={(v) => setLevel(v as Level)} className="grid grid-cols-3 gap-2">
              {(["beginner", "intermediate", "advanced"] as Level[]).map((l) => (
                <Label key={l} htmlFor={`lvl-${l}`} className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-3 text-xs font-normal has-[[data-state=checked]]:border-foreground has-[[data-state=checked]]:bg-muted">
                  <RadioGroupItem id={`lvl-${l}`} value={l} />
                  {LEVEL_LABEL[l]}
                </Label>
              ))}
            </RadioGroup>
          </fieldset>
          <div className="space-y-2">
            <Label htmlFor="gen-focus">Focus (optional)</Label>
            <Input id="gen-focus" placeholder="e.g. testing, performance, accessibility" value={focus} onChange={(e) => setFocus(e.target.value)} className="h-9" />
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles />} {loading ? "Generating…" : "Generate assignment"}
          </Button>
          <p className="text-xs text-muted-foreground">Templated output for the demo. A real version would call a model with the programme content.</p>
        </form>

        <div className="min-w-0">
          {loading ? (
            <div className="rounded-xl border bg-card p-6" aria-live="polite" aria-busy="true">
              <p className="font-medium">Generating {level === "intermediate" || level === "advanced" ? "an" : "a"} {LEVEL_LABEL[level].toLowerCase()} {topic} assignment…</p>
              <ol className="mt-4 space-y-3">
                {STEPS.map((s, i) => (
                  <li key={s} className="flex items-center gap-3 text-sm">
                    {i < step ? <Check className="size-4" /> : i === step ? <Loader2 className="size-4 animate-spin" /> : <span className="size-4 rounded-full border" />}
                    <span className={i > step ? "text-muted-foreground" : ""}>{s}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-6 space-y-2">
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-4 w-full animate-pulse rounded bg-muted" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ) : shown ? (
            <article className="rounded-xl border bg-card p-6" aria-live="polite">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">{shown.topic} · {LEVEL_LABEL[shown.level]}</p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight">{shown.title}</h2>
              <p className="mt-3 text-sm leading-6">{shown.brief}</p>
              <h3 className="mt-6 mb-2 text-sm font-semibold">Tasks</h3>
              <ol className="list-decimal space-y-1.5 pl-5 text-sm">{shown.tasks.map((t) => <li key={t}>{t}</li>)}</ol>
              <h3 className="mt-6 mb-2 text-sm font-semibold">Acceptance criteria</h3>
              <ul className="space-y-1.5 text-sm">{shown.acceptance.map((t) => <li key={t} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0" /> {t}</li>)}</ul>
              <div className="mt-6 flex flex-wrap gap-2 border-t pt-5">
                {draft && (
                  <Button
                    disabled={savedId !== null}
                    onClick={() => {
                      const saved = academy.saveGenerated(draft);
                      setSavedId(saved.id);
                      toast.success("Saved to your assignments");
                    }}
                  >
                    {savedId ? <><Check /> Saved</> : <><Save /> Save to my assignments</>}
                  </Button>
                )}
                <Button variant="outline" onClick={run}><RefreshCw /> Regenerate</Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    void navigator.clipboard?.writeText(`${shown.title}\n\n${shown.brief}\n\nTasks:\n${shown.tasks.map((t, i) => `${i + 1}. ${t}`).join("\n")}`);
                    toast.success("Copied to clipboard");
                  }}
                >
                  <Copy /> Copy
                </Button>
              </div>
            </article>
          ) : (
            <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center">
              <Sparkles className="size-6 text-muted-foreground" />
              <p className="mt-3 font-medium">Pick a topic and level</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">You will get a brief, tasks and acceptance criteria you can save and work through with a mentor.</p>
            </div>
          )}

          {academy.generated.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-3 text-sm font-semibold">Saved assignments</h2>
              <ul className="divide-y rounded-xl border bg-card">
                {academy.generated.map((g) => (
                  <li key={g.id} className="flex items-center gap-3 px-4 py-3">
                    <button type="button" className="min-w-0 flex-1 text-left" onClick={() => { setDraft(g); setSavedId(g.id); }}>
                      <span className="block truncate text-sm font-medium hover:underline">{g.title}</span>
                      <span className="text-xs text-muted-foreground">{g.topic} · {LEVEL_LABEL[g.level]} · {relative(g.createdAt)}</span>
                    </button>
                    <Button variant="ghost" size="icon-sm" aria-label={`Delete ${g.title}`} onClick={() => { academy.removeGenerated(g.id); toast.success("Assignment deleted"); }}>
                      <Trash2 />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
