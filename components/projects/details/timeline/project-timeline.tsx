"use client";

import type { Milestone } from "@/types/milestone.types";
import type { Project } from "@/types/project.types";
import type { Task } from "@/types/task.types";

import { TimelineHeader } from "./timeline-header";
import { TimelineItem } from "./timeline-item";

import { useMemo, useState } from "react";

import {
  generateTimelinePeriods,
  getTimelineScale,
  mapTimelineItems,
} from "@/features/projects/utils/timeline.utils";

import type { TimelineScale } from "@/types/timeline.types";

function getTimelineBounds(
  project: Project,
  items: ReturnType<typeof mapTimelineItems>,
) {
  const dates = [
    project.startDate ? new Date(project.startDate) : null,
    project.dueDate ? new Date(project.dueDate) : null,
    ...items.map((item) => item.dueDate),
  ].filter(
    (date): date is Date => date !== null && !Number.isNaN(date.getTime()),
  );

  if (dates.length === 0) {
    const today = new Date();

    return {
      startDate: today,
      endDate: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000),
    };
  }

  const startDate = project.startDate
    ? new Date(project.startDate)
    : new Date(Math.min(...dates.map((date) => date.getTime())));

  const endDate = project.dueDate
    ? new Date(project.dueDate)
    : new Date(Math.max(...dates.map((date) => date.getTime())));

  return { startDate, endDate };
}

type ProjectTimelineProps = {
  project: Project;
  tasks: Task[];
  milestones: Milestone[];
  onSelectTask: (taskId: string) => void;
  onSelectMilestone: (milestoneId: string) => void;
};

export function ProjectTimeline({
  project,
  tasks,
  milestones,
  onSelectTask,
  onSelectMilestone,
}: ProjectTimelineProps) {
  const timelineItems = useMemo(
    () => mapTimelineItems(tasks, milestones),
    [tasks, milestones],
  );

  const { startDate, endDate } = getTimelineBounds(project, timelineItems);

  const [scale, setScale] = useState<TimelineScale>(() =>
    getTimelineScale(startDate, endDate),
  );

  const [currentDate, setCurrentDate] = useState(() => startDate);

  const periods = useMemo(() => {
    const visibleStart = new Date(currentDate);
    const visibleEnd = new Date(currentDate);

    if (scale === "day") {
      visibleStart.setDate(visibleStart.getDate() - 6);

      visibleEnd.setTime(visibleStart.getTime());
      visibleEnd.setDate(visibleEnd.getDate() + 13);
    } else if (scale === "week") {
      const day = visibleStart.getDay();
      const diff = day === 0 ? -6 : 1 - day;

      visibleStart.setDate(visibleStart.getDate() + diff - 21);
      visibleStart.setHours(0, 0, 0, 0);

      visibleEnd.setTime(visibleStart.getTime());
      visibleEnd.setDate(visibleEnd.getDate() + 55);
    } else {
      visibleStart.setDate(1);
      visibleStart.setMonth(visibleStart.getMonth() - 5);

      visibleEnd.setTime(visibleStart.getTime());
      visibleEnd.setMonth(visibleEnd.getMonth() + 12);
      visibleEnd.setDate(0);
      visibleEnd.setHours(23, 59, 59, 999);
    }

    return generateTimelinePeriods(visibleStart, visibleEnd, scale);
  }, [currentDate, scale]);

  const getItemPosition = (date: Date) => {
    const visibleStart = periods[0]?.start;
    const visibleEnd = periods[periods.length - 1]?.end;

    if (!visibleStart || !visibleEnd) return 0;

    const totalDuration = visibleEnd.getTime() - visibleStart.getTime();

    if (totalDuration <= 0) return 0;

    const elapsed = date.getTime() - visibleStart.getTime();

    return Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
  };

  const todayPosition = getItemPosition(new Date());

  const today = new Date();

  const isTodayVisible =
    periods.length > 0 &&
    today >= periods[0].start &&
    today <= periods[periods.length - 1].end;

  const visibleTimelineItems = timelineItems.filter((item) => {
    const visibleStart = periods[0]?.start;
    const visibleEnd = periods[periods.length - 1]?.end;

    if (!visibleStart || !visibleEnd) return false;

    return item.dueDate >= visibleStart && item.dueDate <= visibleEnd;
  });

  const undatedTasks = tasks.filter((task) => !task.dueDate);
  const undatedMilestones = milestones.filter(
    (milestone) => !milestone.dueDate,
  );

  const navigateTimeline = (direction: -1 | 1) => {
    setCurrentDate((previous) => {
      const next = new Date(previous);

      if (scale === "day") {
        next.setDate(next.getDate() + direction);
      } else if (scale === "week") {
        next.setDate(next.getDate() + direction * 7);
      } else {
        next.setMonth(next.getMonth() + direction);
      }

      return next;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };
  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">Project Timeline</h2>
        <p className="mt-1 text-sm text-slate-400">
          Follow your project milestones and task deadlines.
        </p>
      </div>

      <div className="mb-6 rounded-xl bg-slate-900/60 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-300">
            Overall project progress
          </span>
          <span className="text-sm font-semibold text-violet-400">
            {project.progress}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Overall project progress"
          aria-valuenow={project.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 overflow-hidden rounded-full bg-slate-700"
        >
          <div
            className="h-full rounded-full bg-violet-500 transition-all duration-500"
            style={{
              width: `${Math.min(100, Math.max(0, project.progress))}%`,
            }}
          />
        </div>
      </div>

      <TimelineHeader
        periods={periods}
        scale={scale}
        onPrevious={() => navigateTimeline(-1)}
        onNext={() => navigateTimeline(1)}
        onToday={goToToday}
        onScaleChange={setScale}
      />

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
          Task
        </div>

        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 bg-slate-400"
            style={{
              clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
            }}
          />
          Milestone
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Completed
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-violet-500" />
          In Progress
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          In Review
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-rose-500" />
          Cancelled
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-slate-500" />
          Pending / Todo
        </div>
      </div>

      <div className="relative mt-6 space-y-3">
        {" "}
        {isTodayVisible && (
          <div
            className="pointer-events-none absolute z-10 h-full border-l border-dashed border-cyan-400/70"
            style={{ left: `${todayPosition}%` }}
          >
            <span className="absolute -top-5 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-cyan-400">
              TODAY
            </span>
          </div>
        )}
        {visibleTimelineItems.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No tasks or milestones in this period.
          </p>
        ) : (
          visibleTimelineItems.map((item) => (
            <button
              key={`${item.type}-${item.id}`}
              type="button"
              onClick={() => {
                if (item.type === "task") {
                  onSelectTask(item.id);
                } else {
                  onSelectMilestone(item.id);
                }
              }}
              aria-label={`Edit ${item.type}: ${item.title}`}
              className="relative block h-12 w-full overflow-visible rounded-lg border border-slate-800/70 bg-slate-900/60 text-left transition-colors duration-200 hover:border-violet-500/40 hover:bg-slate-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(148, 163, 184, 0.12) 1px, transparent 1px)",
                backgroundSize: `${100 / Math.max(periods.length, 1)}% 100%`,
              }}
            >
              <TimelineItem
                item={item}
                position={getItemPosition(item.dueDate)}
                alignTooltipRight={getItemPosition(item.dueDate) > 75}
              />
            </button>
          ))
        )}
      </div>

      {(undatedTasks.length > 0 || undatedMilestones.length > 0) && (
        <div className="mt-6 border-t border-slate-800 pt-4">
          <h3 className="mb-3 text-sm font-semibold text-slate-300">
            Unscheduled items
          </h3>

          <div className="space-y-2">
            {undatedTasks.map((task) => (
              <button
                key={`task-${task.id}`}
                type="button"
                onClick={() => onSelectTask(task.id)}
                aria-label={`Edit task: ${task.title}`}
                className="flex w-full items-center gap-2 rounded-lg bg-slate-900/60 px-3 py-2 text-left text-sm text-slate-400 transition-colors hover:bg-slate-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <span className="h-2 w-2 rounded-full bg-slate-500" />
                <span>{task.title}</span>
                <span className="ml-auto text-xs">{task.status}</span>
              </button>
            ))}

            {undatedMilestones.map((milestone) => (
              <button
                key={`milestone-${milestone.id}`}
                type="button"
                onClick={() => onSelectMilestone(milestone.id)}
                aria-label={`Edit milestone: ${milestone.title}`}
                className="flex w-full items-center gap-2 rounded-lg bg-slate-900/60 px-3 py-2 text-left text-sm text-slate-400 transition-colors hover:bg-slate-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <span className="text-violet-400">◆</span>
                <span>{milestone.title}</span>
                <span className="ml-auto text-xs">{milestone.status}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 text-sm text-slate-400">
        {tasks.length} tasks · {milestones.length} milestones
      </div>
    </section>
  );
}
