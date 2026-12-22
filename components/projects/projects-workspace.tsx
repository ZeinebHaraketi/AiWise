"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FolderKanban,
  Plus,
  Search,
  Clock3,
  CheckCircle2,
  LayoutGrid,
} from "lucide-react";
import { useRouter } from "next/navigation";

import type { Project, ProjectInput } from "@/types/project.types";

import { ProjectCard } from "@/components/projects/cards/project-card";

import { projectService } from "@/features/projects/services/project.service";
import { CreateProjectModal } from "@/components/projects/modals/create-project-modal";
import { EditProjectModal } from "@/components/projects/modals/edit-project-modal";
import { DeleteProjectModal } from "@/components/projects/modals/delete-project-modal";

export function ProjectsWorkspace() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [menuProject, setMenuProject] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    async function fetchProjects() {
      try {
        setIsLoading(true);
        setError(null);

        const data = await projectService.getProjects();

        setProjects(data);
      } catch (error) {
        console.error("Fetch projects error:", error);
        setError("Unable to load your projects. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchProjects();
  }, []);

  const filters = ["All", "In Progress", "Draft", "Completed"];

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        (project.description ?? "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        project.category.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" || project.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, activeFilter]);

  async function createProject(input: ProjectInput) {
    try {
      setError(null);

      const project = await projectService.createProject(input);

      setProjects((current) => [project, ...current]);
      setActiveFilter("All");
      setSearch("");
    } catch (error) {
      console.error("Create project error:", error);
      throw error;
    }
  }

  async function deleteProject(id: string) {
    try {
      setError(null);

      await projectService.deleteProject(id);

      setProjects((current) => current.filter((project) => project.id !== id));

      setMenuProject(null);
    } catch (error) {
      console.error("Delete project error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete project. Please try again.",
      );
    }
  }

  async function updateProject(input: ProjectInput) {
    if (!editingProject) return;

    try {
      const updatedProject = await projectService.updateProject(
        editingProject.id,
        input,
      );

      setProjects((current) =>
        current.map((project) =>
          project.id === updatedProject.id ? updatedProject : project,
        ),
      );

      setEditingProject(null);
    } catch (error) {
      console.error("Update project error:", error);
      throw error;
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm text-slate-400">
            <FolderKanban size={16} />
            <span>Workspace</span>
            <span className="text-slate-600">/</span>
            <span className="text-purple-300">My Projects</span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Ideas, moving <span className="text-purple-400">forward.</span>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
            Your creative space to organize ideas, manage projects, and turn
            inspiration into something real.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-medium text-white shadow-lg shadow-purple-950/30 transition hover:bg-purple-500"
        >
          <Plus size={18} />
          Create project
        </button>
      </div>

      {/* Project overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total projects",
            value: projects.length,
            icon: LayoutGrid,
            color: "text-purple-300",
          },
          {
            label: "In progress",
            value: projects.filter((p) => p.status === "In Progress").length,
            icon: Clock3,
            color: "text-sky-300",
          },
          {
            label: "Completed",
            value: projects.filter((p) => p.status === "Completed").length,
            icon: CheckCircle2,
            color: "text-emerald-300",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.07] bg-[#111827] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">{stat.label}</p>
                <Icon size={19} className={stat.color} />
              </div>
              <p className="mt-3 text-3xl font-semibold text-white">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your projects..."
            className="h-12 w-full rounded-xl border border-white/[0.08] bg-[#111827] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-500/50"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded-lg px-4 py-2.5 text-sm transition ${
                activeFilter === filter
                  ? "bg-purple-500/15 text-purple-300 ring-1 ring-purple-500/30"
                  : "border border-white/[0.06] text-slate-400 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Projects grid */}
      <div>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Your projects</h2>
          <span className="text-sm text-slate-500">
            {filteredProjects.length} projects
          </span>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#111827] px-6 py-16 text-center">
            <div className="mx-auto size-8 animate-spin rounded-full border-2 border-purple-500/20 border-t-purple-400" />
            <p className="mt-4 text-sm text-slate-400">
              Loading your projects...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-12 text-center">
            <p className="text-sm text-red-300">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/[0.05]"
            >
              Try again
            </button>
          </div>
        ) : filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                isMenuOpen={menuProject === project.id}
                onToggleMenu={() =>
                  setMenuProject(menuProject === project.id ? null : project.id)
                }
                onEdit={() => {
                  setEditingProject(project);
                  setMenuProject(null);
                }}
                onDelete={() => {
                  setDeletingProject(project);
                  setMenuProject(null);
                }}
                onOpen={() => router.push(`/projects/${project.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 bg-[#111827]/60 px-6 py-16 text-center">
            <FolderKanban className="mx-auto text-slate-500" size={34} />
            <h3 className="mt-4 text-lg font-medium text-white">
              No projects found
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Try another search or create a new project.
            </p>
          </div>
        )}
      </div>

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={createProject}
      />

      <EditProjectModal
        key={editingProject?.id ?? "no-project"}
        project={editingProject}
        onClose={() => setEditingProject(null)}
        onSubmit={updateProject}
      />

      {deletingProject && (
        <DeleteProjectModal
          projectName={deletingProject.name}
          onClose={() => setDeletingProject(null)}
          onConfirm={() => deleteProject(deletingProject.id)}
        />
      )}
    </div>
  );
}
