
import type { MilestoneStatus } from "@/features/projects/types/milestone.types";

export const milestoneStatuses: MilestoneStatus[] = [
  "Pending",
  "In Progress",
  "Completed",
];

export const milestoneStatusStyles: Record<MilestoneStatus, string> = {
  Pending: "bg-slate-500/10 text-slate-300 border-slate-500/20",
  "In Progress": "bg-purple-500/10 text-purple-300 border-purple-500/20",
  Completed: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
};
