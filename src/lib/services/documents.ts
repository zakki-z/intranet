"use client";

import type { DriveItem, FileType } from "@/data/types";
import { fullName, mutate, stamp, uid, useDemo, withAudit, withNotification } from "./core";
import { driveAllowed } from "./search";

export function typeFromName(name: string): FileType {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["pdf"].includes(ext)) return "pdf";
  if (["png", "jpg", "jpeg", "gif", "svg", "webp"].includes(ext)) return "image";
  if (["xlsx", "csv", "xls"].includes(ext)) return "sheet";
  if (["pptx", "key", "ppt"].includes(ext)) return "slides";
  if (["zip", "tar", "gz"].includes(ext)) return "zip";
  return "doc";
}

export function formatSize(kb: number): string {
  if (kb <= 0) return "—";
  if (kb < 1024) return `${kb} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function useDrive() {
  const { db, viewer } = useDemo();
  const canOpen = (item: DriveItem) => driveAllowed(db, item, viewer);
  const sort = (a: DriveItem, b: DriveItem) => Number(b.type === "folder") - Number(a.type === "folder") || a.name.localeCompare(b.name);

  return {
    canUpload: viewer.can("documents.upload"),
    canShare: viewer.can("documents.share"),
    canOpen,
    get: (id: string | null) => (id ? db.drive.find((d) => d.id === id) : undefined),
    children: (parentId: string | null) => db.drive.filter((d) => d.parentId === parentId).sort(sort),
    path: (id: string | null) => {
      const out: DriveItem[] = [];
      let cur = id ? db.drive.find((d) => d.id === id) : undefined;
      while (cur) {
        out.unshift(cur);
        const parentId: string | null = cur.parentId;
        cur = parentId ? db.drive.find((d) => d.id === parentId) : undefined;
      }
      return out;
    },
    search: (query: string) => {
      const q = query.trim().toLowerCase();
      if (!q) return [];
      return db.drive.filter((d) => d.name.toLowerCase().includes(q)).sort(sort);
    },
    sharedWithMe: db.drive.filter((d) => d.shares.some((s) => s.employeeId === viewer.user.id)),
    recent: [...db.drive].filter((d) => d.type !== "folder").sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt)).slice(0, 8),
    upload: (parentId: string | null, name: string, sizeKb: number) => {
      const item: DriveItem = {
        id: uid("d"), parentId, name, type: typeFromName(name), sizeKb, ownerId: viewer.user.id, modifiedAt: stamp(), restricted: false,
        versions: [{ version: 1, at: stamp(), byId: viewer.user.id, note: "Uploaded" }], shares: [],
      };
      mutate((s) => ({ ...s, drive: [...s.drive, item] }));
      return item;
    },
    createFolder: (parentId: string | null, name: string) => {
      const item: DriveItem = { id: uid("f"), parentId, name, type: "folder", sizeKb: 0, ownerId: viewer.user.id, modifiedAt: stamp(), restricted: false, versions: [], shares: [] };
      mutate((s) => ({ ...s, drive: [...s.drive, item] }));
      return item;
    },
    newVersion: (id: string, note: string) =>
      mutate((s) => ({
        ...s,
        drive: s.drive.map((d) => {
          if (d.id !== id) return d;
          const version = (d.versions.at(-1)?.version ?? 0) + 1;
          return { ...d, modifiedAt: stamp(), sizeKb: Math.round(d.sizeKb * (0.9 + (version % 3) * 0.08)), versions: [...d.versions, { version, at: stamp(), byId: viewer.user.id, note: note || `Version ${version}` }] };
        }),
      })),
    share: (id: string, employeeId: string, access: "view" | "edit") =>
      mutate((s) => {
        const item = s.drive.find((d) => d.id === id);
        if (!item) return s;
        const shares = [...item.shares.filter((x) => x.employeeId !== employeeId), { employeeId, access }];
        let next = { ...s, drive: s.drive.map((d) => (d.id === id ? { ...d, shares } : d)) };
        next = withNotification(next, employeeId, `${fullName(viewer.user)} shared a file`, `${item.name} (${access === "edit" ? "can edit" : "can view"})`, `/documents?folder=${item.parentId ?? ""}&file=${item.id}`);
        return withAudit(next, "Shared file", `${item.name} → ${fullName(s.employees.find((e) => e.id === employeeId))}`);
      }),
    unshare: (id: string, employeeId: string) =>
      mutate((s) => ({ ...s, drive: s.drive.map((d) => (d.id === id ? { ...d, shares: d.shares.filter((x) => x.employeeId !== employeeId) } : d)) })),
  };
}
