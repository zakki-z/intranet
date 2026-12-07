import { File, FileArchive, FileImage, FileSpreadsheet, FileText, Folder, Presentation, type LucideIcon } from "lucide-react";
import type { FileType } from "@/data/types";
import { cn } from "@/lib/utils";

const ICON: Record<FileType, LucideIcon> = {
  folder: Folder,
  doc: FileText,
  sheet: FileSpreadsheet,
  slides: Presentation,
  pdf: File,
  image: FileImage,
  zip: FileArchive,
};

export const TYPE_LABEL: Record<FileType, string> = {
  folder: "Folder",
  doc: "Document",
  sheet: "Spreadsheet",
  slides: "Presentation",
  pdf: "PDF",
  image: "Image",
  zip: "Archive",
};

export function FileIcon({ type, className }: { type: FileType; className?: string }) {
  const Icon = ICON[type];
  return <Icon className={cn("size-5 shrink-0", type === "folder" ? "fill-muted-foreground/15" : "", className)} aria-hidden />;
}
