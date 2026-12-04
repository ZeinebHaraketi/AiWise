import { ArrowLeft, Pencil, CalendarDays } from "lucide-react";
import { statusStyles, priorityStyles } from "@/features/projects/constants/project.constants";
import type { Project } from "@/features/projects/types/project.types";

type ProjectHeaderProps = {
  project: Project;
  onEdit: () => void;
  onBack: () => void;
};


export function ProjectHeader({
  project,
  onEdit,
  onBack,
}: ProjectHeaderProps) {
  return (
    <div className="space-y-6">
      {/* Breadcrumb and Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <button
            onClick={onBack}
            className="flex items-center gap-2 transition-colors hover:text-white"
          >
            <ArrowLeft size={16} />
            My Projects
          </button>

          <span>/</span>
          <span className="text-slate-200">Project Details</span>
        </div>

        <button
          onClick={onEdit}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-4 py-2.5 text-sm font-medium text-purple-300 transition-colors hover:bg-purple-500/20"
        >
          <Pencil size={16} />
          Edit Project
        </button>
      </div>

      {/* Project Information */}
      <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {project.name}
            </h1>

            <p className="max-w-3xl text-sm leading-6 text-slate-400">
              {project.description || "No project description yet."}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span
                className={`rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[project.status]}`}
              >
                {project.status}
              </span>

              <span
                className={`rounded-full border px-3 py-1 text-xs font-medium ${priorityStyles[project.priority]}`}
              >
                {project.priority} Priority
              </span>

              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                {project.category}
              </span>
            </div>
          </div>

          {project.dueDate && (
            <div className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
              <CalendarDays size={17} className="text-purple-400" />
              <div>
                <p className="text-xs text-slate-500">Due date</p>
                <p className="font-medium">
                  {new Date(project.dueDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}