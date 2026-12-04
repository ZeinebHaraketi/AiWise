
import type {
  TaskPriority,
  TaskStatus,
} from "@/features/projects/types/task.types";

export const taskStatuses: TaskStatus[] = [
  "Todo",
  "In Progress",
  "In Review",
  "Done",
  "Cancelled",
];

export const taskPriorities: TaskPriority[] = [
  "Low",
  "Medium",
  "High",
  "Critical",
];

export const taskStatusStyles: Record<TaskStatus, string> = {
  Todo: "bg-slate-500/10 text-slate-300 border-slate-500/20",
  "In Progress": "bg-purple-500/10 text-purple-300 border-purple-500/20",
  "In Review": "bg-sky-500/10 text-sky-300 border-sky-500/20",
  Done: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  Cancelled: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
};

export const taskPriorityStyles: Record<TaskPriority, string> = {
  Low: "bg-slate-500/10 text-slate-300 border-slate-500/20",
  Medium: "bg-sky-500/10 text-sky-300 border-sky-500/20",
  High: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  Critical: "bg-rose-500/10 text-rose-300 border-rose-500/20",
};
