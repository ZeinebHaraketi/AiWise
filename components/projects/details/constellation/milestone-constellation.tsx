"use client";

import type { Milestone } from "@/features/projects/types/milestone.types";

type MilestoneConstellationProps = {
  milestones: Milestone[];
  projectProgress: number;
  selectedMilestoneId: string | null;
  onSelectMilestone: (milestone: Milestone) => void;
};

export function MilestoneConstellation({
  milestones,
  projectProgress,
  selectedMilestoneId,
  onSelectMilestone,
}: MilestoneConstellationProps) {
  const normalizedProgress = Math.min(100, Math.max(0, projectProgress));
  const starGlowIntensity = 0.15 + (normalizedProgress / 100) * 0.85;

  const positionedMilestones = milestones.map((milestone, index) => {
    const total = milestones.length;
    const angle = index * 2.4;
    const radius = Math.min(125, 45 + total * 8);

    const x =
      total === 1
        ? 450
        : 450 + Math.cos(angle) * radius * (1 + (index % 2) * 0.35);

    const y = total === 1 ? 180 : 180 + Math.sin(angle) * radius * 0.65;

    return {
      milestone,
      x,
      y,
    };
  });
  return (
    <div>
      <div className="mb-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-slate-300">
            Project Progress
          </span>
          <span className="text-sm font-semibold text-purple-400">
            {normalizedProgress}%{" "}
          </span>
        </div>

        <div
          className="h-2 overflow-hidden rounded-full bg-slate-800"
          role="progressbar"
          aria-valuenow={normalizedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Project progress"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-700"
            style={{ width: `${normalizedProgress}%` }}
          />
        </div>
      </div>
      {/* Constellation canvas */}
      <div className="relative w-full overflow-hidden rounded-2xl border border-slate-800 bg-[#080b16]">
        <svg
          viewBox="0 0 900 360"
          className="h-auto min-h-[260px] w-full"
          role="group"
          aria-label="Milestone constellation"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <radialGradient id="constellation-background">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#080b16" stopOpacity="0" />
            </radialGradient>
            <filter
              id="star-glow"
              x="-100%"
              y="-100%"
              width="300%"
              height="300%"
            >
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect
            width="900"
            height="360"
            fill="url(#constellation-background)"
          />

          {Array.from({ length: 35 }).map((_, index) => {
            const x = (index * 137 + 47) % 900;
            const y = (index * 83 + 29) % 360;

            return (
              <circle
                key={`background-star-${index}`}
                cx={x}
                cy={y}
                r={index % 5 === 0 ? 1.8 : 1}
                fill="#94a3b8"
                opacity={(index % 3 === 0 ? 0.45 : 0.2) * starGlowIntensity}
                filter="url(#star-glow)"
              />
            );
          })}
          {positionedMilestones.slice(1).map((item, index) => {
            const previous = positionedMilestones[index];

            const isConnectionCompleted =
              previous.milestone.status === "Completed" &&
              item.milestone.status === "Completed";

            const isConnectionActive =
              previous.milestone.status === "In Progress" ||
              item.milestone.status === "In Progress";

            return (
              <g key={`${previous.milestone.id}-${item.milestone.id}`}>
                <line
                  x1={previous.x}
                  y1={previous.y}
                  x2={item.x}
                  y2={item.y}
                  stroke={
                    isConnectionCompleted
                      ? "#34d399"
                      : isConnectionActive
                        ? "#8b5cf6"
                        : "#64748b"
                  }
                  strokeOpacity={
                    isConnectionCompleted
                      ? "0.75"
                      : isConnectionActive
                        ? "0.5"
                        : "0.25"
                  }
                  strokeWidth={
                    isConnectionCompleted
                      ? "2"
                      : isConnectionActive
                        ? "1.8"
                        : "1.5"
                  }
                  strokeDasharray={isConnectionCompleted ? "none" : "5 6"}
                  className="transition-all duration-500"
                />

                {(isConnectionCompleted || isConnectionActive) && (
                  <line
                    x1={previous.x}
                    y1={previous.y}
                    x2={item.x}
                    y2={item.y}
                    pathLength={100}
                    stroke={isConnectionCompleted ? "#34d399" : "#8b5cf6"}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="100"
                    strokeDashoffset={
                      isConnectionCompleted ? 0 : 100 - normalizedProgress
                    }
                    filter="url(#star-glow)"
                    className="transition-all duration-700"
                  />
                )}
              </g>
            );
          })}
          {/* SVG elements will be added here */}
          {positionedMilestones.map(({ milestone, x, y }, index) => {
            const isSelected = milestone.id === selectedMilestoneId;

            const color =
              milestone.status === "Completed"
                ? "#34d399"
                : milestone.status === "In Progress"
                  ? "#a78bfa"
                  : "#64748b";

            return (
              <g
                key={milestone.id}
                role="button"
                tabIndex={0}
                aria-label={`Select milestone: ${milestone.title}`}
                onClick={() => onSelectMilestone(milestone)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelectMilestone(milestone);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                <title>
                  {milestone.title} • {milestone.status}
                  {milestone.dueDate
                    ? ` • Due: ${new Date(milestone.dueDate).toLocaleDateString()}`
                    : ""}
                </title>
                <circle
                  cx={x}
                  cy={y}
                  r={(isSelected ? 25 : 19) * (0.9 + starGlowIntensity * 0.1)}
                  fill={isSelected ? "#8b5cf6" : color}
                  opacity={(isSelected ? 0.35 : 0.1) * starGlowIntensity}
                  filter="url(#star-glow)"
                  className={`transition-all duration-500 ${
                    milestone.status === "Completed"
                      ? "animate-pulse motion-reduce:animate-none"
                      : ""
                  }`}
                />

                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? 9 : 7}
                  className={`transition-transform duration-300 ${
                    isSelected ? "scale-110" : "scale-100"
                  }`}
                  style={{
                    transformBox: "fill-box",
                    transformOrigin: "center",
                  }}
                  fill={color}
                  stroke="#ffffff"
                  strokeOpacity={isSelected ? 0.8 : 0.25}
                  strokeWidth={isSelected ? 2 : 1}
                  filter={isSelected ? "url(#star-glow)" : undefined}
                />

                <circle cx={x} cy={y} r="3" fill="#ffffff" />

                <text
                  x={x}
                  y={y + (index % 2 === 0 ? -25 : 35)}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="12"
                  fontWeight={isSelected ? "600" : "400"}
                >
                  {milestone.title.length > 18
                    ? `${milestone.title.slice(0, 16)}...`
                    : milestone.title}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="flex flex-wrap items-center justify-center gap-6 border-t border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            Completed
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
            In Progress
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
            Pending
          </div>
        </div>
      </div>
    </div>
  );
}
