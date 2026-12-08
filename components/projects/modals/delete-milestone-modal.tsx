"use client";

import { useState } from "react";
import type { Milestone } from "@/features/projects/types/milestone.types";

type DeleteMilestoneModalProps = {
  milestone: Milestone;
  onClose: () => void;
  onConfirm: (milestoneId: string) => Promise<void>;
};

export function DeleteMilestoneModal({
  milestone,
  onClose,
  onConfirm,
}: DeleteMilestoneModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl">
        <h2 className="text-xl font-semibold text-white">
          Delete Milestone
        </h2>

        <p className="mt-3 text-sm text-slate-400">
          Are you sure you want to delete{" "}
          <span className="font-medium text-white">{milestone.title}</span>?
          Tasks assigned to this milestone will remain in the project but will
          no longer be linked to it.
        </p>

        {error && (
          <p className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isDeleting}
            onClick={async () => {
              setError(null);
              setIsDeleting(true);

              try {
                await onConfirm(milestone.id);
                onClose();
              } catch (err) {
                setError(
                  err instanceof Error
                    ? err.message
                    : "Unable to delete milestone.",
                );
              } finally {
                setIsDeleting(false);
              }
            }}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Delete milestone"}
          </button>
        </div>
      </div>
    </div>
  );
}