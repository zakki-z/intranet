import { daysFromNow } from "@/lib/dates";
import type { Notification, Ticket, TicketComment } from "./types";

export const TICKET_CATEGORIES = {
  incident: ["Laptop or device", "Network and Wi-Fi", "Accounts and access", "Security", "Developer tooling", "Infrastructure", "Office and facilities"],
  request: ["Accounts and access", "Software licence", "Developer tooling", "Infrastructure", "Office and facilities"],
  equipment: ["Laptop", "Monitor", "Keyboard and mouse", "Headset", "Phone", "Other hardware"],
} as const;

let commentSeq = 0;
const c = (authorId: string, daysAgo: number, hour: number, body: string, internal = false): TicketComment => {
  commentSeq += 1;
  return { id: `c${commentSeq}`, authorId, body, at: daysFromNow(-daysAgo, hour), internal };
};

export function seedTickets(): Ticket[] {
  commentSeq = 0;
  const t = (
    number: number, kind: Ticket["kind"], title: string, description: string, category: string, priority: Ticket["priority"],
    status: Ticket["status"], requesterId: string, assigneeId: string | null, createdDaysAgo: number, comments: TicketComment[] = [],
  ): Ticket => ({
    id: `tkt-${number}`, number, kind, title, description, category, priority, status, requesterId, assigneeId,
    createdAt: daysFromNow(-createdDaysAgo, 9), updatedAt: comments.at(-1)?.at ?? daysFromNow(-createdDaysAgo, 9), comments,
  });
  return [
    t(1042, "incident", "VPN drops every 20 minutes", "Since yesterday the VPN disconnects roughly every 20 minutes when I am on the Oujda office Wi-Fi. At home it is fine.", "Network and Wi-Fi", "high", "in-progress", "e06", "e04", 1, [
      c("e04", 1, 11, "Thanks Imane. Can you tell me which access point you are nearest to? The label is on the ceiling unit."),
      c("e06", 1, 12, "It is AP-2F-03, near the Atlas room."),
      c("e04", 0, 9, "That AP has a firmware issue. I have scheduled an update for tonight at 20:00.", false),
      c("e04", 0, 9, "Vendor ticket opened: firmware 7.2.1 has a known roaming bug.", true),
    ]),
    t(1043, "equipment", "Second monitor for home office", "I would like a second 27-inch monitor for my home setup. Manager approved in our one-to-one.", "Monitor", "low", "waiting", "e06", "e04", 6, [
      c("e04", 5, 10, "Approved. The Oujda supplier is out of stock until next week, I will update you."),
    ]),
    t(1044, "request", "GitHub access to the Atlas repository", "I need read access to penrose/atlas to review the event schema.", "Accounts and access", "medium", "open", "e07", null, 0),
    t(1045, "incident", "Laptop fan is very loud during builds", "The fan runs at full speed when Docker builds the Lumen image. It gets very hot.", "Laptop or device", "medium", "open", "e07", null, 1, [
      c("e07", 1, 15, "It happens with other projects too."),
    ]),
    t(1046, "incident", "Staging Redis memory alert", "The staging Redis cluster hit 92% memory twice today. Atlas load tests are running.", "Infrastructure", "urgent", "in-progress", "e09", "e10", 0, [
      c("e10", 0, 10, "Looking now. Several keys under atl:debug have no TTL."),
      c("e09", 0, 11, "Those are mine from the load test. Deleting them and adding TTLs."),
    ]),
    t(1047, "equipment", "Laptop for new QA engineer", "Ethan Clarke starts in Brighton. Standard engineering kit please.", "Laptop", "high", "resolved", "e05", "e23", 9, [
      c("e23", 8, 14, "Ordered. Arriving Thursday."),
      c("e23", 5, 9, "Set up and handed over to Ethan on his first day."),
    ]),
    t(1048, "request", "Figma licence for UX research", "Zineb needs an editor seat for the Kestrel research boards.", "Software licence", "low", "resolved", "e17", "e04", 14, [
      c("e04", 13, 10, "Seat assigned."),
    ]),
    t(1049, "incident", "Meeting room screen not working (Brighton)", "The screen in the Lanes room shows no signal from any laptop.", "Office and facilities", "medium", "open", "e19", null, 0),
    t(1050, "incident", "Phishing email pretending to be payroll", "I received an email asking me to confirm bank details for payroll. Did not click anything.", "Security", "high", "resolved", "e11", "e04", 3, [
      c("e04", 3, 11, "Thank you for reporting. Blocked the sender domain and warned everyone."),
    ]),
    t(1051, "request", "Increase CI runner capacity", "Builds are queueing for 10+ minutes in the afternoon.", "Developer tooling", "medium", "in-progress", "e08", "e10", 4, [
      c("e10", 3, 16, "Adding two more runners this week."),
    ]),
    t(1052, "equipment", "Noise-cancelling headset", "Mine broke. Standard model is fine.", "Headset", "low", "closed", "e13", "e04", 20, [
      c("e04", 18, 10, "Delivered."),
    ]),
    t(1053, "request", "Shared drive folder for Ember cohort 3", "Please create a folder for the cohort with edit access for the interns.", "Accounts and access", "low", "open", "e22", null, 2),
  ];
}

export function seedNotifications(): Notification[] {
  const n = (id: string, userId: string, title: string, body: string, href: string, hoursAgo: number, read = false): Notification => ({
    id, userId, title, body, href, read, at: new Date(Date.parse(daysFromNow(0, 12)) - hoursAgo * 3_600_000).toISOString(),
  });
  return [
    n("nt01", "e06", "Youssef replied on your ticket", "That AP has a firmware issue. I have scheduled an update…", "/support/tkt-1042", 3),
    n("nt02", "e06", "New task from Ben Holloway", "Fix citation links in Lumen answer cards", "/", 20),
    n("nt03", "e06", "Leave approved", "Your sick leave was approved by Daniel Okafor.", "/hr/leave", 70, true),
    n("nt04", "e05", "4 leave requests to review", "Sofia, Mehdi, Rayan and Imane are waiting for a decision.", "/hr/leave", 2),
    n("nt05", "e05", "Atlas is at risk", "The vendor API migration milestone is overdue.", "/projects/p-atlas", 26),
    n("nt06", "e04", "Urgent ticket: Staging Redis memory alert", "Raised by Mehdi Lahlou.", "/support/tkt-1046", 1),
    n("nt07", "e04", "3 unassigned tickets", "New requests are waiting for triage.", "/support", 5),
    n("nt08", "e03", "Ethan Clarke started this week", "4 of 10 onboarding steps are done.", "/hr/onboarding", 30),
    n("nt09", "e03", "6 pending leave requests", "Across Engineering, AI & Data and Product.", "/hr/leave", 6),
    n("nt10", "e07", "Welcome to Penrose, Rayan", "Start with Penrose Onboarding Essentials in the Academy.", "/academy/onboarding-essentials", 200, true),
    n("nt11", "e07", "Task from Daniel Okafor", "Set up local Docker environment", "/", 18),
    n("nt12", "e07", "Lesson reminder", "You are halfway through Onboarding Essentials.", "/academy/onboarding-essentials", 4),
  ];
}
