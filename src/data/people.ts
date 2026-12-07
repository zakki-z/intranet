import { dayFromNow } from "@/lib/dates";
import type { Department, Employee, Team } from "./types";

export function seedDepartments(): Department[] {
  return [
    { id: "d-lead", name: "Leadership", description: "Company direction, strategy and client relationships.", headId: "e01" },
    { id: "d-eng", name: "Engineering", description: "Product engineering, platform and quality across both studios.", headId: "e05" },
    { id: "d-ai", name: "AI & Data", description: "Applied machine learning, data platforms and model evaluation.", headId: "e12" },
    { id: "d-prod", name: "Product & Design", description: "Discovery, product management, design and user research.", headId: "e17" },
    { id: "d-people", name: "People & Culture", description: "Hiring, onboarding, wellbeing and employee experience.", headId: "e03" },
    { id: "d-ops", name: "Operations & IT", description: "Finance, workplace, IT systems and security.", headId: "e24" },
  ];
}

type Seed = Omit<Employee, "email" | "startDate" | "status"> & { startedDaysAgo: number; status?: Employee["status"] };

const people: Seed[] = [
  {
    id: "e01", firstName: "Oliver", lastName: "Hartley", title: "Chief Executive Officer", departmentId: "d-lead", managerId: null,
    role: "manager", location: "brighton", phone: "+44 1273 555 101", startedDaysAgo: 1460,
    bio: "Co-founded Penrose after a decade leading delivery teams in fintech. Spends most weeks with clients and the rest arguing about naming.",
    skills: ["Strategy", "Client partnerships", "Fundraising"], languages: ["English", "French"],
  },
  {
    id: "e02", firstName: "Karim", lastName: "El Idrissi", title: "Chief Technology Officer", departmentId: "d-lead", managerId: "e01",
    role: "manager", location: "oujda", phone: "+212 536 555 102", startedDaysAgo: 1440,
    bio: "Co-founder. Set up the Oujda studio and owns the technical direction across both sites. Still reviews pull requests on Fridays.",
    skills: ["Distributed systems", "Architecture", "Go", "Hiring"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e03", firstName: "Hannah", lastName: "Whitfield", title: "Head of People & Culture", departmentId: "d-people", managerId: "e01",
    role: "hr", location: "brighton", phone: "+44 1273 555 103", startedDaysAgo: 1100,
    bio: "Runs hiring, onboarding and wellbeing for both studios. Built the leave and review processes from scratch.",
    skills: ["Employment law (UK)", "Onboarding", "Coaching"], languages: ["English"],
  },
  {
    id: "e04", firstName: "Youssef", lastName: "Amrani", title: "IT & Systems Lead", departmentId: "d-ops", managerId: "e24",
    role: "admin", location: "oujda", phone: "+212 536 555 104", startedDaysAgo: 980,
    bio: "Looks after identity, devices, networks and the internal tools both studios rely on. Admin for this intranet.",
    skills: ["Identity & access", "Networking", "Google Workspace", "Security"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e05", firstName: "Daniel", lastName: "Okafor", title: "Engineering Manager", departmentId: "d-eng", managerId: "e02",
    role: "manager", location: "brighton", phone: "+44 1273 555 105", startedDaysAgo: 900,
    bio: "Manages the product engineering group across Brighton and Oujda. Cares a lot about clear tickets and calm releases.",
    skills: ["Engineering management", "TypeScript", "Delivery"], languages: ["English", "Yoruba"],
  },
  {
    id: "e06", firstName: "Imane", lastName: "Chraibi", title: "Software Engineer", departmentId: "d-eng", managerId: "e05",
    role: "employee", location: "oujda", phone: "+212 536 555 106", startedDaysAgo: 420,
    bio: "Full-stack engineer on Lumen. Enjoys turning vague requirements into small, shippable pieces.",
    skills: ["TypeScript", "React", "Node.js", "PostgreSQL"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e07", firstName: "Rayan", lastName: "Ziani", title: "Software Engineering Intern", departmentId: "d-eng", managerId: "e05",
    role: "intern", location: "oujda", phone: "+212 536 555 107", startedDaysAgo: 12, status: "onboarding",
    bio: "Final-year computer science student at Université Mohammed Premier, joining the Ember internship cohort.",
    skills: ["Python", "Java", "SQL"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e08", firstName: "Sofia", lastName: "Marsh", title: "Senior Software Engineer", departmentId: "d-eng", managerId: "e05",
    role: "employee", location: "brighton", phone: "+44 1273 555 108", startedDaysAgo: 760,
    bio: "Tech lead for Kestrel. Previously built field-service apps for utilities. Runs the frontend guild.",
    skills: ["React Native", "TypeScript", "Accessibility", "Testing"], languages: ["English", "Spanish"],
  },
  {
    id: "e09", firstName: "Mehdi", lastName: "Lahlou", title: "Senior Backend Engineer", departmentId: "d-eng", managerId: "e05",
    role: "employee", location: "oujda", phone: "+212 536 555 109", startedDaysAgo: 820,
    bio: "Owns the shared platform services and the Redis cluster. Will happily explain backpressure to anyone who asks.",
    skills: ["Go", "Redis", "Kafka", "PostgreSQL"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e10", firstName: "Tom", lastName: "Ashworth", title: "DevOps Engineer", departmentId: "d-eng", managerId: "e05",
    role: "employee", location: "brighton", phone: "+44 1273 555 110", startedDaysAgo: 610,
    bio: "Keeps CI fast and deployments boring. Maintains the Docker base images and the Terraform modules.",
    skills: ["Docker", "Kubernetes", "Terraform", "GitHub Actions"], languages: ["English"],
  },
  {
    id: "e11", firstName: "Salma", lastName: "Ouazzani", title: "Frontend Engineer", departmentId: "d-eng", managerId: "e05",
    role: "employee", location: "oujda", phone: "+212 536 555 111", startedDaysAgo: 350,
    bio: "Works on design systems and data-heavy interfaces. Co-organises the Oujda tech meetup.",
    skills: ["React", "CSS", "Design systems", "Next.js"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e12", firstName: "Priya", lastName: "Raman", title: "Head of AI & Data", departmentId: "d-ai", managerId: "e02",
    role: "manager", location: "brighton", phone: "+44 1273 555 112", startedDaysAgo: 700,
    bio: "Leads applied ML and data engineering. Previously ran an NLP research group. Strong opinions on evaluation sets.",
    skills: ["NLP", "LLM evaluation", "Python", "Team leadership"], languages: ["English", "Tamil"],
  },
  {
    id: "e13", firstName: "Anas", lastName: "Berrada", title: "Machine Learning Engineer", departmentId: "d-ai", managerId: "e12",
    role: "employee", location: "oujda", phone: "+212 536 555 113", startedDaysAgo: 540,
    bio: "Builds retrieval pipelines and fine-tuning jobs for Lumen and Meridian.",
    skills: ["PyTorch", "Retrieval", "Vector databases", "Python"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e14", firstName: "Lucy", lastName: "Fenwick", title: "Data Engineer", departmentId: "d-ai", managerId: "e12",
    role: "employee", location: "brighton", phone: "+44 1273 555 114", startedDaysAgo: 480,
    bio: "Designs the pipelines behind Atlas. Fond of dbt, tidy schemas and well-named columns.",
    skills: ["dbt", "Kafka", "SQL", "Airflow"], languages: ["English"],
  },
  {
    id: "e15", firstName: "Hamza", lastName: "Tazi", title: "AI Research Engineer", departmentId: "d-ai", managerId: "e12",
    role: "employee", location: "oujda", phone: "+212 536 555 115", startedDaysAgo: 300,
    bio: "Works on multilingual models for Darija, French and English. Maintains the internal evaluation harness.",
    skills: ["Multilingual NLP", "Evaluation", "Python", "JAX"], languages: ["Arabic", "Darija", "French", "English"],
  },
  {
    id: "e16", firstName: "Nour", lastName: "El Fassi", title: "Data Science Intern", departmentId: "d-ai", managerId: "e12",
    role: "intern", location: "oujda", phone: "+212 536 555 116", startedDaysAgo: 40,
    bio: "Master's student in data science, working on evaluation dashboards for Meridian.",
    skills: ["Python", "pandas", "Statistics"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e17", firstName: "James", lastName: "Cartwright", title: "Head of Product", departmentId: "d-prod", managerId: "e01",
    role: "manager", location: "brighton", phone: "+44 1273 555 117", startedDaysAgo: 820,
    bio: "Runs discovery and roadmaps for client work and internal tools. Owns the Compass roadmap.",
    skills: ["Product strategy", "Discovery", "Roadmapping"], languages: ["English"],
  },
  {
    id: "e18", firstName: "Leila", lastName: "Bouzidi", title: "Product Designer", departmentId: "d-prod", managerId: "e17",
    role: "employee", location: "oujda", phone: "+212 536 555 118", startedDaysAgo: 460,
    bio: "Designs Kestrel and the Penrose design system. Prototypes in code when Figma is not enough.",
    skills: ["Interaction design", "Prototyping", "Design systems"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e19", firstName: "Ben", lastName: "Holloway", title: "Product Manager", departmentId: "d-prod", managerId: "e17",
    role: "employee", location: "brighton", phone: "+44 1273 555 119", startedDaysAgo: 390,
    bio: "Product manager for Lumen and Atlas. Writes the release notes everyone actually reads.",
    skills: ["Product management", "Analytics", "Stakeholder management"], languages: ["English"],
  },
  {
    id: "e20", firstName: "Zineb", lastName: "Kettani", title: "UX Researcher", departmentId: "d-prod", managerId: "e17",
    role: "employee", location: "oujda", phone: "+212 536 555 120", startedDaysAgo: 260,
    bio: "Runs interviews and usability tests across Morocco and the UK. Keeps the research repository tidy.",
    skills: ["User research", "Usability testing", "Synthesis"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e21", firstName: "Grace", lastName: "Mensah", title: "People Partner", departmentId: "d-people", managerId: "e03",
    role: "hr", location: "brighton", phone: "+44 1273 555 121", startedDaysAgo: 330,
    bio: "First point of contact for Brighton staff on leave, benefits and wellbeing.",
    skills: ["Employee relations", "Benefits", "Payroll (UK)"], languages: ["English", "Twi"],
  },
  {
    id: "e22", firstName: "Othmane", lastName: "Alaoui", title: "HR & Office Coordinator", departmentId: "d-people", managerId: "e03",
    role: "hr", location: "oujda", phone: "+212 536 555 122", startedDaysAgo: 510,
    bio: "Runs the Oujda office, CNSS paperwork and the intern programme logistics.",
    skills: ["Payroll (Morocco)", "Office management", "Onboarding"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e23", firstName: "Charlie", lastName: "Dawson", title: "IT Support Engineer", departmentId: "d-ops", managerId: "e04",
    role: "employee", location: "brighton", phone: "+44 1273 555 123", startedDaysAgo: 280,
    bio: "Handles laptops, accounts and the Brighton office network. Fastest ticket closer in the company.",
    skills: ["macOS fleet", "Networking", "Support"], languages: ["English"],
  },
  {
    id: "e24", firstName: "Fatima Zahra", lastName: "Idrissi", title: "Finance & Operations Manager", departmentId: "d-ops", managerId: "e01",
    role: "manager", location: "oujda", phone: "+212 536 555 124", startedDaysAgo: 1000,
    bio: "Runs finance, vendors and operations across both entities. Approves every purchase order, cheerfully.",
    skills: ["Finance", "Vendor management", "Compliance"], languages: ["Arabic", "French", "English"],
  },
  {
    id: "e25", firstName: "Ethan", lastName: "Clarke", title: "QA Engineer", departmentId: "d-eng", managerId: "e05",
    role: "employee", location: "brighton", phone: "+44 1273 555 125", startedDaysAgo: 5, status: "onboarding",
    bio: "Joined to build the automated test strategy for Kestrel and Lumen.",
    skills: ["Playwright", "Test strategy", "TypeScript"], languages: ["English"],
  },
];

function email(p: Pick<Employee, "firstName" | "lastName">): string {
  const first = p.firstName.toLowerCase().split(" ")[0];
  const last = p.lastName.toLowerCase().replace(/\s+/g, "");
  return `${first}.${last}@penrose.dev`;
}

export function seedEmployees(): Employee[] {
  return people.map(({ startedDaysAgo, status, ...p }) => ({
    ...p,
    email: email(p),
    startDate: dayFromNow(-startedDaysAgo),
    status: status ?? "active",
  }));
}

export function seedTeams(): Team[] {
  return [
    { id: "t-product", name: "Product Engineering", description: "Builds client-facing web and mobile products.", leadId: "e08", memberIds: ["e08", "e06", "e11", "e25", "e07"] },
    { id: "t-platform", name: "Platform", description: "Shared services, infrastructure, CI and developer tooling.", leadId: "e09", memberIds: ["e09", "e10"] },
    { id: "t-ml", name: "Applied ML", description: "Retrieval, fine-tuning and evaluation for client models.", leadId: "e13", memberIds: ["e13", "e15", "e16", "e12"] },
    { id: "t-data", name: "Data Platform", description: "Pipelines, warehousing and analytics engineering.", leadId: "e14", memberIds: ["e14", "e13"] },
    { id: "t-design", name: "Design & Research", description: "Product design, research and the Penrose design system.", leadId: "e18", memberIds: ["e18", "e20", "e19", "e17"] },
    { id: "t-people", name: "People Ops", description: "Hiring, onboarding and employee experience in both studios.", leadId: "e03", memberIds: ["e03", "e21", "e22"] },
    { id: "t-it", name: "IT & Workplace", description: "Devices, accounts, networks and the offices.", leadId: "e04", memberIds: ["e04", "e23", "e24"] },
  ];
}

export const LOCATION_LABEL: Record<Employee["location"], string> = {
  brighton: "Brighton, UK",
  oujda: "Oujda, Morocco",
};

export const LOCATION_TZ: Record<Employee["location"], string> = {
  brighton: "Europe/London",
  oujda: "Africa/Casablanca",
};
