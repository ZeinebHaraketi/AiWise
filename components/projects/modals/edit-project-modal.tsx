
"use client";

import { useEffect, useState } from "react";
import type {
  Project,
  ProjectCategory,
  ProjectInput,
} from "@/features/projects/types/project.types";

import {
  projectCategories,
  projectStatuses,
  projectPriorities,
} from "@/features/projects/constants/project.constants";

type EditProjectModalProps = {
  project: Project | null;
  onClose: () => void;
  onSubmit: (data: ProjectInput) => Promise<void>;
};

const inputStyles =
  "w-full rounded-xl border border-white/10 bg-[#080B16] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/10";

const labelStyles =
  "mb-2 block text-sm font-medium text-slate-300";

export function EditProjectModal({
  project,
  onClose,
  onSubmit,
}: EditProjectModalProps) {
  const [form, setForm] = useState<ProjectInput>({
    name: "",
    description: "",
    goal: "",
    category: "General",
    status: "Draft",
    priority: "Medium",
    progress: 0,
    startDate: "",
    dueDate: "",
    tags: [],
    techStack: [],
    githubUrl: "",
    demoUrl: "",
  });

  const [tagInput, setTagInput] = useState("");
  const [techInput, setTechInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load the selected project's existing information.
  useEffect(() => {
    if (!project) return;

    setForm({
      name: project.name,
      description: project.description ?? "",
      goal: project.goal ?? "",
      category: project.category as ProjectCategory,
      status: project.status,
      priority: project.priority,
      progress: project.progress,
      startDate: project.startDate
        ? project.startDate.slice(0, 10)
        : "",
      dueDate: project.dueDate
        ? project.dueDate.slice(0, 10)
        : "",
      tags: project.tags ?? [],
      techStack: project.techStack ?? [],
      githubUrl: project.githubUrl ?? "",
      demoUrl: project.demoUrl ?? "",
    });

    setTagInput("");
    setTechInput("");
    setError(null);
  }, [project]);

  function addListItem(
    field: "tags" | "techStack",
    value: string,
  ) {
    const item = value.trim();

    if (!item) return;

    setForm((current) => {
      const existing = current[field];

      if (
        existing.length >= 30 ||
        item.length > 50 ||
        existing.some(
          (entry) => entry.toLowerCase() === item.toLowerCase(),
        )
      ) {
        return current;
      }

      return {
        ...current,
        [field]: [...existing, item],
      };
    });

    if (field === "tags") {
      setTagInput("");
    } else {
      setTechInput("");
    }
  }

  function removeListItem(
    field: "tags" | "techStack",
    item: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: current[field].filter((entry) => entry !== item),
    }));
  }

  function isValidOptionalUrl(value: string) {
    if (!value.trim()) return true;

    try {
      const url = new URL(value);
      return (
        url.protocol === "https:" ||
        url.protocol === "http:"
      );
    } catch {
      return false;
    }
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Project name is required.");
      return;
    }

    if (
      form.startDate &&
      form.dueDate &&
      form.dueDate < form.startDate
    ) {
      setError("Due date cannot be earlier than the start date.");
      return;
    }

    if (!isValidOptionalUrl(form.githubUrl)) {
      setError("Please enter a valid GitHub URL.");
      return;
    }

    if (!isValidOptionalUrl(form.demoUrl)) {
      setError("Please enter a valid demo URL.");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);

      await onSubmit({
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        goal: form.goal.trim(),
        githubUrl: form.githubUrl.trim(),
        demoUrl: form.demoUrl.trim(),
        tags: form.tags.map((tag) => tag.trim()),
        techStack: form.techStack.map((tech) => tech.trim()),
      });

      onClose();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to update project.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (!project) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111827] shadow-2xl shadow-black/40">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.06] px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Edit project
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Update your project details and progress.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
          >
            X
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 overflow-y-auto p-6"
        >
          {/* Basic Information */}
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-purple-300">
                Basic Information
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Update your project and its main purpose.
              </p>
            </div>

            <div>
              <label className={labelStyles}>
                Project name <span className="text-purple-400">*</span>
              </label>
              <input
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="Project name"
                maxLength={100}
                required
                className={inputStyles}
              />
            </div>

            <div>
              <label className={labelStyles}>Description</label>
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="Describe what your project is about..."
                maxLength={1000}
                rows={3}
                className={`${inputStyles} resize-none`}
              />
            </div>

            <div>
              <label className={labelStyles}>Project goal</label>
              <textarea
                value={form.goal}
                onChange={(event) =>
                  setForm({ ...form, goal: event.target.value })
                }
                placeholder="What do you want to achieve?"
                maxLength={1000}
                rows={2}
                className={`${inputStyles} resize-none`}
              />
            </div>

            <div>
              <label className={labelStyles}>Category</label>
              <select
                value={form.category}
                onChange={(event) =>
                  setForm({
                    ...form,
                    category: event.target.value as ProjectCategory,
                  })
                }
                className={inputStyles}
              >
                {projectCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </section>

          <div className="border-t border-white/[0.06]" />

          {/* Planning */}
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-purple-300">
                Project Planning
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Organize your timeline, priority and progress.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelStyles}>Status</label>
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      status: event.target.value as ProjectInput["status"],
                    })
                  }
                  className={inputStyles}
                >
                  {projectStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelStyles}>Priority</label>
                <select
                  value={form.priority}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      priority: event.target.value as ProjectInput["priority"],
                    })
                  }
                  className={inputStyles}
                >
                  {projectPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelStyles}>Start date</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(event) =>
                    setForm({ ...form, startDate: event.target.value })
                  }
                  className={inputStyles}
                />
              </div>

              <div>
                <label className={labelStyles}>Due date</label>
                <input
                  type="date"
                  min={form.startDate || undefined}
                  value={form.dueDate}
                  onChange={(event) =>
                    setForm({ ...form, dueDate: event.target.value })
                  }
                  className={inputStyles}
                />
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <label className="text-sm font-medium text-slate-300">
                  Progress
                </label>
                <span className="text-sm font-semibold text-purple-300">
                  {form.progress}%
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={form.progress}
                onChange={(event) =>
                  setForm({
                    ...form,
                    progress: Number(event.target.value),
                  })
                }
                className="w-full accent-purple-500"
              />
            </div>
          </section>

          <div className="border-t border-white/[0.06]" />

          {/* Technologies and Tags */}
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-purple-300">
                Technologies & Tags
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Manage the tools and topics related to your project.
              </p>
            </div>

            {/* Tech stack */}
            <div>
              <label className={labelStyles}>Tech stack</label>
              <div className="flex gap-2">
                <input
                  value={techInput}
                  onChange={(event) => setTechInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addListItem("techStack", techInput);
                    }
                  }}
                  placeholder="e.g. Next.js, Python, PostgreSQL"
                  className={inputStyles}
                />
                <button
                  type="button"
                  onClick={() => addListItem("techStack", techInput)}
                  className="rounded-xl border border-purple-500/30 px-4 text-sm text-purple-300 transition hover:bg-purple-500/10"
                >
                  Add
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {form.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-2 rounded-lg border border-purple-500/20 bg-purple-500/10 px-3 py-1.5 text-xs text-purple-200"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => removeListItem("techStack", tech)}
                      aria-label={`Remove ${tech}`}
                      className="text-purple-300 hover:text-white"
                    >
                      x
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className={labelStyles}>Tags</label>
              <div className="flex gap-2">
                <input
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addListItem("tags", tagInput);
                    }
                  }}
                  placeholder="e.g. AI, Research, Portfolio"
                  className={inputStyles}
                />
                <button
                  type="button"
                  onClick={() => addListItem("tags", tagInput)}
                  className="rounded-xl border border-purple-500/30 px-4 text-sm text-purple-300 transition hover:bg-purple-500/10"
                >
                  Add
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {form.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-2 rounded-lg border border-sky-500/20 bg-sky-500/10 px-3 py-1.5 text-xs text-sky-200"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeListItem("tags", tag)}
                      aria-label={`Remove ${tag}`}
                      className="text-sky-300 hover:text-white"
                    >
                      x
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </section>

          <div className="border-t border-white/[0.06]" />

          {/* Project Links */}
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-purple-300">
                Project Links
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Update your repository and live project links.
              </p>
            </div>

            <div>
              <label className={labelStyles}>GitHub repository</label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(event) =>
                  setForm({ ...form, githubUrl: event.target.value })
                }
                placeholder="https://github.com/username/project"
                className={inputStyles}
              />
            </div>

            <div>
              <label className={labelStyles}>Live demo</label>
              <input
                type="url"
                value={form.demoUrl}
                onChange={(event) =>
                  setForm({ ...form, demoUrl: event.target.value })
                }
                placeholder="https://your-project.com"
                className={inputStyles}
              />
            </div>
          </section>

          {/* Error */}
          {error && (
            <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 border-t border-white/[0.06] pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.05]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
