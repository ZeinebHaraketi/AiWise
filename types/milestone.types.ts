
export type MilestoneStatus =
  | "Pending"
  | "In Progress"
  | "Completed";

export type Milestone = {
  id: string;
  title: string;
  description: string | null;
  status: MilestoneStatus;
  dueDate: string | null;
  position: number;
  projectId: string;
  createdAt: string;
  updatedAt: string;
};

export type MilestoneInput = {
  title: string;
  description: string;
  status: MilestoneStatus;
  dueDate: string;
  projectId: string;
  position: number;
};
