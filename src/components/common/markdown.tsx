"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return "";
}

export function headingsOf(markdown: string): { id: string; text: string; level: 2 | 3 }[] {
  const out: { id: string; text: string; level: 2 | 3 }[] = [];
  let inCode = false;
  for (const line of markdown.split("\n")) {
    if (line.startsWith("```")) inCode = !inCode;
    if (inCode) continue;
    const m = /^(##|###)\s+(.+)$/.exec(line);
    if (m) out.push({ id: slugify(m[2]), text: m[2], level: m[1] === "##" ? 2 : 3 });
  }
  return out;
}

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-penrose", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children: c }) => <h2 id={slugify(textOf(c))}>{c}</h2>,
          h3: ({ children: c }) => <h3 id={slugify(textOf(c))}>{c}</h3>,
          a: ({ href = "", children: c }) =>
            href.startsWith("/") ? <Link href={href}>{c}</Link> : <a href={href} target="_blank" rel="noreferrer">{c}</a>,
          table: ({ children: c }) => (
            <div className="overflow-x-auto">
              <table>{c}</table>
            </div>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
