export type TimelineScale = "day" | "week" | "month";

export type TimelinePeriod = {
  start: Date;
  end: Date;
  label: string;
};

export type TimelineItemType = "task" | "milestone";

export type TimelineItemStatus =
  | "Todo"
  | "In Progress"
  | "In Review"
  | "Done"
  | "Cancelled"
  | "Pending"
  | "Completed";

export type TimelineItem = {
  id: string;
  title: string;
  type: TimelineItemType;
  status: TimelineItemStatus;
  dueDate: Date;
};