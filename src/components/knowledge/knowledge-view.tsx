"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BookOpenText, ClipboardList, Code2, FileSearch, Lock, Scale, X } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/common/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { relative } from "@/lib/dates";
import { useKnowledge } from "@/lib/services/knowledge";
import { usePeople } from "@/lib/services/people";
import { cn } from "@/lib/utils";

export const CATEGORY_ICON: Record<string, typeof BookOpenText> = {
  documentation: BookOpenText,
  standards: Code2,
  procedures: ClipboardList,
  policies: Scale,
};

export function KnowledgeView() {
  const kb = useKnowledge();
  const people = usePeople();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const tag = params.get("tag") ?? "";

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const results = kb.search(query, category || undefined, tag || undefined);
  const filtering = query || category || tag;

  return (
    <div>
      <PageHeader title="Knowledge Base" description="Documentation, engineering standards, procedures and policies for both studios." />

      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kb.categories.map((c) => {
          const Icon = CATEGORY_ICON[c.id] ?? BookOpenText;
          const count = kb.articles.filter((a) => a.categoryId === c.id).length;
          const active = category === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setParam("category", active ? "" : c.id)}
              aria-pressed={active}
              className={cn(
                "flex flex-col items-start rounded-xl border bg-card p-4 text-left outline-none transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring",
                active && "border-foreground ring-1 ring-foreground",
              )}
            >
              <Icon className="size-5" />
              <span className="mt-3 font-medium">{c.name}</span>
              <span className="mt-0.5 text-sm text-muted-foreground">{c.description}</span>
              <span className="mt-3 text-xs text-muted-foreground">{count} articles</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row">
            <label htmlFor="kb-search" className="sr-only">Search the knowledge base</label>
            <Input id="kb-search" placeholder="Search articles, e.g. Redis, leave, Docker…" defaultValue={query} onChange={(e) => setParam("q", e.target.value)} className="h-9" />
            {filtering && (
              <Button variant="ghost" className="h-9" onClick={() => router.replace(pathname, { scroll: false })}>
                <X /> Clear filters
              </Button>
            )}
          </div>
          {(category || tag) && (
            <div className="mb-4 flex flex-wrap gap-2 text-sm">
              {category && <FilterChip label={kb.category(category)?.name ?? category} onRemove={() => setParam("category", "")} />}
              {tag && <FilterChip label={`#${tag}`} onRemove={() => setParam("tag", "")} />}
            </div>
          )}
          <p className="mb-2 text-sm text-muted-foreground" aria-live="polite">{results.length} article{results.length === 1 ? "" : "s"}</p>
          {results.length === 0 ? (
            <EmptyState icon={FileSearch} title="No articles found" description="Try a broader search or ask the AI assistant." action={<Button variant="outline" size="sm" asChild><Link href="/assistant">Ask the assistant</Link></Button>} />
          ) : (
            <ul className="divide-y rounded-xl border bg-card">
              {results.map((a) => (
                <li key={a.slug}>
                  <Link href={`/knowledge/${a.slug}`} className="group block px-5 py-4 outline-none hover:bg-muted/50 focus-visible:bg-muted/50">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium uppercase tracking-wider">{kb.category(a.categoryId)?.name}</span>
                      {a.restricted && <span className="flex items-center gap-1"><Lock className="size-3" /> Restricted</span>}
                    </div>
                    <p className="mt-1 font-medium group-hover:underline">{a.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{a.summary}</p>
                    <p className="mt-2 text-xs text-muted-foreground">{people.name(a.authorId)} · Updated {relative(a.updatedAt)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {kb.hiddenCount > 0 && (
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><Lock className="size-4" /> {kb.hiddenCount} restricted article{kb.hiddenCount === 1 ? " is" : "s are"} hidden for your role.</p>
          )}
        </div>
        <aside>
          <h2 className="mb-3 text-sm font-semibold">Tags</h2>
          <div className="flex flex-wrap gap-1.5">
            {kb.tags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setParam("tag", tag === t ? "" : t)}
                aria-pressed={tag === t}
                className={cn(
                  "rounded-md border px-2 py-1 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  tag === t ? "border-foreground bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {t}
              </button>
            ))}
          </div>
          <h2 className="mt-8 mb-3 text-sm font-semibold">Recently updated</h2>
          <ul className="space-y-2 text-sm">
            {[...kb.articles].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5).map((a) => (
              <li key={a.slug}>
                <Link href={`/knowledge/${a.slug}`} className="hover:underline">{a.title}</Link>
                <span className="block text-xs text-muted-foreground">{relative(a.updatedAt)}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-full border bg-card pr-1 pl-3">
      {label}
      <button type="button" onClick={onRemove} className="rounded-full p-1 hover:bg-muted" aria-label={`Remove filter ${label}`}>
        <X className="size-3" />
      </button>
    </span>
  );
}
