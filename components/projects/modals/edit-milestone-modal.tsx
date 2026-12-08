"use client";

import { useState } from "react";
import type {
  Milestone,
  MilestoneInput,
} from "@/features/projects/types/milestone.types";
import { milestoneStatuses } from "@/features/projects/constants/milestone.constants";

type EditMilestoneModalProps = {
  milestone: Milestone;
  onClose: () => void;
  onSubmit: (
    milestoneId: string,
    data: Partial<Omit<MilestoneInput, "projectId">>,
  ) => Promise<void>;
};

export function EditMilestoneModal({
  milestone,
  onClose,
  onSubmit,
}: EditMilestoneModalProps) {
  const [title, setTitle] = useState(milestone.title);
  const [description, setDescription] = useState(milestone.description ?? "");
  const [status, setStatus] = useState<MilestoneInput["status"]>(
    milestone.status,
  );
  const [dueDate, setDueDate] = useState(
    milestone.dueDate ? milestone.dueDate.slice(0, 10) : "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      {/* Modal content */}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
        <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white">Edit Milestone</h2>
            <p className="mt-1 text-sm text-slate-400">
              Update this milestone's information.
            </p>
          </div>

          {/* Form will be added here */}
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              setError(null);
              setIsSubmitting(true);

              try {
                await onSubmit(milestone.id, {
                  title: title.trim(),
                  description: description.trim(),
                  status,
                  dueDate,
                  position: milestone.position,
                });

                onClose();
              } catch (err) {
                setError(
                  err instanceof Error
                    ? err.message
                    : "Unable to update milestone.",
                );
              } finally {
                setIsSubmitting(false);
              }
            }}
            className="space-y-4"
          >
            {/* Form fields will be added here */}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
                maxLength={100}
                placeholder="e.g. MVP Release"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-500"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Description
              </label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Describe what should be achieved..."
                className="w-full resize-none rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-purple-500"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Status
              </label>
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as MilestoneInput["status"])
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none transition focus:border-purple-500"
              >
                {milestoneStatuses.map((milestoneStatus) => (
                  <option key={milestoneStatus} value={milestoneStatus}>
                    {milestoneStatus}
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
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none transition focus:border-purple-500"
              />
            </div>
            {error && (
              <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting || !title.trim()}
                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
