import type {
  TimelinePeriod,
  TimelineScale,
  TimelineItem,
} from "@/types/timeline.types";
import type { Task } from "@/types/task.types";
import type { Milestone } from "@/types/milestone.types";

export function getTimelineScale(
  startDate: Date,
  endDate: Date,
): TimelineScale {
  const durationInDays =
    (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);

  if (durationInDays <= 14) {
    return "day";
  }

  if (durationInDays <= 90) {
    return "week";
  }

  return "month";
}

export function generateTimelinePeriods(
  startDate: Date,
  endDate: Date,
  scale: TimelineScale,
): TimelinePeriod[] {
  const periods: TimelinePeriod[] = [];
  const current = new Date(startDate);

  if (scale === "week") {
    const day = current.getDay();
    const diff = day === 0 ? -6 : 1 - day;

    current.setDate(current.getDate() + diff);
    current.setHours(0, 0, 0, 0);
  }
  while (current <= endDate) {
    const periodStart = new Date(current);
    const periodEnd = new Date(current);

    if (scale === "day") {
      periodEnd.setHours(23, 59, 59, 999);
      current.setDate(current.getDate() + 1);
    } else if (scale === "week") {
      periodEnd.setDate(periodEnd.getDate() + 6);
      periodEnd.setHours(23, 59, 59, 999);
      current.setDate(current.getDate() + 7);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1, 0);
      periodEnd.setHours(23, 59, 59, 999);
      current.setMonth(current.getMonth() + 1, 1);
    }

    periods.push({
      start: periodStart,
      end: periodEnd > endDate ? new Date(endDate) : periodEnd,
      label:
        scale === "day"
          ? periodStart.toLocaleDateString("en", {
              day: "numeric",
              month: "short",
            })
          : scale === "week"
            ? `Week ${getWeekNumber(periodStart)}`
            : periodStart.toLocaleDateString("en", {
                month: "short",
                year: "numeric",
              }),
    });
  }

  return periods;
}

function getWeekNumber(date: Date): number {
  const target = new Date(date);

  target.setHours(0, 0, 0, 0);
  target.setDate(target.getDate() + 3 - ((target.getDay() + 6) % 7));

  const firstThursday = new Date(target.getFullYear(), 0, 4);

  firstThursday.setDate(
    firstThursday.getDate() + 3 - ((firstThursday.getDay() + 6) % 7),
  );

  return (
    1 +
    Math.round(
      (target.getTime() - firstThursday.getTime()) / (7 * 24 * 60 * 60 * 1000),
    )
  );
}

export function mapTimelineItems(
  tasks: Task[],
  milestones: Milestone[],
): TimelineItem[] {
  const taskItems: TimelineItem[] = tasks.flatMap((task) => {
    if (!task.dueDate) return [];

    const dueDate = new Date(task.dueDate);

    if (Number.isNaN(dueDate.getTime())) return [];

    return [
      {
        id: task.id,
        title: task.title,
        type: "task",
        status: task.status,
        dueDate,
      },
    ];
  });

  const milestoneItems: TimelineItem[] = milestones.flatMap((milestone) => {
    if (!milestone.dueDate) return [];

    const dueDate = new Date(milestone.dueDate);

    if (Number.isNaN(dueDate.getTime())) return [];

    return [
      {
        id: milestone.id,
        title: milestone.title,
        type: "milestone",
        status: milestone.status,
        dueDate,
      },
    ];
  });

  return [...taskItems, ...milestoneItems].sort(
    (a, b) => a.dueDate.getTime() - b.dueDate.getTime(),
  );
}
