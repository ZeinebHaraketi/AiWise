
"use client";

import { useState } from "react";

type DeleteProjectModalProps = {
  projectName: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export function DeleteProjectModal({
  projectName,
  onClose,
  onConfirm,
}: DeleteProjectModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setIsDeleting(true);
    setError("");

    try {
      await onConfirm();
      onClose();
    } catch {
      setError("Failed to delete project. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl">
        <h2 className="text-xl font-semibold text-white">
          Delete Project
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Are you sure you want to delete{" "}
          <span className="font-medium text-white">{projectName}</span>?
          This action cannot be undone. All associated tasks and milestones
          will also be deleted.
        </p>

        {error && (
          <p className="mt-4 rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-400">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Delete Project"}
          </button>
        </div>
      </div>
    </div>
  );
}
