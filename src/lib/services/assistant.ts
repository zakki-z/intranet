"use client";

import { ROLE_LABEL } from "@/lib/permissions";
import type { DemoState } from "@/lib/store/state";
import { useDemo, type Viewer } from "./core";
import { buildIndex, type SearchDoc, type SearchKind } from "./search";

// A deliberately simple, explainable "assistant": keyword retrieval over the
// mock data, a templated answer and the sources it used. No model is called.

const STOP = new Set(
  "a an and are as at be by can do does for from get got how i i'm in is it its me my of on or our please should tell that the their there this to us was we what when where which who whom why will with you your about any have has need know find show give help".split(" "),
);

export interface AssistantSource {
  kind: SearchKind;
  title: string;
  subtitle: string;
  href: string;
}

export interface AssistantAnswer {
  text: string;
  sources: AssistantSource[];
  hidden: number;
  found: boolean;
}

function terms(question: string): string[] {
  return Array.from(
    new Set(
      question
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, " ")
        .split(/\s+/)
        .filter((t) => t.length > 1 && !STOP.has(t))
        .map((t) => (t.length > 4 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t)),
    ),
  );
}

function intentBoost(question: string): Partial<Record<SearchKind, number>> {
  const q = question.toLowerCase();
  const boost: Partial<Record<SearchKind, number>> = {};
  if (/\bwho\b|contact|email|manager|lead|expert|help with/.test(q)) boost.person = 2;
  // "Who works on X" is about a project team, so it outranks a single person.
  if (/project|client|status|milestone|working on|works on|team/.test(q)) boost.project = /\bwho\b/.test(q) ? 3 : 2;
  if (/how (do|can|to)|policy|process|procedure|standard|rule|allowed|guideline/.test(q)) boost.article = 2;
  if (/file|document|folder|deck|spreadsheet|template|where is|where can/.test(q)) boost.document = 2;
  if (/course|training|learn|programme|academy/.test(q)) boost.programme = 2;
  return boost;
}

const patterns = new Map<string, RegExp>();
function wordRe(term: string): RegExp {
  let re = patterns.get(term);
  if (!re) {
    re = new RegExp(`(^|[^a-z0-9])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "g");
    patterns.set(term, re);
  }
  re.lastIndex = 0;
  return re;
}

function count(text: string, term: string): number {
  return text.match(wordRe(term))?.length ?? 0;
}

function score(doc: SearchDoc, ts: string[], boost: Partial<Record<SearchKind, number>>): number {
  const title = doc.title.toLowerCase();
  let s = 0;
  let hits = 0;
  for (const t of ts) {
    const inTitle = count(title, t) > 0;
    const n = count(doc.text, t);
    if (inTitle) s += 4;
    if (n > 0) s += 1 + Math.min(3, n - 1) * 0.25;
    if (inTitle || n > 0) hits += 1;
  }
  if (hits === 0) return 0;
  // Reward documents that cover more of the question.
  s *= 0.5 + hits / ts.length;
  s += (boost[doc.kind] ?? 0) * (hits / ts.length);
  return s;
}

function plain(markdown: string): string[] {
  const lines: string[] = [];
  let inCode = false;
  let header: string[] | null = null;
  for (const raw of markdown.split("\n")) {
    if (raw.startsWith("```")) { inCode = !inCode; continue; }
    if (inCode) continue;
    let line = raw.trim();
    if (/^\|?\s*-{3}/.test(line)) continue;
    if (!line.startsWith("|")) header = null;
    if (!line) continue;
    if (line.startsWith("|")) {
      const cells = line.split("|").slice(1, -1).map((c) => c.trim());
      if (!header) { header = cells; continue; }
      const rest = cells.slice(1).map((c, i) => (header?.[i + 1] ? `${header[i + 1]}: ${c}` : c));
      line = `${cells[0]}: ${rest.join("; ")}`;
    }
    line = line
      .replace(/^#+\s*/, "")
      .replace(/^>\s*/, "")
      .replace(/^(\d+\.|[-*])\s+/, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\*\*/g, "")
      .replace(/`/g, "");
    if (line) lines.push(line);
  }
  return lines;
}

function bestLines(body: string, ts: string[], max = 2): string[] {
  const lines = plain(body).filter((l) => l.split(" ").length > 3);
  const ranked = lines
    .map((l, i) => ({ l, i, s: ts.filter((t) => l.toLowerCase().includes(t)).length }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, max)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.l);
  return ranked.length ? ranked : lines.slice(0, 1);
}

function sentence(text: string): string {
  const t = text.trim();
  return /[.!?:]$/.test(t) ? t : `${t}.`;
}

export function answerQuestion(db: DemoState, viewer: Viewer, question: string): AssistantAnswer {
  const ts = terms(question);
  if (!ts.length) {
    return { text: "Could you tell me a bit more? Ask about a policy, a project, a person, a file or a training programme.", sources: [], hidden: 0, found: false };
  }
  const boost = intentBoost(question);
  const ranked = buildIndex(db, viewer)
    .map((d) => ({ d, s: score(d, ts, boost) }))
    .filter((x) => x.s >= 1.5)
    .sort((a, b) => b.s - a.s);

  const bestDenied = ranked.find((x) => !x.d.allowed)?.s ?? 0;
  // If the best match is restricted and the visible ones are much weaker, do not
  // pretend a weak match answers the question.
  const allowed = ranked.filter((x) => x.d.allowed && x.s >= bestDenied * 0.6);
  const hidden = ranked.filter((x) => !x.d.allowed && x.s >= (allowed[0]?.s ?? 0) * 0.6).length;
  // Lead with the kind of answer the question asks for ("who" → a person or a
  // project team, "how do I" → an article) when a good match of that kind exists.
  const intents = (Object.entries(boost) as [SearchKind, number][]).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const lead = intents.map((k) => allowed.find((x) => x.d.kind === k && x.s >= (allowed[0]?.s ?? 0) * 0.3)).find(Boolean);
  const ordered = lead ? [lead, ...allowed.filter((x) => x !== lead)] : allowed;
  const top = ordered.slice(0, 4);

  if (!top.length) {
    return {
      text: hidden
        ? `I found ${hidden === 1 ? "a source" : `${hidden} sources`} that may answer this, but ${hidden === 1 ? "it is" : "they are"} restricted for your role (${ROLE_LABEL[viewer.role]}). Ask your manager or an administrator if you need access.`
        : "I could not find anything about that in the knowledge base, documents, people directory or projects. Try different words, or raise a ticket in IT & Support and someone will help.",
      sources: [],
      hidden,
      found: false,
    };
  }

  const first = top[0].d;
  const parts: string[] = [];
  switch (first.kind) {
    case "article": {
      const lines = bestLines(first.body, ts, 3);
      parts.push(`According to **${first.title}**: ${lines.map(sentence).join(" ")}`);
      break;
    }
    case "person":
      parts.push(sentence(first.body));
      break;
    case "project":
      parts.push(sentence(first.body));
      break;
    case "document":
      parts.push(`You will find it here: ${first.body}`);
      break;
    case "programme":
      parts.push(`The Academy has a programme for this. ${sentence(first.body)}`);
      break;
  }

  // Add one more useful line from a second source of a different kind or article.
  const second = top.slice(1).find((x) => x.s >= top[0].s * 0.5)?.d;
  if (second) {
    if (second.kind === "article") parts.push(`See also **${second.title}**: ${sentence(bestLines(second.body, ts, 1)[0] ?? second.subtitle)}`);
    else if (second.kind === "person") parts.push(`You could also ask **${second.title}**, ${second.subtitle.split(" · ")[0].toLowerCase()}.`);
    else if (second.kind === "project") parts.push(`Related project: **${second.title}** (${second.subtitle}).`);
    else if (second.kind === "document") parts.push(`There is also a file called **${second.title}**.`);
    else parts.push(`Related training: **${second.title}**.`);
  }
  if (hidden) parts.push(`_${hidden} more result${hidden === 1 ? " was" : "s were"} hidden because of your role._`);

  return {
    text: parts.join("\n\n"),
    sources: top.map(({ d }) => ({ kind: d.kind, title: d.title, subtitle: d.subtitle, href: d.href })),
    hidden,
    found: true,
  };
}

export function useAssistant() {
  const { db, viewer } = useDemo();
  return { ask: (q: string) => answerQuestion(db, viewer, q) };
}
