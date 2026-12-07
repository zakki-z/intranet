import { Skeleton } from "@/components/ui/skeleton";
import { Wordmark } from "@/components/common/wordmark";

export function ContentSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  );
}

/** Rendered on the server and during hydration, before saved state loads. */
export function ShellSkeleton() {
  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
        <div className="flex h-14 items-center px-5">
          <Wordmark className="text-xl" suffix="intranet" />
        </div>
        <div className="space-y-2 px-3 py-4">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className="h-9 rounded-md bg-sidebar-accent" />
          ))}
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center gap-3 border-b px-4 sm:px-6">
          <span className="text-lg lg:hidden">
            <Wordmark />
          </span>
          <Skeleton className="h-9 w-72 max-sm:hidden" />
          <Skeleton className="ml-auto size-8 rounded-full" />
        </div>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <ContentSkeleton />
        </main>
      </div>
    </div>
  );
}
