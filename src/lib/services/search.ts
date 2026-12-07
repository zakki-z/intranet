"use client";

import { PROGRAMMES } from "@/data/academy";
import { KB_CATEGORIES } from "@/data/knowledge";
import type { DriveItem } from "@/data/types";
import type { DemoState } from "@/lib/store/state";
import { getContent } from "./content";
import { fullName, useDemo, type Viewer } from "./core";

export type SearchKind = "person" | "project" | "article" | "document" | "programme";

export interface SearchDoc {
  kind: SearchKind;
  id: string;
  title: string;
  subtitle: string;
  href: string;
  /** Searchable text, lower-cased. */
  text: string;
  /** Short plain-language snippet for answers. */
  body: string;
  /** Extra words the command palette matches on (skills, tags, topics). */
  keywords: string[];
  /** Whether the current viewer may see it. */
  allowed: boolean;
}

export function folderHref(item: DriveItem): string {
  return item.type === "folder" ? `/documents?folder=${item.id}` : `/documents?folder=${item.parentId ?? ""}&file=${item.id}`;
}

function drivePath(db: DemoState, parentId: string | null): string {
  const names: string[] = [];
  let cur = parentId ? db.drive.find((x) => x.id === parentId) : undefined;
  while (cur) {
    names.unshift(cur.name);
    const next: string | null = cur.parentId;
    cur = next ? db.drive.find((x) => x.id === next) : undefined;
  }
  return names.join(" › ");
}

function driveAllowed(db: DemoState, item: DriveItem, viewer: Viewer): boolean {
  if (viewer.can("documents.restricted")) return true;
  let cur: DriveItem | undefined = item;
  while (cur) {
    if (cur.restricted) return false;
    const parentId: string | null = cur.parentId;
    cur = parentId ? db.drive.find((d) => d.id === parentId) : undefined;
  }
  return true;
}

/** Everything searchable, with an `allowed` flag per viewer. */
export function buildIndex(db: DemoState, viewer: Viewer): SearchDoc[] {
  const { articles } = getContent();
  const dept = (id: string) => db.departments.find((d) => d.id === id)?.name ?? "";
  const docs: SearchDoc[] = [];

  for (const e of db.employees) {
    docs.push({
      kind: "person", id: e.id, title: fullName(e), subtitle: `${e.title} · ${dept(e.departmentId)}`, href: `/people/${e.id}`,
      text: [fullName(e), e.title, dept(e.departmentId), e.location, ...e.skills, ...e.languages, e.bio].join(" ").toLowerCase(),
      body: `${fullName(e)} is ${/^[aeiou]/i.test(e.title) ? "an" : "a"} ${e.title} in ${dept(e.departmentId)}, based in ${e.location === "brighton" ? "Brighton" : "Oujda"}. ${e.bio}`,
      keywords: [...e.skills, ...e.languages, e.location],
      allowed: viewer.can("people.view"),
    });
  }
  const canConfidential = viewer.can("projects.confidential");
  for (const p of db.projects) {
    const member = p.allocation.some((a) => a.employeeId === viewer.user.id);
    docs.push({
      kind: "project", id: p.id, title: p.name, subtitle: `${p.client} · ${p.status.replace("-", " ")}`, href: `/projects/${p.id}`,
      text: [p.name, p.client, p.summary, p.description, ...p.tags, ...p.objectives].join(" ").toLowerCase(),
      body: `${p.name} (${p.client}) is owned by ${fullName(db.employees.find((e) => e.id === p.ownerId))}. ${p.summary} The team is ${p.allocation.map((a) => `${fullName(db.employees.find((e) => e.id === a.employeeId))} (${a.role.toLowerCase()})`).join(", ")}. Status: ${p.status.replace("-", " ")}, ${p.progress}% complete.`,
      keywords: [p.client, ...p.tags],
      allowed: viewer.can("projects.view") && (!p.confidential || canConfidential || member),
    });
  }
  for (const a of articles) {
    docs.push({
      kind: "article", id: a.slug, title: a.title, subtitle: KB_CATEGORIES.find((c) => c.id === a.categoryId)?.name ?? "", href: `/knowledge/${a.slug}`,
      text: [a.title, a.summary, ...a.tags, a.body].join(" ").toLowerCase(),
      body: a.body,
      keywords: a.tags,
      allowed: viewer.can("knowledge.view") && (!a.restricted || viewer.can("knowledge.restricted")),
    });
  }
  for (const d of db.drive) {
    docs.push({
      kind: "document", id: d.id, title: d.name, subtitle: d.type === "folder" ? "Folder" : `File · ${fullName(db.employees.find((e) => e.id === d.ownerId))}`,
      href: folderHref(d),
      text: [d.name, d.type].join(" ").toLowerCase(),
      body: `**${d.name}** is in Documents › ${drivePath(db, d.parentId) || "My Drive"}, owned by ${fullName(db.employees.find((e) => e.id === d.ownerId))}.`,
      keywords: [],
      allowed: viewer.can("documents.view") && driveAllowed(db, d, viewer),
    });
  }
  for (const p of PROGRAMMES) {
    docs.push({
      kind: "programme", id: p.id, title: p.title, subtitle: `Academy · ${p.level}`, href: `/academy/${p.id}`,
      text: [p.title, p.summary, ...p.topics, ...p.lessons.map((l) => l.title)].join(" ").toLowerCase(),
      body: `${p.title}: ${p.summary}`,
      keywords: p.topics,
      allowed: viewer.can("academy.view") && p.audience.includes(viewer.role),
    });
  }
  return docs;
}

export function useSearchIndex() {
  const { db, viewer } = useDemo();
  return buildIndex(db, viewer).filter((d) => d.allowed);
}

export { driveAllowed };
