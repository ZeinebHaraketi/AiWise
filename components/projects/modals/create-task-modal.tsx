"use client";

import { useState } from "react";
import type { TaskInput, TaskStatus, TaskPriority } from "@/types/task.types";
import {
  taskStatuses,
  taskPriorities,
} from "@/features/projects/constants/task.constants";

import type { Milestone } from "@/types/milestone.types";

type CreateTaskModalProps = {
  milestones: Milestone[];
  onClose: () => void;
  onSubmit: (data: Omit<TaskInput, "projectId">) => Promise<void>;
};

export function CreateTaskModal({
  milestones,
  onClose,
  onSubmit,
}: CreateTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("Todo");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [dueDate, setDueDate] = useState("");
  const [milestoneId, setMilestoneId] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setError("Task title is required.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate,
        milestoneId: milestoneId || null,
        position: 0,
      });

      onClose();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to create task.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Create New Task
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Add a new task to your project.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Form fields */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Task Title <span className="text-rose-400">*</span>
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Implement authentication"
              maxLength={150}
              required
              className="w-full rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-purple-500"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Description
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe what needs to be done..."
              rows={3}
              maxLength={2000}
              className="w-full resize-none rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-purple-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Status
              </label>

              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as TaskStatus)
                }
                className="w-full rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
              >
                {taskStatuses.map((taskStatus) => (
                  <option key={taskStatus} value={taskStatus}>
                    {taskStatus}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Priority
              </label>

              <select
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as TaskPriority)
                }
                className="w-full rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
              >
                {taskPriorities.map((taskPriority) => (
                  <option key={taskPriority} value={taskPriority}>
                    {taskPriority}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Milestone
            </label>

            <select
              value={milestoneId}
              onChange={(event) => setMilestoneId(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
            >
              <option value="">No milestone</option>

              {milestones.map((milestone) => (
                <option key={milestone.id} value={milestone.id}>
                  {milestone.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Due Date
            </label>

            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#080b16] px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
            />
          </div>
          {error && (
            <p className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-400">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
