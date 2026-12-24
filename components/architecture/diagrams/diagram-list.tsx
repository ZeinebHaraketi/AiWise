"use client";

import type { DiagramSummary } from "@/types/diagram.types";
import type { DiagramType } from "@/types/diagram.types";

import { useState } from "react";

const DIAGRAM_TYPES: DiagramType[] = [
  "Class",
  "Use Case",
  "Sequence",
  "Activity",
  "Component",
  "C4",
];

type DiagramListProps = {
  diagrams: DiagramSummary[];
  selectedDiagramId: string | null;
  onSelect: (diagram: DiagramSummary) => void;
  onCreate: (type: DiagramType) => void;
  onRename: (diagramId: string, newName: string) => Promise<void>;
  onDelete: (diagramId: string) => Promise<void>;
};

export function DiagramList({
  diagrams,
  selectedDiagramId,
  onSelect,
  onCreate,
  onRename,
  onDelete,
}: DiagramListProps) {
  const [editingDiagramId, setEditingDiagramId] = useState<string | null>(null);
  const [editedName, setEditedName] = useState("");
  const [isCreateMenuOpen, setIsCreateMenuOpen] = useState(false);

  const [diagramToDelete, setDiagramToDelete] = useState<DiagramSummary | null>(
    null,
  );

  const [isDeleting, setIsDeleting] = useState(false);

  const handleRename = async (diagram: DiagramSummary) => {
    const name = editedName.trim();

    if (!name) return;

    await onRename(diagram.id, name);

    setEditingDiagramId(null);
    setEditedName("");
  };

  const handleDelete = (diagram: DiagramSummary) => {
    setDiagramToDelete(diagram);
  };

  const confirmDelete = async () => {
    if (!diagramToDelete || isDeleting) return;

    try {
      setIsDeleting(true);
      await onDelete(diagramToDelete.id);
      setDiagramToDelete(null);
    } catch {
      // Keep the modal open if deletion fails.
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex h-full flex-col rounded-xl border border-[#202a3d] bg-[#111827]">
      <div className="flex items-center justify-between border-b border-[#202a3d] p-4">
        <div>
          <h3 className="text-sm font-semibold text-[#f8fafc]">My Diagrams</h3>
          <p className="mt-1 text-xs text-[#94a3b8]">
            {diagrams.length} saved diagrams
          </p>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsCreateMenuOpen((open) => !open)}
            className="rounded-lg bg-[#8b5cf6] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#7c3aed]"
          >
            + New
          </button>

          {isCreateMenuOpen && (
            <div className="absolute right-0 z-20 mt-2 w-44 rounded-lg border border-[#334155] bg-[#111827] p-1 shadow-xl">
              {DIAGRAM_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    onCreate(type);
                    setIsCreateMenuOpen(false);
                  }}
                  className="w-full rounded-md px-3 py-2 text-left text-xs text-[#cbd5e1] transition-colors hover:bg-[#1e293b] hover:text-white"
                >
                  {type} Diagram
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {diagrams.length === 0 ? (
          <div className="flex h-full min-h-40 flex-col items-center justify-center text-center">
            <p className="text-sm font-medium text-[#cbd5e1]">
              No diagrams yet
            </p>
            <p className="mt-1 text-xs text-[#64748b]">
              Create your first UML diagram.
            </p>
          </div>
        ) : (
          diagrams.map((diagram) => (
            <div
              key={diagram.id}
              className={`rounded-lg border p-3 transition-colors ${
                selectedDiagramId === diagram.id
                  ? "border-[#8b5cf6] bg-[#8b5cf6]/10"
                  : "border-[#202a3d] bg-[#080b16] hover:border-[#475569]"
              }`}
            >
              {editingDiagramId === diagram.id ? (
                <div className="space-y-2">
                  <input
                    autoFocus
                    value={editedName}
                    onChange={(event) => setEditedName(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        void handleRename(diagram);
                      }
                      if (event.key === "Escape") {
                        setEditingDiagramId(null);
                        setEditedName("");
                      }
                    }}
                    className="w-full rounded-md border border-[#475569] bg-[#080b16] px-2 py-1.5 text-sm text-[#f8fafc] outline-none focus:border-[#8b5cf6]"
                    placeholder="Diagram name"
                  />

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void handleRename(diagram)}
                      disabled={!editedName.trim()}
                      className="rounded-md bg-[#8b5cf6] px-3 py-1 text-xs font-medium text-white hover:bg-[#7c3aed] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Save
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingDiagramId(null);
                        setEditedName("");
                      }}
                      className="rounded-md border border-[#475569] px-3 py-1 text-xs text-[#cbd5e1] hover:bg-[#1e293b]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelect(diagram)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-[#f8fafc]">
                          {diagram.name}
                        </span>

                        <span className="shrink-0 rounded-md bg-[#1e293b] px-2 py-1 text-[10px] text-[#cbd5e1]">
                          {diagram.type}
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-[#94a3b8]">
                        {diagram.status}
                      </p>

                      <p className="mt-1 text-[10px] text-[#64748b]">
                        Updated{" "}
                        {new Date(diagram.updatedAt).toLocaleDateString()}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingDiagramId(diagram.id);
                        setEditedName(diagram.name);
                      }}
                      className="shrink-0 rounded-md px-2 py-1 text-xs text-[#94a3b8] transition-colors hover:bg-[#1e293b] hover:text-[#f8fafc]"
                      aria-label={`Rename ${diagram.name}`}
                    >
                      Rename
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(diagram)}
                      className="shrink-0 rounded-md px-2 py-1 text-xs text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
                      aria-label={`Delete ${diagram.name}`}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
      {diagramToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="w-full max-w-md rounded-xl border border-[#202a3d] bg-[#111827] p-6 shadow-2xl"
          >
            <h2
              id="delete-dialog-title"
              className="text-lg font-semibold text-[#f8fafc]"
            >
              Delete diagram?
            </h2>

            <p className="mt-3 text-sm text-[#94a3b8]">
              Are you sure you want to delete this diagram?
            </p>

            <div className="mt-4 rounded-lg border border-[#202a3d] bg-[#0b1220] p-3">
              <p className="truncate text-sm font-medium text-[#f8fafc]">
                {diagramToDelete.name}
              </p>
            </div>

            <p className="mt-3 text-xs text-red-400">
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDiagramToDelete(null)}
                disabled={isDeleting}
                className="rounded-lg border border-[#334155] px-4 py-2 text-sm text-[#cbd5e1] transition hover:bg-[#1e293b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void confirmDelete()}
                disabled={isDeleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
