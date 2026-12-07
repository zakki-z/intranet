import { DashboardView } from "@/components/dashboard/dashboard-view";

// Content renders on the client from the local demo store, so there is no
// server segment for instant-navigation validation to check.
export const instant = false;

export default function Page() {
  return <DashboardView />;
}
