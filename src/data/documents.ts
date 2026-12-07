import { daysFromNow } from "@/lib/dates";
import type { DriveItem, FileType } from "./types";

type Seed = [id: string, parentId: string | null, name: string, type: FileType, ownerId: string, daysAgo: number, sizeKb?: number, extra?: Partial<DriveItem>];

const items: Seed[] = [
  ["f-company", null, "Company", "folder", "e01", 3],
  ["f-engineering", null, "Engineering", "folder", "e02", 1],
  ["f-projects", null, "Projects", "folder", "e17", 1],
  ["f-people", null, "People & Culture", "folder", "e03", 2],
  ["f-finance", null, "Finance", "folder", "e24", 4, 0, { restricted: true }],
  ["f-brand", null, "Brand & Templates", "folder", "e18", 8],

  ["d-handbook", "f-company", "Employee handbook 2026.pdf", "pdf", "e03", 12, 2840],
  ["d-strategy", "f-company", "Strategy one-pager.doc", "doc", "e01", 18, 96],
  ["d-allhands", "f-company", "All-hands Q4 deck.slides", "slides", "e01", 1, 8420],
  ["d-org", "f-company", "Org chart (export).pdf", "pdf", "e03", 6, 410],
  ["d-holidays", "f-company", "Public holidays UK and Morocco.sheet", "sheet", "e22", 2, 64],

  ["f-eng-arch", "f-engineering", "Architecture", "folder", "e02", 3],
  ["f-eng-runbooks", "f-engineering", "Runbooks", "folder", "e09", 5],
  ["d-eng-roadmap", "f-engineering", "Platform roadmap.doc", "doc", "e09", 4, 120],
  ["d-eng-oncall", "f-engineering", "On-call rota.sheet", "sheet", "e10", 1, 48],
  ["d-arch-lumen", "f-eng-arch", "Lumen system diagram.image", "image", "e13", 6, 1220],
  ["d-arch-atlas", "f-eng-arch", "Atlas event flow.image", "image", "e14", 9, 980],
  ["d-arch-adr", "f-eng-arch", "ADR-014 Shared Redis cluster.doc", "doc", "e09", 30, 72],
  ["d-rb-redis", "f-eng-runbooks", "Redis failover runbook.doc", "doc", "e09", 10, 58],
  ["d-rb-deploy", "f-eng-runbooks", "Rolling back a deploy.doc", "doc", "e10", 21, 44],

  ["f-proj-lumen", "f-projects", "Lumen", "folder", "e19", 1],
  ["f-proj-atlas", "f-projects", "Atlas", "folder", "e14", 2],
  ["f-proj-kestrel", "f-projects", "Kestrel", "folder", "e08", 3],
  ["f-proj-compass", "f-projects", "Compass", "folder", "e17", 1],
  ["f-proj-meridian", "f-projects", "Meridian", "folder", "e15", 40],
  ["f-proj-tessellate", "f-projects", "Tessellate", "folder", "e12", 20, 0, { restricted: true }],
  ["d-lum-brief", "f-proj-lumen", "Lumen phase two brief.doc", "doc", "e19", 2, 140],
  ["d-lum-eval", "f-proj-lumen", "Retrieval evaluation results.sheet", "sheet", "e13", 1, 310],
  ["d-lum-demo", "f-proj-lumen", "Depot pilot demo.slides", "slides", "e19", 35, 6400],
  ["d-atl-risks", "f-proj-atlas", "Atlas risk register.sheet", "sheet", "e14", 0, 52],
  ["d-atl-schema", "f-proj-atlas", "Event schema v3.pdf", "pdf", "e14", 60, 230],
  ["d-kes-research", "f-proj-kestrel", "Surveyor interviews synthesis.doc", "doc", "e20", 26, 180],
  ["d-kes-proto", "f-proj-kestrel", "Prototype screens.zip", "zip", "e18", 24, 18200],
  ["d-cmp-notes", "f-proj-compass", "Compass discovery notes.doc", "doc", "e20", 3, 88],
  ["d-cmp-survey", "f-proj-compass", "Intranet survey results.sheet", "sheet", "e17", 9, 120],
  ["d-mer-case", "f-proj-meridian", "Meridian case study.pdf", "pdf", "e15", 3, 1900],
  ["d-tes-results", "f-proj-tessellate", "Detector results (confidential).sheet", "sheet", "e15", 18, 410],

  ["d-ppl-leave", "f-people", "Leave policy 2026.pdf", "pdf", "e03", 2, 310],
  ["d-ppl-onboard", "f-people", "Onboarding checklist template.doc", "doc", "e03", 15, 46],
  ["d-ppl-ember", "f-people", "Ember cohort 3 plan.doc", "doc", "e03", 5, 92],
  ["d-ppl-benefits", "f-people", "Benefits overview.pdf", "pdf", "e21", 45, 760],

  ["d-fin-budget", "f-finance", "FY26 budget.sheet", "sheet", "e24", 4, 560],
  ["d-fin-vendors", "f-finance", "Vendor contracts register.sheet", "sheet", "e24", 11, 140],

  ["d-brand-guide", "f-brand", "penrose brand guidelines.pdf", "pdf", "e18", 30, 5400],
  ["d-brand-deck", "f-brand", "Presentation template.slides", "slides", "e18", 30, 2100],
  ["d-brand-logo", "f-brand", "penrose wordmark.image", "image", "e18", 60, 220],
];

export function seedDrive(): DriveItem[] {
  return items.map(([id, parentId, name, type, ownerId, daysAgo, sizeKb = 0, extra = {}]) => {
    const versions = type === "folder" ? [] : [
      ...(daysAgo > 5 ? [{ version: 1, at: daysFromNow(-daysAgo - 14, 11), byId: ownerId, note: "First draft" }] : []),
      { version: daysAgo > 5 ? 2 : 1, at: daysFromNow(-daysAgo, 15), byId: ownerId, note: daysAgo > 5 ? "Updated after review" : "Uploaded" },
    ];
    return {
      id, parentId, name: name.replace(/\.(doc|sheet|slides|image)$/, ""), type, ownerId, sizeKb, restricted: false,
      modifiedAt: daysFromNow(-daysAgo, 15),
      versions,
      shares: id === "d-lum-brief" ? [{ employeeId: "e06", access: "edit" as const }, { employeeId: "e13", access: "view" as const }] : [],
      ...extra,
    };
  });
}
