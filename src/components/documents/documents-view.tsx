"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Clock, FolderPlus, HardDrive, LayoutGrid, List, Lock, MoreHorizontal, Search, Share2, Upload, Users, FolderOpen, History } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, PageHeader } from "@/components/common/page";
import { AccessDenied } from "@/components/shell/access-denied";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import type { DriveItem } from "@/data/types";
import { formatDate, relative } from "@/lib/dates";
import { formatSize, useDrive } from "@/lib/services/documents";
import { usePeople } from "@/lib/services/people";
import { cn } from "@/lib/utils";
import { FileDetails } from "./file-details";
import { FileIcon, TYPE_LABEL } from "./file-icon";
import { ShareDialog } from "./share-dialog";
import { VersionDialog } from "./version-dialog";

type View = "drive" | "shared" | "recent";

export function DocumentsView() {
  const drive = useDrive();
  const people = usePeople();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const folderId = params.get("folder") || null;
  const fileId = params.get("file");
  const view = (params.get("view") as View | null) ?? "drive";
  const [layout, setLayout] = useState<"list" | "grid">("list");
  const [query, setQuery] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);
  const [shareItem, setShareItem] = useState<DriveItem | null>(null);
  const [versionItem, setVersionItem] = useState<DriveItem | null>(null);

  const go = (next: { folder?: string | null; file?: string | null; view?: View }) => {
    const sp = new URLSearchParams();
    const v = next.view ?? (next.folder !== undefined ? "drive" : view);
    if (v !== "drive") sp.set("view", v);
    const f = next.folder !== undefined ? next.folder : folderId;
    if (v === "drive" && f) sp.set("folder", f);
    if (next.file) sp.set("file", next.file);
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const folder = drive.get(folderId);
  if (folderId && !folder) {
    return <EmptyState icon={FolderOpen} title="Folder not found" description="It may have been moved or deleted." action={<Button asChild><Link href="/documents">Back to My Drive</Link></Button>} className="my-10" />;
  }
  if (folder && !drive.canOpen(folder)) return <AccessDenied permission="documents.restricted" />;

  const crumbs = drive.path(folderId);
  const items = query.trim()
    ? drive.search(query)
    : view === "shared"
      ? drive.sharedWithMe
      : view === "recent"
        ? drive.recent
        : drive.children(folderId);
  const selected = fileId ? drive.get(fileId) : undefined;

  const open = (item: DriveItem) => {
    if (!drive.canOpen(item)) {
      toast.error("This folder is restricted", { description: "Ask a manager or admin for access." });
      return;
    }
    if (item.type === "folder") {
      setQuery("");
      go({ folder: item.id, file: null });
    } else {
      go({ folder: item.parentId, file: item.id, view: query || view !== "drive" ? view : "drive" });
    }
  };

  const actions = (item: DriveItem) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${item.name}`} onClick={(e) => e.stopPropagation()}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => open(item)}><FolderOpen /> Open</DropdownMenuItem>
        {item.type !== "folder" && drive.canUpload && <DropdownMenuItem onSelect={() => setVersionItem(item)}><History /> Upload new version</DropdownMenuItem>}
        {drive.canShare && <DropdownMenuItem onSelect={() => setShareItem(item)}><Share2 /> Share</DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const heading = query ? `Results for "${query}"` : view === "shared" ? "Shared with me" : view === "recent" ? "Recent files" : (folder?.name ?? "My Drive");

  return (
    <div>
      <PageHeader
        title="Documents"
        description="Company files, project folders and templates."
        actions={
          <span className="inline-flex items-center gap-2 rounded-full border border-dashed px-3 py-1 text-xs text-muted-foreground">
            <span className="size-2 rounded-full bg-success" aria-hidden />
            Simulated Google Drive connection · penrose.dev
          </span>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[13rem_1fr]">
        <nav aria-label="Drive sections" className="flex gap-1 overflow-x-auto lg:flex-col">
          {([
            ["drive", "My Drive", HardDrive],
            ["shared", "Shared with me", Users],
            ["recent", "Recent", Clock],
          ] as const).map(([v, label, Icon]) => (
            <button
              key={v}
              type="button"
              onClick={() => { setQuery(""); go({ view: v, folder: null, file: null }); }}
              aria-current={view === v && !query ? "page" : undefined}
              className={cn(
                "flex h-9 shrink-0 items-center gap-2.5 rounded-md px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                view === v && !query ? "bg-foreground font-medium text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-4" /> {label}
              {v === "shared" && drive.sharedWithMe.length > 0 && <span className="ml-auto text-xs opacity-70">{drive.sharedWithMe.length}</span>}
            </button>
          ))}
          <div className="hidden lg:mt-4 lg:block">
            <p className="px-3 text-xs text-muted-foreground">Storage (simulated)</p>
            <Progress value={38} className="mx-3 mt-2 w-[calc(100%-1.5rem)]" aria-label="Storage used" />
            <p className="mt-1.5 px-3 text-xs text-muted-foreground">38 GB of 100 GB used</p>
          </div>
        </nav>

        <div className="min-w-0">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <label htmlFor="drive-search" className="sr-only">Search files</label>
              <Input id="drive-search" placeholder="Search all files and folders…" value={query} onChange={(e) => setQuery(e.target.value)} className="h-9 pl-9" />
            </div>
            <div className="flex items-center gap-2 sm:ml-auto">
              {drive.canUpload && view === "drive" && (
                <>
                  <Button variant="outline" className="h-9" onClick={() => setFolderOpen(true)}><FolderPlus /> New folder</Button>
                  <Button className="h-9" onClick={() => setUploadOpen(true)}><Upload /> Upload</Button>
                </>
              )}
              <div className="flex items-center" role="group" aria-label="Layout">
                <Button variant={layout === "list" ? "secondary" : "ghost"} size="icon" className="size-9" aria-label="List view" aria-pressed={layout === "list"} onClick={() => setLayout("list")}><List /></Button>
                <Button variant={layout === "grid" ? "secondary" : "ghost"} size="icon" className="size-9" aria-label="Grid view" aria-pressed={layout === "grid"} onClick={() => setLayout("grid")}><LayoutGrid /></Button>
              </div>
            </div>
          </div>

          {view === "drive" && !query && (
            <Breadcrumb className="mb-3">
              <BreadcrumbList>
                <BreadcrumbItem>
                  {crumbs.length ? <BreadcrumbLink asChild><Link href="/documents">My Drive</Link></BreadcrumbLink> : <BreadcrumbPage>My Drive</BreadcrumbPage>}
                </BreadcrumbItem>
                {crumbs.map((c, i) => (
                  <span key={c.id} className="contents">
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      {i === crumbs.length - 1 ? <BreadcrumbPage>{c.name}</BreadcrumbPage> : <BreadcrumbLink asChild><Link href={`/documents?folder=${c.id}`}>{c.name}</Link></BreadcrumbLink>}
                    </BreadcrumbItem>
                  </span>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          )}
          <h2 className="sr-only">{heading}</h2>
          {(query || view !== "drive") && <p className="mb-3 text-sm font-medium">{heading}</p>}

          {items.length === 0 ? (
            <EmptyState
              icon={query ? Search : FolderOpen}
              title={query ? "No files match" : view === "shared" ? "Nothing shared with you yet" : "This folder is empty"}
              description={query ? "Try a shorter search term." : view === "drive" && drive.canUpload ? "Upload a file or create a folder to get started." : undefined}
              action={!query && view === "drive" && drive.canUpload ? <Button onClick={() => setUploadOpen(true)}><Upload /> Upload</Button> : undefined}
            />
          ) : layout === "list" ? (
            <div className="overflow-hidden rounded-xl border bg-card">
              <table className="w-full text-sm">
                <thead className="border-b text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Name</th>
                    <th className="hidden px-4 py-2.5 font-medium md:table-cell">Owner</th>
                    <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Modified</th>
                    <th className="hidden px-4 py-2.5 font-medium lg:table-cell">Size</th>
                    <th className="w-12 px-2"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {items.map((item) => {
                    const locked = !drive.canOpen(item);
                    return (
                      <tr key={item.id} className={cn("group hover:bg-muted/50", selected?.id === item.id && "bg-muted")}>
                        <td className="px-4 py-2.5">
                          <button type="button" onClick={() => open(item)} className="flex min-w-0 items-center gap-3 text-left outline-none focus-visible:underline">
                            <FileIcon type={item.type} className={locked ? "text-muted-foreground" : ""} />
                            <span className="truncate font-medium group-hover:underline">{item.name}</span>
                            {locked && <Lock className="size-3.5 shrink-0 text-muted-foreground" aria-label="Restricted" />}
                            {item.shares.length > 0 && <Users className="size-3.5 shrink-0 text-muted-foreground" aria-label="Shared" />}
                          </button>
                        </td>
                        <td className="hidden px-4 py-2.5 text-muted-foreground md:table-cell">{people.name(item.ownerId)}</td>
                        <td className="hidden px-4 py-2.5 text-muted-foreground sm:table-cell" title={formatDate(item.modifiedAt, "d MMM yyyy, HH:mm")}>{relative(item.modifiedAt)}</td>
                        <td className="hidden px-4 py-2.5 text-muted-foreground lg:table-cell">{item.type === "folder" ? `${drive.children(item.id).length} items` : formatSize(item.sizeKb)}</td>
                        <td className="px-2 py-1.5 text-right">{!locked && actions(item)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => {
                const locked = !drive.canOpen(item);
                return (
                  <li key={item.id} className={cn("group relative rounded-xl border bg-card transition-colors hover:border-foreground/30", selected?.id === item.id && "border-foreground")}>
                    <button type="button" onClick={() => open(item)} className="block w-full rounded-xl p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <div className="flex aspect-[4/3] items-center justify-center rounded-lg bg-muted">
                        <FileIcon type={item.type} className="size-10 text-muted-foreground" />
                      </div>
                      <p className="mt-2 flex items-center gap-1.5 truncate pr-6 text-sm font-medium">
                        {locked && <Lock className="size-3.5 shrink-0" aria-label="Restricted" />}
                        <span className="truncate">{item.name}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">{item.type === "folder" ? `${drive.children(item.id).length} items` : `${TYPE_LABEL[item.type]} · ${relative(item.modifiedAt)}`}</p>
                    </button>
                    {!locked && <div className="absolute right-2 bottom-8">{actions(item)}</div>}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <FileDetails
        item={selected && selected.type !== "folder" ? selected : undefined}
        onClose={() => go({ file: null })}
        onShare={(i) => setShareItem(i)}
        onVersion={(i) => setVersionItem(i)}
      />
      <UploadDialog open={uploadOpen} onOpenChange={setUploadOpen} parentId={folderId} folderName={folder?.name ?? "My Drive"} />
      <NewFolderDialog open={folderOpen} onOpenChange={setFolderOpen} parentId={folderId} />
      <ShareDialog item={shareItem} onClose={() => setShareItem(null)} />
      <VersionDialog item={versionItem} onClose={() => setVersionItem(null)} />
    </div>
  );
}

function UploadDialog({ open, onOpenChange, parentId, folderName }: { open: boolean; onOpenChange: (o: boolean) => void; parentId: string | null; folderName: string }) {
  const drive = useDrive();
  const [file, setFile] = useState<{ name: string; sizeKb: number } | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(timer.current), []);

  const reset = () => {
    window.clearInterval(timer.current);
    setFile(null);
    setProgress(null);
  };

  const start = () => {
    if (!file) return;
    let p = 0;
    setProgress(0);
    timer.current = window.setInterval(() => {
      p = Math.min(100, p + 12 + Math.round(Math.random() * 10));
      setProgress(p);
      if (p < 100) return;
      window.clearInterval(timer.current);
      window.setTimeout(() => {
        drive.upload(parentId, file.name, file.sizeKb);
        toast.success(`Uploaded ${file.name}`, { description: `to ${folderName}` });
        reset();
        onOpenChange(false);
      }, 250);
    }, 160);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload to {folderName}</DialogTitle>
          <DialogDescription>Simulated: the file stays on your computer. Only its name and size are recorded in the demo.</DialogDescription>
        </DialogHeader>
        <label
          htmlFor="upload-input"
          className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-8 text-center hover:border-foreground/40"
        >
          <Upload className="size-6 text-muted-foreground" />
          <span className="mt-2 text-sm font-medium">{file ? file.name : "Choose a file"}</span>
          <span className="text-xs text-muted-foreground">{file ? formatSize(file.sizeKb) : "Any file type, up to 100 MB"}</span>
          <input
            id="upload-input"
            type="file"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setFile({ name: f.name, sizeKb: Math.max(1, Math.round(f.size / 1024)) });
            }}
          />
        </label>
        {!file && (
          <Button variant="link" className="h-auto justify-start px-0" onClick={() => setFile({ name: "Sprint review notes.docx", sizeKb: 84 })}>
            Or use a sample file
          </Button>
        )}
        {progress !== null && (
          <div aria-live="polite">
            <div className="mb-1.5 flex justify-between text-xs text-muted-foreground"><span>Uploading…</span><span>{progress}%</span></div>
            <Progress value={progress} aria-label="Upload progress" />
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => { reset(); onOpenChange(false); }}>Cancel</Button>
          <Button onClick={start} disabled={!file || progress !== null}><Upload /> Upload</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NewFolderDialog({ open, onOpenChange, parentId }: { open: boolean; onOpenChange: (o: boolean) => void; parentId: string | null }) {
  const drive = useDrive();
  const [name, setName] = useState("");
  return (
    <Dialog open={open} onOpenChange={(o) => { setName(""); onOpenChange(o); }}>
      <DialogContent>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            drive.createFolder(parentId, name.trim());
            toast.success(`Created folder ${name.trim()}`);
            setName("");
            onOpenChange(false);
          }}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle>New folder</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="folder-name">Name</Label>
            <Input id="folder-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sprint reviews" autoFocus />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={!name.trim()}>Create</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
