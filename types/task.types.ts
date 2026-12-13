
export type TaskStatus =
  | "Todo"
  | "In Progress"
  | "In Review"
  | "Done"
  | "Cancelled";

export type TaskPriority =
  | "Low"
  | "Medium"
  | "High"
  | "Critical";

export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  completedAt: string | null;
  position: number;
  projectId: string;
  milestoneId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskInput = {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  projectId: string;
  milestoneId: string | null;
  position: number;
};
