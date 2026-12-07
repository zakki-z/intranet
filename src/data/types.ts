// Every entity in the mock. IDs are stable strings and cross-referenced.
// Dates are ISO strings: full timestamps, or `YYYY-MM-DD` for calendar days.

export type Role = "admin" | "hr" | "manager" | "employee" | "intern";
export type Location = "brighton" | "oujda";
export type EmployeeStatus = "active" | "onboarding" | "suspended";

export interface Department {
  id: string;
  name: string;
  description: string;
  headId: string;
}

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  title: string;
  departmentId: string;
  managerId: string | null;
  role: Role;
  location: Location;
  email: string;
  phone: string;
  startDate: string;
  status: EmployeeStatus;
  bio: string;
  skills: string[];
  languages: string[];
}

export interface Team {
  id: string;
  name: string;
  description: string;
  leadId: string;
  memberIds: string[];
}

export type ProjectStatus = "planning" | "active" | "at-risk" | "on-hold" | "completed";

export interface Milestone {
  id: string;
  title: string;
  due: string;
  done: boolean;
}

export interface Allocation {
  employeeId: string;
  role: string;
  percent: number;
}

export interface ProjectResource {
  label: string;
  kind: "doc" | "article" | "repo" | "board";
  href: string;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  client: string;
  summary: string;
  description: string;
  status: ProjectStatus;
  ownerId: string;
  startDate: string;
  endDate: string;
  progress: number;
  confidential: boolean;
  budget: string;
  objectives: string[];
  milestones: Milestone[];
  allocation: Allocation[];
  resources: ProjectResource[];
  tags: string[];
}

export type Priority = "low" | "medium" | "high" | "urgent";

export interface Task {
  id: string;
  title: string;
  assigneeId: string;
  createdById: string;
  projectId: string | null;
  due: string;
  done: boolean;
  priority: Priority;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  authorId: string;
  date: string;
  audience: "all" | Location;
  pinned: boolean;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: "Company" | "Clients" | "Engineering" | "People";
  date: string;
  href: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  kind: "social" | "learning" | "company" | "holiday";
}

// Academy
export type Level = "beginner" | "intermediate" | "advanced";

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  kind: "reading" | "video" | "lab";
  body: string;
}

export interface Assignment {
  id: string;
  title: string;
  brief: string;
  dueInDays: number;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Programme {
  id: string;
  title: string;
  summary: string;
  level: Level;
  topics: string[];
  weeks: number;
  ownerId: string;
  required: boolean;
  audience: Role[];
  lessons: Lesson[];
  assignments: Assignment[];
  quiz: { passMark: number; questions: QuizQuestion[] };
}

export interface Resource {
  id: string;
  title: string;
  kind: "article" | "book" | "video";
  topic: string;
  author: string;
  minutes: number;
  level: Level;
  summary: string;
}

export interface QuizAttempt {
  at: string;
  score: number;
  passed: boolean;
}

export interface Enrolment {
  programmeId: string;
  employeeId: string;
  enrolledAt: string;
  completedLessonIds: string[];
  submittedAssignmentIds: string[];
  quizAttempts: QuizAttempt[];
}

export interface GeneratedAssignment {
  id: string;
  employeeId: string;
  topic: string;
  level: Level;
  title: string;
  brief: string;
  tasks: string[];
  acceptance: string[];
  createdAt: string;
}

// Knowledge base
export interface KbCategory {
  id: string;
  name: string;
  description: string;
}

export interface KbArticle {
  slug: string;
  title: string;
  categoryId: string;
  authorId: string;
  updatedAt: string;
  tags: string[];
  summary: string;
  restricted: boolean;
  body: string;
}

// Documents (simulated Drive)
export type FileType = "folder" | "doc" | "sheet" | "slides" | "pdf" | "image" | "zip";

export interface DriveVersion {
  version: number;
  at: string;
  byId: string;
  note: string;
}

export interface DriveShare {
  employeeId: string;
  access: "view" | "edit";
}

export interface DriveItem {
  id: string;
  parentId: string | null;
  name: string;
  type: FileType;
  sizeKb: number;
  ownerId: string;
  modifiedAt: string;
  restricted: boolean;
  versions: DriveVersion[];
  shares: DriveShare[];
}

// HR
export type LeaveType = "annual" | "sick" | "unpaid" | "compassionate";
export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: LeaveType;
  start: string;
  end: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  createdAt: string;
  decidedById: string | null;
  decidedAt: string | null;
  decisionNote: string;
}

export type AttendanceStatus = "office" | "remote" | "leave" | "absent";

export interface AttendanceRecord {
  employeeId: string;
  date: string;
  status: AttendanceStatus;
  clockIn: string | null;
  clockOut: string | null;
}

export interface OnboardingItem {
  id: string;
  title: string;
  owner: "hr" | "it" | "manager" | "employee";
  dueInDays: number;
  done: boolean;
}

export interface OnboardingChecklist {
  employeeId: string;
  buddyId: string;
  items: OnboardingItem[];
}

export interface EmployeeDocument {
  id: string;
  employeeId: string;
  title: string;
  kind: "contract" | "payslip" | "letter" | "certificate" | "policy";
  date: string;
  sizeKb: number;
}

// Support
export type TicketKind = "incident" | "request" | "equipment";
export type TicketStatus = "open" | "in-progress" | "waiting" | "resolved" | "closed";

export interface TicketComment {
  id: string;
  authorId: string;
  body: string;
  at: string;
  internal: boolean;
}

export interface Ticket {
  id: string;
  number: number;
  kind: TicketKind;
  title: string;
  description: string;
  category: string;
  priority: Priority;
  status: TicketStatus;
  requesterId: string;
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
  comments: TicketComment[];
}

// Platform
export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  href: string;
  at: string;
  read: boolean;
}

export interface AuditEntry {
  id: string;
  at: string;
  actorId: string;
  action: string;
  target: string;
}
