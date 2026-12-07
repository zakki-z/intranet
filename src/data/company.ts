import { dayFromNow, daysFromNow } from "@/lib/dates";
import type { Permission } from "@/lib/permissions";
import type { Announcement, CalendarEvent, NewsItem } from "./types";

export function seedAnnouncements(): Announcement[] {
  return [
    {
      id: "a1", title: "End-of-year leave: book by Friday", authorId: "e03", date: daysFromNow(-1, 10), audience: "all", pinned: true,
      body: "Please request any leave between 22 December and 2 January by this Friday so managers can plan cover. Unused annual leave above five days does not carry over.",
    },
    {
      id: "a2", title: "Oujda office: new meeting rooms open", authorId: "e22", date: daysFromNow(-2, 11), audience: "oujda", pinned: false,
      body: "The two new rooms on the second floor, Atlas and Rif, are now bookable from Google Calendar. Both have Meet hardware and a whiteboard wall.",
    },
    {
      id: "a3", title: "Security: password manager rollout", authorId: "e04", date: daysFromNow(-4, 9), audience: "all", pinned: false,
      body: "Everyone moves to the company password manager by the end of the month. Install it from Self Service, then follow the Information security policy in the knowledge base.",
    },
    {
      id: "a4", title: "Brighton office closed for rewiring", authorId: "e23", date: daysFromNow(-6, 15), audience: "brighton", pinned: false,
      body: "The Brighton office will be closed on Saturday while the electricians replace the comms cabinet. Remote access is unaffected.",
    },
  ];
}

export function seedNews(): NewsItem[] {
  return [
    { id: "n1", title: "Harbourline extends Lumen to their Tanger Med depot", summary: "Phase two adds French and Arabic manuals and brings the Oujda ML team onto the client site for a week.", category: "Clients", date: daysFromNow(-1), href: "/projects/p-lumen" },
    { id: "n2", title: "Meridian case study published", summary: "Rif Mobile cut first-response time by 43% after launch. The write-up is in the Clients folder.", category: "Clients", date: daysFromNow(-3), href: "/projects/p-meridian" },
    { id: "n3", title: "Ember cohort 3 starts this month", summary: "Two interns joined in Oujda and one graduate in Brighton. Say hello and offer to pair.", category: "People", date: daysFromNow(-5), href: "/projects/p-ember" },
    { id: "n4", title: "New Docker base images are live", summary: "Node 24 and Python 3.13 images now ship with a non-root user by default. Update your Dockerfiles before the old tags are removed.", category: "Engineering", date: daysFromNow(-7), href: "/knowledge/docker-standards" },
    { id: "n5", title: "Compass discovery: thank you", summary: "Sixty-two of you answered the intranet survey. The top request was one place to find policies, so that is where we start.", category: "Company", date: daysFromNow(-9), href: "/projects/p-compass" },
  ];
}

export function seedEvents(): CalendarEvent[] {
  return [
    { id: "ev1", title: "All-hands: Q4 review", date: dayFromNow(1), time: "15:00 UK / 15:00 MA", location: "Meet + Brighton studio", kind: "company" },
    { id: "ev2", title: "Lunch and learn: Redis streams in practice", date: dayFromNow(2), time: "12:30", location: "Oujda, Atlas room", kind: "learning" },
    { id: "ev3", title: "Frontend guild", date: dayFromNow(3), time: "16:00", location: "Meet", kind: "learning" },
    { id: "ev4", title: "Brighton winter social", date: dayFromNow(8), time: "18:30", location: "The Lanes, Brighton", kind: "social" },
    { id: "ev5", title: "Oujda team dinner", date: dayFromNow(9), time: "20:00", location: "Oujda city centre", kind: "social" },
    { id: "ev6", title: "UK bank holiday", date: dayFromNow(29), time: "All day", location: "Brighton", kind: "holiday" },
    { id: "ev7", title: "Ember mid-programme reviews", date: dayFromNow(45), time: "10:00", location: "Both studios", kind: "company" },
  ];
}

export const QUICK_LINKS: { label: string; href: string; description: string; permission: Permission }[] = [
  { label: "Book leave", href: "/hr/leave", description: "Request time off", permission: "hr.view" },
  { label: "Report an issue", href: "/support?new=incident", description: "IT and facilities", permission: "support.view" },
  { label: "Engineering standards", href: "/knowledge?category=standards", description: "How we build", permission: "knowledge.view" },
  { label: "Org chart", href: "/people/org-chart", description: "Who reports to whom", permission: "people.view" },
  { label: "Company drive", href: "/documents", description: "Shared folders", permission: "documents.view" },
  { label: "Ask the assistant", href: "/assistant", description: "Search everything", permission: "assistant.use" },
];
