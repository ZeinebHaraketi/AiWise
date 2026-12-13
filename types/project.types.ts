export type ProjectStatus =
  | "Draft"
  | "Planned"
  | "In Progress"
  | "On Hold"
  | "Completed"
  | "Archived";

export type ProjectPriority =
  | "Low"
  | "Medium"
  | "High"
  | "Critical";

export type ProjectCategory =
  | "AI & Machine Learning"
  | "Data Science & Analytics"
  | "Web Development"
  | "Mobile Development"
  | "Cybersecurity"
  | "Research"
  | "Design"
  | "Business & Productivity"
  | "General";

export type Project = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  goal: string | null;
  startDate: string | null;
  dueDate: string | null;
  tags: string[];
  techStack: string[];
  githubUrl: string | null;
  demoUrl: string | null;
  updatedAt: string;
  progress: number;
};

export type ProjectInput = {
  name: string;
  description: string;
  goal: string;
  category: ProjectCategory;
  status: ProjectStatus;
  priority: ProjectPriority;
  startDate: string;
  dueDate: string;
  tags: string[];
  techStack: string[];
  githubUrl: string;
  demoUrl: string;
  progress?: number;
};