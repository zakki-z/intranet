import { cn } from "@/lib/utils";

/** The penrose wordmark: bold "pen", light "rose", always lowercase. */
export function Wordmark({ className, suffix }: { className?: string; suffix?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-1.5 tracking-tight", className)}>
      <span className="sr-only">penrose{suffix ? ` ${suffix}` : ""}</span>
      <span aria-hidden>
        <span className="font-bold">pen</span>
        <span className="font-light">rose</span>
      </span>
      {suffix && (
        <span aria-hidden className="text-[0.7em] font-light opacity-60">
          {suffix}
        </span>
      )}
    </span>
  );
}
