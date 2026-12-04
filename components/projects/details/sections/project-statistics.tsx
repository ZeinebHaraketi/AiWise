import {
  ListTodo,
  CheckCircle2,
  Clock3,
  Flag,
} from "lucide-react";

type ProjectStatisticsProps = {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  totalMilestones: number;
};


export function ProjectStatistics({
  totalTasks,
  completedTasks,
  pendingTasks,
  totalMilestones,
}: ProjectStatisticsProps) {
  const statistics = [
    {
      title: "Total Tasks",
      value: totalTasks,
      icon: ListTodo,
      color: "text-purple-400",
      background: "bg-purple-500/10",
      border: "border-purple-500/20",
    },
    {
      title: "Completed Tasks",
      value: completedTasks,
      icon: CheckCircle2,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
    {
      title: "Pending Tasks",
      value: pendingTasks,
      icon: Clock3,
      color: "text-amber-400",
      background: "bg-amber-500/10",
      border: "border-amber-500/20",
    },
    {
      title: "Total Milestones",
      value: totalMilestones,
      icon: Flag,
      color: "text-cyan-400",
      background: "bg-cyan-500/10",
      border: "border-cyan-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statistics.map((statistic) => {
        const Icon = statistic.icon;

        return (
          <div
            key={statistic.title}
            className="rounded-2xl border border-white/10 bg-[#111827] p-5 transition-colors hover:border-white/20"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                {statistic.title}
              </p>

              <div
                className={`rounded-xl border p-2 ${statistic.background} ${statistic.border}`}
              >
                <Icon size={19} className={statistic.color} />
              </div>
            </div>

            <p className="mt-5 text-3xl font-bold text-white">
              {statistic.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}