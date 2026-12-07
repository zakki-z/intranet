"use client";

import { Download, ExternalLink, History, Share2 } from "lucide-react";
import { toast } from "sonner";
import { PersonAvatar, PersonChip } from "@/components/common/person";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { DriveItem } from "@/data/types";
import { formatDate, relative } from "@/lib/dates";
import { formatSize, useDrive } from "@/lib/services/documents";
import { usePeople } from "@/lib/services/people";
import { FileIcon, TYPE_LABEL } from "./file-icon";

export function FileDetails({ item, onClose, onShare, onVersion }: { item: DriveItem | undefined; onClose: () => void; onShare: (i: DriveItem) => void; onVersion: (i: DriveItem) => void }) {
  const drive = useDrive();
  const people = usePeople();
  return (
    <Sheet open={item !== undefined} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {item && (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2 pr-6">
                <FileIcon type={item.type} />
                <span className="truncate">{item.name}</span>
              </SheetTitle>
              <SheetDescription>{TYPE_LABEL[item.type]} · {formatSize(item.sizeKb)} · {drive.path(item.parentId).map((p) => p.name).join(" / ") || "My Drive"}</SheetDescription>
            </SheetHeader>
            <div className="space-y-6 px-4 pb-6">
              <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-lg border bg-muted text-center">
                <FileIcon type={item.type} className="size-12 text-muted-foreground" />
                <p className="mt-2 text-xs text-muted-foreground">Preview (simulated)</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => toast.info("Demo: this would open the file in Google Drive")}><ExternalLink /> Open in Drive</Button>
                <Button size="sm" variant="outline" onClick={() => toast.info("Demo: downloads are simulated")}><Download /> Download</Button>
                {drive.canShare && <Button size="sm" variant="outline" onClick={() => onShare(item)}><Share2 /> Share</Button>}
                {drive.canUpload && <Button size="sm" variant="outline" onClick={() => onVersion(item)}><History /> New version</Button>}
              </div>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-muted-foreground">Owner</dt><dd className="mt-1"><PersonChip person={people.get(item.ownerId)} subtitle="" /></dd></div>
                <div><dt className="text-muted-foreground">Modified</dt><dd className="mt-1">{formatDate(item.modifiedAt, "d MMM yyyy, HH:mm")}</dd></div>
              </dl>
              <div>
                <h3 className="mb-2 text-sm font-semibold">Shared with</h3>
                {item.shares.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Only people with access to this folder.</p>
                ) : (
                  <ul className="space-y-2">
                    {item.shares.map((s) => (
                      <li key={s.employeeId} className="flex items-center justify-between gap-3">
                        <PersonChip person={people.get(s.employeeId)} />
                        <span className="text-xs text-muted-foreground">{s.access === "edit" ? "Can edit" : "Can view"}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <h3 className="mb-2 text-sm font-semibold">Version history</h3>
                <ol className="space-y-3">
                  {[...item.versions].reverse().map((v, i) => (
                    <li key={v.version} className="flex gap-3">
                      <PersonAvatar person={people.get(v.byId)} size="xs" className="mt-0.5" />
                      <div className="min-w-0 text-sm">
                        <p><span className="font-medium">Version {v.version}</span>{i === 0 && <span className="ml-2 text-xs text-muted-foreground">Current</span>}</p>
                        <p className="text-muted-foreground">{v.note}</p>
                        <p className="text-xs text-muted-foreground">{people.name(v.byId)} · {relative(v.at)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
