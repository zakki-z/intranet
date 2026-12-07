"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { BookOpen, FileText, PlayCircle, SearchX } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, PageHeader } from "@/components/common/page";
import { StatusPill } from "@/components/common/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Level, Resource } from "@/data/types";
import { useAcademy } from "@/lib/services/academy";
import { cn } from "@/lib/utils";
import { AcademyNav, LEVEL_LABEL } from "./academy-view";

const KIND_ICON = { article: FileText, book: BookOpen, video: PlayCircle };
const KIND_LABEL = { article: "Article", book: "Book", video: "Video" };

function duration(r: Resource) {
  if (r.kind === "book") return `${Math.round(r.minutes / 60)} h read`;
  return `${r.minutes} min ${r.kind === "video" ? "watch" : "read"}`;
}

export function LibraryView() {
  const academy = useAcademy();
  const params = useSearchParams();
  const [topic, setTopic] = useState(params.get("topic") ?? "all");
  const [kind, setKind] = useState<"all" | Resource["kind"]>("all");
  const [level, setLevel] = useState<"all" | Level>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Resource | null>(null);

  const q = query.trim().toLowerCase();
  const list = academy.resources
    .filter((r) => topic === "all" || r.topic === topic)
    .filter((r) => kind === "all" || r.kind === kind)
    .filter((r) => level === "all" || r.level === level)
    .filter((r) => !q || [r.title, r.author, r.summary, r.topic].join(" ").toLowerCase().includes(q));

  return (
    <div>
      <PageHeader title="Academy" description="Books, articles and recorded talks chosen by Penrose engineers." />
      <AcademyNav />

      <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter by topic">
        {["all", ...academy.topics].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTopic(t)}
            aria-pressed={topic === t}
            className={cn(
              "h-8 rounded-full border px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
              topic === t ? "border-foreground bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {t === "all" ? "All topics" : t}
          </button>
        ))}
      </div>
      <div className="mb-5 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="lib-search" className="sr-only">Search resources</label>
        <Input id="lib-search" placeholder="Search titles and authors…" value={query} onChange={(e) => setQuery(e.target.value)} className="h-9 sm:max-w-xs" />
        <Select value={kind} onValueChange={(v) => setKind(v as typeof kind)}>
          <SelectTrigger className="h-9 w-36" aria-label="Type"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="article">Articles</SelectItem>
            <SelectItem value="book">Books</SelectItem>
            <SelectItem value="video">Videos</SelectItem>
          </SelectContent>
        </Select>
        <Select value={level} onValueChange={(v) => setLevel(v as typeof level)}>
          <SelectTrigger className="h-9 w-40" aria-label="Level"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All levels</SelectItem>
            <SelectItem value="beginner">Beginner</SelectItem>
            <SelectItem value="intermediate">Intermediate</SelectItem>
            <SelectItem value="advanced">Advanced</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">{list.length} resource{list.length === 1 ? "" : "s"}</p>

      {list.length === 0 ? (
        <EmptyState icon={SearchX} title="Nothing matches" description="Try another topic or type." />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((r) => {
            const Icon = KIND_ICON[r.kind];
            return (
              <li key={r.id}>
                <button type="button" onClick={() => setOpen(r)} className="flex h-full w-full flex-col rounded-xl border bg-card p-4 text-left outline-none transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Icon className="size-4" />
                    <span>{KIND_LABEL[r.kind]}</span>
                    <span aria-hidden>·</span>
                    <span>{r.topic}</span>
                    <span className="ml-auto">{LEVEL_LABEL[r.level]}</span>
                  </div>
                  <p className="mt-2 font-medium">{r.title}</p>
                  <p className="text-sm text-muted-foreground">{r.author}</p>
                  <p className="mt-2 line-clamp-2 text-sm">{r.summary}</p>
                  <p className="mt-auto pt-3 text-xs text-muted-foreground">{duration(r)}</p>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        {open && (
          <DialogContent>
            <DialogHeader>
              <div className="flex gap-2"><StatusPill dot={false}>{KIND_LABEL[open.kind]}</StatusPill><StatusPill dot={false}>{open.topic}</StatusPill></div>
              <DialogTitle className="pt-2 text-xl">{open.title}</DialogTitle>
              <DialogDescription>{open.author} · {duration(open)} · {LEVEL_LABEL[open.level]}</DialogDescription>
            </DialogHeader>
            <p className="text-sm">{open.summary}</p>
            <p className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
              Demo: in the real product this opens the {open.kind === "book" ? "e-book in the company library" : open.kind === "video" ? "recording in the video player" : "article"}.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => { toast.success("Saved to your reading list"); setOpen(null); }}>Save for later</Button>
              <Button onClick={() => { toast.success(`Marked "${open.title}" as done`); setOpen(null); }}>Mark as done</Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
