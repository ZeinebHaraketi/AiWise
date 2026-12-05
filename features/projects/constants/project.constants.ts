
import type {
  ProjectCategory,
  ProjectPriority,
  ProjectStatus,
} from "@/features/projects/types/project.types";

export const projectStatuses: ProjectStatus[] = [
  "Draft",
  "Planned",
  "In Progress",
  "On Hold",
  "Completed",
  "Archived",
];

export const projectPriorities: ProjectPriority[] = [
  "Low",
  "Medium",
  "High",
  "Critical",
];

export const projectCategories: ProjectCategory[] = [
  "AI & Machine Learning",
  "Data Science & Analytics",
  "Web Development",
  "Mobile Development",
  "Cybersecurity",
  "Research",
  "Design",
  "Business & Productivity",
  "General",
];

export const statusStyles: Record<ProjectStatus, string> = {
  Draft: "bg-slate-500/10 text-slate-300 border-slate-500/20",
  Planned: "bg-sky-500/10 text-sky-300 border-sky-500/20",
  "In Progress": "bg-purple-500/10 text-purple-300 border-purple-500/20",
  "On Hold": "bg-amber-500/10 text-amber-300 border-amber-500/20",
  Completed: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  Archived: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
};


export const priorityStyles: Record<ProjectPriority, string> = {
  Low: "bg-slate-500/10 text-slate-300 border-slate-500/20",
  Medium: "bg-sky-500/10 text-sky-300 border-sky-500/20",
  High: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  Critical: "bg-red-500/10 text-red-300 border-red-500/20",
};