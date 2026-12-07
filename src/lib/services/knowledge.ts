"use client";

import { KB_CATEGORIES } from "@/data/knowledge";
import type { KbArticle } from "@/data/types";
import { getContent } from "./content";
import { useDemo } from "./core";

export function useKnowledge() {
  const { viewer } = useDemo();
  const { articles } = getContent();
  const canRestricted = viewer.can("knowledge.restricted");
  const visible = articles.filter((a) => !a.restricted || canRestricted);

  return {
    categories: KB_CATEGORIES,
    articles: visible,
    hiddenCount: articles.length - visible.length,
    tags: Array.from(new Set(visible.flatMap((a) => a.tags))).sort(),
    category: (id: string) => KB_CATEGORIES.find((c) => c.id === id),
    get: (slug: string): KbArticle | "denied" | undefined => {
      const a = articles.find((x) => x.slug === slug);
      if (!a) return undefined;
      return !a.restricted || canRestricted ? a : "denied";
    },
    byAuthor: (employeeId: string) => visible.filter((a) => a.authorId === employeeId),
    related: (article: KbArticle) =>
      visible
        .filter((a) => a.slug !== article.slug)
        .map((a) => ({ a, score: a.tags.filter((t) => article.tags.includes(t)).length + (a.categoryId === article.categoryId ? 0.5 : 0) }))
        .filter((x) => x.score > 0)
        .sort((x, y) => y.score - x.score)
        .slice(0, 3)
        .map((x) => x.a),
    search: (query: string, categoryId?: string, tag?: string) => {
      const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
      return visible
        .filter((a) => (categoryId ? a.categoryId === categoryId : true))
        .filter((a) => (tag ? a.tags.includes(tag) : true))
        .map((a) => {
          const title = a.title.toLowerCase();
          const tags = a.tags.join(" ");
          const body = `${a.summary} ${a.body}`.toLowerCase();
          let score = 0;
          for (const t of terms) {
            if (title.includes(t)) score += 3;
            if (tags.includes(t)) score += 2;
            if (body.includes(t)) score += 1;
          }
          return { a, score, matches: terms.every((t) => title.includes(t) || tags.includes(t) || body.includes(t)) };
        })
        .filter((x) => !terms.length || x.matches)
        .sort((x, y) => y.score - x.score || y.a.updatedAt.localeCompare(x.a.updatedAt))
        .map((x) => x.a);
    },
  };
}
