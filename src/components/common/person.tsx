"use client";

import Link from "next/link";
import type { Employee } from "@/data/types";
import { fullName, initials } from "@/lib/services/core";
import { cn } from "@/lib/utils";

// Monochrome avatars: a few greys keyed by ID so people are distinguishable.
const shades = [
  "bg-penrose-ink text-penrose-paper dark:bg-penrose-paper dark:text-penrose-ink",
  "bg-penrose-slate text-penrose-paper",
  "bg-[#5b5e6b] text-white",
  "bg-[#d9dbe0] text-penrose-ink",
  "bg-[#b9bcc6] text-penrose-ink",
];

function shadeFor(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return shades[h % shades.length];
}

const sizes = {
  xs: "size-6 text-[0.6rem]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-16 text-lg",
  xl: "size-24 text-2xl",
};

export function PersonAvatar({ person, size = "sm", className }: { person: Employee | undefined; size?: keyof typeof sizes; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold", sizes[size], person ? shadeFor(person.id) : "bg-muted", className)}
    >
      {initials(person)}
    </span>
  );
}

export function PersonChip({ person, subtitle, link = true, size = "sm" }: { person: Employee | undefined; subtitle?: string; link?: boolean; size?: keyof typeof sizes }) {
  const body = (
    <span className="flex min-w-0 items-center gap-2.5">
      <PersonAvatar person={person} size={size} />
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">{fullName(person)}</span>
        {subtitle !== undefined ? (
          subtitle && <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>
        ) : (
          person && <span className="block truncate text-xs text-muted-foreground">{person.title}</span>
        )}
      </span>
    </span>
  );
  if (!link || !person) return body;
  return (
    <Link href={`/people/${person.id}`} className="-m-1 rounded-md p-1 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
      {body}
    </Link>
  );
}

export function AvatarStack({ people, max = 4 }: { people: (Employee | undefined)[]; max?: number }) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <span className="flex items-center -space-x-2">
      {shown.map((p, i) => (
        <PersonAvatar key={p?.id ?? i} person={p} size="xs" className="ring-2 ring-card" />
      ))}
      {extra > 0 && <span className="inline-flex size-6 items-center justify-center rounded-full bg-muted text-[0.6rem] font-medium ring-2 ring-card">+{extra}</span>}
      <span className="sr-only">{people.map((p) => fullName(p)).join(", ")}</span>
    </span>
  );
}
