"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Link2, Lock, Printer } from "lucide-react";
import { toast } from "sonner";
import { headingsOf, Markdown } from "@/components/common/markdown";
import { NotFoundState } from "@/components/common/not-found";
import { PersonChip } from "@/components/common/person";
import { AccessDenied } from "@/components/shell/access-denied";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { formatDate, relative } from "@/lib/dates";
import { useKnowledge } from "@/lib/services/knowledge";
import { usePeople } from "@/lib/services/people";
import { cn } from "@/lib/utils";

export function ArticleView() {
  const { slug } = useParams<{ slug: string }>();
  const kb = useKnowledge();
  const people = usePeople();
  const article = kb.get(slug);

  if (article === undefined) return <NotFoundState title="Article not found" description="It may have been renamed or retired." backHref="/knowledge" backLabel="Back to the knowledge base" />;
  if (article === "denied") return <AccessDenied permission="knowledge.restricted" />;

  const toc = headingsOf(article.body);
  const category = kb.category(article.categoryId);
  const related = kb.related(article);
  const words = article.body.split(/\s+/).length;

  return (
    <div>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink asChild><Link href="/knowledge">Knowledge Base</Link></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbLink asChild><Link href={`/knowledge?category=${article.categoryId}`}>{category?.name}</Link></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator className="max-sm:hidden" />
          <BreadcrumbItem className="max-sm:hidden"><BreadcrumbPage className="line-clamp-1">{article.title}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_15rem]">
        <article className="min-w-0 rounded-xl border bg-card p-5 sm:p-8">
          <header className="mb-8 border-b pb-6">
            {article.restricted && (
              <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground"><Lock className="size-3" /> Restricted to managers, HR and Admin</p>
            )}
            <h1 className="text-3xl font-semibold tracking-tight">{article.title}</h1>
            <p className="mt-2 text-muted-foreground">{article.summary}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <PersonChip person={people.get(article.authorId)} subtitle="Author" />
              <div className="text-sm">
                <p className="text-muted-foreground">Last updated</p>
                <p><time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time> <span className="text-muted-foreground">({relative(article.updatedAt)})</span></p>
              </div>
              <div className="text-sm">
                <p className="text-muted-foreground">Reading time</p>
                <p>{Math.max(1, Math.round(words / 220))} min</p>
              </div>
              <div className="flex gap-1 sm:ml-auto">
                <Button variant="ghost" size="icon-sm" aria-label="Copy link" onClick={() => { void navigator.clipboard?.writeText(window.location.href); toast.success("Link copied"); }}><Link2 /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Print" onClick={() => window.print()}><Printer /></Button>
              </div>
            </div>
          </header>
          <Markdown>{article.body}</Markdown>
          <footer className="mt-10 flex flex-wrap gap-1.5 border-t pt-6">
            {article.tags.map((t) => (
              <Link key={t} href={`/knowledge?tag=${encodeURIComponent(t)}`} className="rounded-md border px-2 py-1 text-xs text-muted-foreground hover:border-foreground/40 hover:text-foreground">#{t}</Link>
            ))}
          </footer>
        </article>

        <aside className="space-y-8 xl:sticky xl:top-20 xl:self-start">
          {toc.length > 0 && (
            <nav aria-label="On this page">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">On this page</h2>
              <ul className="space-y-1.5 border-l text-sm">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className={cn("-ml-px block border-l border-transparent pl-3 text-muted-foreground hover:border-foreground hover:text-foreground", h.level === 3 && "pl-6")}>
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {related.length > 0 && (
            <div>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Related</h2>
              <ul className="space-y-3 text-sm">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/knowledge/${r.slug}`} className="font-medium hover:underline">{r.title}</Link>
                    <p className="text-xs text-muted-foreground">{kb.category(r.categoryId)?.name}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="rounded-xl border border-dashed p-4 text-sm">
            <p className="font-medium">Something out of date?</p>
            <p className="mt-1 text-muted-foreground">Tell the author or raise a request.</p>
            <Button variant="outline" size="sm" className="mt-3" asChild>
              <Link href={`/support?new=request&about=${encodeURIComponent(article.title)}`}>Suggest an edit</Link>
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
