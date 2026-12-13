"use client";

import type { TimelinePeriod, TimelineScale } from "@/types/timeline.types";

type TimelineHeaderProps = {
  periods: TimelinePeriod[];
  scale: TimelineScale;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onScaleChange: (scale: TimelineScale) => void;
};

export function TimelineHeader({
  periods,
  scale,
  onPrevious,
  onNext,
  onToday,
  onScaleChange,
}: TimelineHeaderProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrevious}
            className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800"
            aria-label="Previous period"
          >
            ←
          </button>

          <button
            type="button"
            onClick={onToday}
            className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
          >
            Today
          </button>

          <button
            type="button"
            onClick={onNext}
            className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800"
            aria-label="Next period"
          >
            →
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 p-1">
          {(["day", "week", "month"] as TimelineScale[]).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={scale === option}
              onClick={() => onScaleChange(option)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                scale === option
                  ? "bg-violet-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div
        className="grid gap-2"
        style={{
          gridTemplateColumns: `repeat(${periods.length}, minmax(0, 1fr))`,
        }}
      >
        {" "}
        {periods.map((period, index) => (
          <div
            key={`${period.start.toISOString()}-${index}`}
            className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-center text-xs text-slate-400"
          >
            {period.label}
          </div>
        ))}
      </div>
    </div>
  );
}
