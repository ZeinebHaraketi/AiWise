"use client";

import type { TimelineItem as TimelineItemType } from "@/types/timeline.types";

function getStatusStyles(status: TimelineItemType["status"]) {
  switch (status) {
    case "Done":
    case "Completed":
      return "border-emerald-500 bg-emerald-500";

    case "In Progress":
      return "border-violet-500 bg-violet-500";

    case "In Review":
      return "border-amber-500 bg-amber-500";

    case "Cancelled":
      return "border-rose-500 bg-rose-500";

    case "Pending":
    case "Todo":
    default:
      return "border-slate-500 bg-slate-500";
  }
}

type TimelineItemProps = {
  item: TimelineItemType;
  position: number;
  alignTooltipRight?: boolean;
};

export function TimelineItem({
  item,
  position,
  alignTooltipRight = false,
}: TimelineItemProps) {
  return (
    <div
      title={`${item.title} — ${item.status}`}
      className="group relative flex h-10 items-center"
      style={{ left: `${position}%` }}
    >
      <div
        className={`pointer-events-none absolute bottom-full z-50 mb-2 hidden whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-white shadow-xl group-hover:block ${
          alignTooltipRight ? "right-0" : "left-0"
        }`}
      >
        <p className="font-medium">{item.title}</p>
        <p className="mt-1 text-slate-400">{item.status}</p>
      </div>
      <div
        className={`h-3 w-3 shrink-0 border-2 transition-all duration-200 group-hover:scale-125 ${
          item.type === "milestone" ? "rounded-sm" : "rounded-full"
        } ${getStatusStyles(item.status)}`}
        style={{
          clipPath:
            item.type === "milestone"
              ? "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)"
              : "none",
        }}
        title={`${item.title} — ${item.status}`}
      />
      <span
        title={item.title}
        className="ml-2 max-w-40 truncate text-xs text-slate-300"
      >
       {item.title}
      </span>
    </div>
  );
}
