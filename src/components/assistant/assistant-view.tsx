"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, BookOpenText, Bot, FileText, GraduationCap, KanbanSquare, RotateCcw, Square, User } from "lucide-react";
import { Markdown } from "@/components/common/markdown";
import { DemoBadge, PageHeader } from "@/components/common/page";
import { PersonAvatar } from "@/components/common/person";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ROLE_LABEL } from "@/lib/permissions";
import { useAssistant, type AssistantAnswer } from "@/lib/services/assistant";
import { useViewer } from "@/lib/services/core";
import type { SearchKind } from "@/lib/services/search";
import { cn } from "@/lib/utils";

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
  answer?: AssistantAnswer;
  shown?: number;
}

const SUGGESTIONS = [
  "How do I book annual leave?",
  "Who works on Lumen?",
  "What are our Docker image standards?",
  "Who can help with Redis?",
  "Where is the Atlas risk register?",
  "What is the salary review process?",
];

const SOURCE_ICON: Record<SearchKind, typeof FileText> = {
  article: BookOpenText,
  person: User,
  project: KanbanSquare,
  document: FileText,
  programme: GraduationCap,
};
const SOURCE_LABEL: Record<SearchKind, string> = { article: "Article", person: "Person", project: "Project", document: "File", programme: "Training" };

export function AssistantView() {
  const assistant = useAssistant();
  const viewer = useViewer();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const nextId = useRef(1);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => () => window.clearInterval(timer.current), []);
  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const stop = () => {
    window.clearInterval(timer.current);
    setMessages((ms) => ms.map((m) => (m.id === streaming ? { ...m, shown: m.text.length } : m)));
    setStreaming(null);
  };

  const ask = (question: string) => {
    const q = question.trim();
    if (!q || streaming !== null) return;
    const answer = assistant.ask(q);
    const userMsg: Message = { id: nextId.current++, role: "user", text: q };
    const botId = nextId.current++;
    const botMsg: Message = { id: botId, role: "assistant", text: answer.text, answer, shown: 0 };
    setMessages((ms) => [...ms, userMsg, botMsg]);
    setInput("");
    setStreaming(botId);
    // Simulated streaming: think briefly, then reveal a few characters at a time.
    let shown = 0;
    window.clearInterval(timer.current);
    window.setTimeout(() => {
      timer.current = window.setInterval(() => {
        shown = Math.min(answer.text.length, shown + 3 + Math.floor(Math.random() * 4));
        setMessages((ms) => ms.map((m) => (m.id === botId ? { ...m, shown } : m)));
        if (shown >= answer.text.length) {
          window.clearInterval(timer.current);
          setStreaming(null);
        }
      }, 18);
    }, 550);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <div className="flex h-[calc(100dvh-7.5rem)] min-h-[32rem] flex-col lg:h-[calc(100dvh-8.5rem)]">
      <PageHeader
        title={<span className="flex items-center gap-3">AI Assistant <DemoBadge /></span>}
        description={`Searches the knowledge base, documents, people and projects you can access as ${ROLE_LABEL[viewer.role]}. Simulated: no model is called and nothing leaves your browser.`}
        actions={messages.length > 0 && <Button variant="outline" onClick={() => { stop(); setMessages([]); }}><RotateCcw /> New chat</Button>}
        className="mb-4"
      />

      <div className="min-h-0 flex-1 overflow-y-auto rounded-xl border bg-card" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-foreground text-background"><Bot className="size-6" /></div>
            <h2 className="mt-4 text-lg font-semibold">What do you need to find?</h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">Ask in plain English. Answers link to their sources so you can check them.</p>
            <ul className="mt-6 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => ask(s)} className="w-full rounded-lg border bg-background px-4 py-3 text-left text-sm outline-none transition-colors hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring">
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="space-y-6 p-4 sm:p-6">
            {messages.map((m) =>
              m.role === "user" ? (
                <li key={m.id} className="flex justify-end gap-3">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-foreground px-4 py-2.5 text-sm text-background">{m.text}</div>
                  <PersonAvatar person={viewer.user} size="sm" className="max-sm:hidden" />
                </li>
              ) : (
                <li key={m.id} className="flex gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border bg-background"><Bot className="size-4" /></span>
                  <div className="min-w-0 max-w-[90%] flex-1">
                    {m.shown === 0 ? (
                      <p className="flex items-center gap-1 py-2 text-sm text-muted-foreground" aria-label="Thinking">
                        Searching
                        <span className="inline-flex gap-0.5">
                          {[0, 1, 2].map((i) => <span key={i} className="size-1 animate-bounce rounded-full bg-current" style={{ animationDelay: `${i * 120}ms` }} />)}
                        </span>
                      </p>
                    ) : (
                      <div className={cn(streaming === m.id && "streaming-caret")}>
                        <Markdown className="text-sm leading-6 [&_p]:my-2">{m.text.slice(0, m.shown ?? m.text.length)}</Markdown>
                      </div>
                    )}
                    {streaming !== m.id && m.answer && m.answer.sources.length > 0 && (
                      <div className="mt-3">
                        <p className="mb-2 text-xs font-medium text-muted-foreground">Sources</p>
                        <ul className="flex flex-wrap gap-2">
                          {m.answer.sources.map((s) => {
                            const Icon = SOURCE_ICON[s.kind];
                            return (
                              <li key={s.href + s.title}>
                                <Link href={s.href} className="flex max-w-xs items-center gap-2 rounded-lg border bg-background px-3 py-1.5 text-xs outline-none transition-colors hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring">
                                  <Icon className="size-3.5 shrink-0" />
                                  <span className="truncate font-medium">{s.title}</span>
                                  <span className="shrink-0 text-muted-foreground">{s.kind === "document" && s.subtitle === "Folder" ? "Folder" : SOURCE_LABEL[s.kind]}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                    {streaming !== m.id && m.answer && !m.answer.found && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" asChild><Link href="/knowledge">Browse the knowledge base</Link></Button>
                        <Button size="sm" variant="outline" asChild><Link href="/support?new=request">Ask IT &amp; Support</Link></Button>
                      </div>
                    )}
                  </div>
                </li>
              ),
            )}
            <div ref={bottom} />
          </ol>
        )}
      </div>

      <form onSubmit={submit} className="mt-3 flex items-end gap-2 rounded-xl border bg-card p-2 focus-within:ring-2 focus-within:ring-ring">
        <label htmlFor="ask" className="sr-only">Ask a question</label>
        <Textarea
          id="ask"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              ask(input);
            }
          }}
          placeholder="Ask about a policy, project, person or file…"
          rows={1}
          className="max-h-40 min-h-10 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        {streaming !== null ? (
          <Button type="button" size="icon" className="size-10 shrink-0" onClick={stop} aria-label="Stop generating"><Square /></Button>
        ) : (
          <Button type="submit" size="icon" className="size-10 shrink-0" disabled={!input.trim()} aria-label="Send"><ArrowUp /></Button>
        )}
      </form>
      <p className="mt-2 text-center text-xs text-muted-foreground">Demo assistant. Answers come from keyword search over mock data and may be incomplete.</p>
    </div>
  );
}
