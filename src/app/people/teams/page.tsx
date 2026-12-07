import type { Metadata } from "next";
import { Suspense } from "react";
import { TeamsView } from "@/components/people/teams-view";
import { ContentSkeleton } from "@/components/shell/skeletons";

export const metadata: Metadata = { title: "Teams" };

// Content renders on the client from the local demo store, so there is no
// server segment for instant-navigation validation to check.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<ContentSkeleton />}>
      <TeamsView />
    </Suspense>
  );
}
