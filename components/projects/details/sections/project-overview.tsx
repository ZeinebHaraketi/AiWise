import {
  Target,
  CalendarDays,
  Code2,
  Tag,
  ExternalLink,
  Globe,
  TrendingUp,
} from "lucide-react";
import type { Project } from "@/features/projects/types/project.types";

type ProjectOverviewProps = {
  project: Project;
};

export function ProjectOverview({ project }: ProjectOverviewProps) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      {/* Project Goal */}
      <div className="rounded-2xl border border-white/10 bg-[#111827] p-6 xl:col-span-2">
        <div className="mb-4 flex items-center gap-3">
          <Target className="text-purple-400" size={20} />
          <h2 className="font-semibold text-white">Project Goal</h2>
        </div>

        <p className="text-sm leading-6 text-slate-400">
          {project.goal || "No project goal defined yet."}
        </p>
      </div>

      {/* Project Progress */}
      <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <div className="mb-4 flex items-center gap-3">
          <TrendingUp className="text-cyan-400" size={20} />
          <h2 className="font-semibold text-white">Progress</h2>
        </div>

        <div className="flex items-end justify-between">
          <span className="text-3xl font-bold text-white">
            {project.progress}%
          </span>
          <span className="text-xs text-slate-500">Overall completion</span>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all"
            style={{
              width: `${Math.min(100, Math.max(0, project.progress))}%`,
            }}
          />
        </div>
      </div>

      {/* Project Timeline */}
      <div className="rounded-2xl border border-white/10 bg-[#111827] p-6 xl:col-span-3">
        <div className="mb-5 flex items-center gap-3">
          <CalendarDays className="text-purple-400" size={20} />
          <h2 className="font-semibold text-white">Project Timeline</h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs text-slate-500">Start Date</p>
            <p className="text-sm font-medium text-slate-200">
              {project.startDate
                ? new Date(project.startDate).toLocaleDateString()
                : "Not specified"}
            </p>
          </div>

          <div>
            <p className="mb-1 text-xs text-slate-500">Due Date</p>
            <p className="text-sm font-medium text-slate-200">
              {project.dueDate
                ? new Date(project.dueDate).toLocaleDateString()
                : "Not specified"}
            </p>
          </div>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="rounded-2xl border border-white/10 bg-[#111827] p-6 xl:col-span-2">
        <div className="mb-5 flex items-center gap-3">
          <Code2 className="text-cyan-400" size={20} />
          <h2 className="font-semibold text-white">Tech Stack</h2>
        </div>

        {project.techStack.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {project.techStack.map((technology) => (
              <span
                key={technology}
                className="rounded-lg border border-cyan-500/20 bg-cyan-500/10 px-3 py-2 text-sm text-cyan-300"
              >
                {technology}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No technologies added yet.</p>
        )}
      </div>

      {/* Project Tags */}
      <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <div className="mb-5 flex items-center gap-3">
          <Tag className="text-purple-400" size={20} />
          <h2 className="font-semibold text-white">Project Tags</h2>
        </div>

        {project.tags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-lg border border-purple-500/20 bg-purple-500/10 px-3 py-2 text-sm text-purple-300"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No tags added yet.</p>
        )}
      </div>

      {/* Project Links */}
      <div className="rounded-2xl border border-white/10 bg-[#111827] p-6 xl:col-span-3">
        <div className="mb-5 flex items-center gap-3">
          <ExternalLink className="text-cyan-400" size={20} />
          <h2 className="font-semibold text-white">Project Links</h2>
        </div>

        <div className="flex flex-wrap gap-3">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300 transition-colors hover:border-purple-500/30 hover:bg-purple-500/10 hover:text-white"
            >
              <Code2 size={17} />
              GitHub Repository
              <ExternalLink size={14} />
            </a>
          )}

          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300 transition-colors hover:border-cyan-500/30 hover:bg-cyan-500/10 hover:text-white"
            >
              <Globe size={17} />
              Live Demo
              <ExternalLink size={14} />
            </a>
          )}

          {!project.githubUrl && !project.demoUrl && (
            <p className="text-sm text-slate-500">
              No project links added yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
