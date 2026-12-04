"use client";

import {
  FolderKanban,
  MoreHorizontal,
  Clock3,
  CheckCircle2,
  CircleDashed,
  ArrowUpRight,
} from "lucide-react";

import type { Project } from "@/features/projects/types/project.types";
import { statusStyles } from "@/features/projects/constants/project.constants";

type ProjectCardProps = {
  project: Project;
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpen: () => void;
};

export function ProjectCard({
  project,
  isMenuOpen,
  onToggleMenu,
  onEdit,
  onDelete,
  onOpen,
}: ProjectCardProps) {
  return (
    <article className="group relative rounded-2xl border border-white/[0.07] bg-[#111827] p-5 transition duration-300 hover:-translate-y-1 hover:border-purple-500/30 hover:shadow-xl hover:shadow-purple-950/10">
      <div className="mb-5 flex items-start justify-between">
        <div className="flex size-11 items-center justify-center rounded-xl bg-purple-500/10 text-purple-300">
          <FolderKanban size={21} />
        </div>

        <div className="relative">
          <button
            onClick={onToggleMenu}
            aria-label={`Options for ${project.name}`}
            aria-expanded={isMenuOpen}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-white/[0.06] hover:text-white"
          >
            <MoreHorizontal size={20} />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-10 z-10 w-40 rounded-xl border border-white/10 bg-[#1a2233] p-1 shadow-xl">
              <button
                onClick={onEdit}
                className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
              >
                Edit project
              </button>

              <button
                onClick={onDelete}
                className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-300 transition hover:bg-red-500/10"
              >
                Delete project
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mb-4">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
          {project.category}
        </span>

        <h3 className="mt-2 text-lg font-semibold text-white transition group-hover:text-purple-300">
          {project.name}
        </h3>

        <p className="mt-2 min-h-10 text-sm leading-5 text-slate-400">
          {project.description}
        </p>
      </div>

      <div className="mb-5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[project.status]}`}
        >
          {project.status === "Completed" ? (
            <CheckCircle2 size={13} />
          ) : project.status === "Draft" ? (
            <CircleDashed size={13} />
          ) : (
            <Clock3 size={13} />
          )}
          {project.status}
        </span>
      </div>

      <div className="mb-5">
        <div className="mb-2 flex justify-between text-xs">
          <span className="text-slate-500">Progress</span>
          <span className="text-slate-300">{project.progress}%</span>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-sky-400 transition-all"
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.06] pt-4">
        <span className="text-xs text-slate-500">{project.updatedAt}</span>

        <button
          onClick={onOpen}
          aria-label={`Open ${project.name}`}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-purple-500/10 hover:text-purple-300"
        >
          <ArrowUpRight size={17} />
        </button>
      </div>
    </article>
  );
}
