"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Plus, Pencil, Trash2, Flag } from "lucide-react";

import type { Milestone, MilestoneInput } from "@/types/milestone.types";

import { milestoneStatusStyles } from "@/features/projects/constants/milestone.constants";

import { CreateMilestoneModal } from "@/components/projects/modals/create-milestone-modal";
import { EditMilestoneModal } from "@/components/projects/modals/edit-milestone-modal";
import { DeleteMilestoneModal } from "@/components/projects/modals/delete-milestone-modal";

import { MilestoneConstellation } from "@/components/projects/details/constellation/milestone-constellation";

type ProjectMilestonesProps = {
  milestones: Milestone[];
  projectProgress: number;
  selectedMilestoneId?: string | null;
  onMilestoneSelectionHandled?: () => void;
  onCreateMilestone: (data: Omit<MilestoneInput, "projectId">) => Promise<void>;
  onUpdateMilestone: (
    milestoneId: string,
    data: Partial<Omit<MilestoneInput, "projectId">>,
  ) => Promise<void>;
  onDeleteMilestone: (milestoneId: string) => Promise<void>;
};

export function ProjectMilestones({
  milestones,
  projectProgress,
  selectedMilestoneId: timelineMilestoneId,
  onMilestoneSelectionHandled,
  onCreateMilestone,
  onUpdateMilestone,
  onDeleteMilestone,
}: ProjectMilestonesProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(
    null,
  );
  const [milestoneToDelete, setMilestoneToDelete] = useState<Milestone | null>(
    null,
  );

  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string | null>(
    null,
  );

  const [viewMode, setViewMode] = useState<"constellation" | "list">(
    "constellation",
  );

  useEffect(() => {
    if (!timelineMilestoneId) return;

    const milestone = milestones.find(
      (item) => item.id === timelineMilestoneId,
    );

    if (milestone) {
      setSelectedMilestone(milestone);
      onMilestoneSelectionHandled?.();
    }
  }, [timelineMilestoneId, milestones, onMilestoneSelectionHandled]);

  const activeMilestone = milestones.find(
    (milestone) => milestone.id === selectedMilestoneId,
  );

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
      {/* Milestones content */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Flag className="h-5 w-5 text-purple-400" />
            Milestones
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Track important stages and project deadlines.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#111827] p-1">
          <button
            type="button"
            onClick={() => setViewMode("constellation")}
            className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
              viewMode === "constellation"
                ? "bg-purple-500/20 text-purple-300"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Constellation
          </button>

          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
              viewMode === "list"
                ? "bg-purple-500/20 text-purple-300"
                : "text-slate-400 hover:text-white"
            }`}
          >
            List
          </button>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-purple-500"
        >
          <Plus className="h-4 w-4" />
          Add milestone
        </button>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3">
        {[
          {
            label: "Total",
            value: milestones.length,
            color: "text-white",
          },
          {
            label: "In Progress",
            value: milestones.filter((item) => item.status === "In Progress")
              .length,
            color: "text-purple-400",
          },
          {
            label: "Completed",
            value: milestones.filter((item) => item.status === "Completed")
              .length,
            color: "text-emerald-400",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-800 bg-slate-900/50 p-3"
          >
            <p className="text-xs text-slate-400">{stat.label}</p>
            <p className={`mt-1 text-xl font-semibold ${stat.color}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {milestones.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 py-10 text-center">
          <Flag className="mx-auto h-8 w-8 text-slate-500" />
          <p className="mt-3 text-sm font-medium text-slate-300">
            No milestones yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Create your first milestone to structure your project.
          </p>
        </div>
      ) : viewMode === "constellation" ? (
        <MilestoneConstellation
          milestones={milestones}
          projectProgress={projectProgress}
          selectedMilestoneId={selectedMilestoneId}
          onSelectMilestone={(milestone) =>
            setSelectedMilestoneId(milestone.id)
          }
        />
      ) : (
        <div className="space-y-3">
          {milestones.map((milestone) => (
            <div
              key={milestone.id}
              className="rounded-xl border border-slate-800 bg-slate-900/40 p-4"
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedMilestone(milestone)}
                  className="rounded-lg border border-slate-700 p-2 text-slate-400 transition hover:border-purple-500 hover:text-purple-400"
                  title="Edit milestone"
                >
                  <Pencil className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setMilestoneToDelete(milestone)}
                  className="rounded-lg border border-slate-700 p-2 text-slate-400 transition hover:border-red-500 hover:text-red-400"
                  title="Delete milestone"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-medium text-white">
                      {milestone.title}
                    </h3>

                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                        milestoneStatusStyles[milestone.status]
                      }`}
                    >
                      {milestone.status}
                    </span>
                  </div>

                  {milestone.description && (
                    <p className="mt-2 text-sm text-slate-400">
                      {milestone.description}
                    </p>
                  )}

                  {milestone.dueDate && (
                    <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <CalendarDays className="h-3.5 w-3.5" />
                      Due {new Date(milestone.dueDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {viewMode === "constellation" && activeMilestone && (
        <div className="mt-5 rounded-xl border border-purple-500/20 bg-purple-500/5 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-purple-400">
                Selected milestone
              </p>

              <h3 className="mt-2 text-lg font-semibold text-white">
                {activeMilestone.title}
              </h3>

              <span
                className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-medium ${
                  milestoneStatusStyles[activeMilestone.status]
                }`}
              >
                {activeMilestone.status}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSelectedMilestone(activeMilestone)}
              className="rounded-lg border border-slate-700 p-2 text-slate-400 transition hover:border-purple-500 hover:text-purple-400"
              title="Edit milestone"
            >
              <Pencil className="h-4 w-4" />
            </button>
          </div>

          {activeMilestone.description && (
            <p className="mt-4 text-sm text-slate-400">
              {activeMilestone.description}
            </p>
          )}

          {activeMilestone.dueDate && (
            <p className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <CalendarDays className="h-4 w-4" />
              Due {new Date(activeMilestone.dueDate).toLocaleDateString()}
            </p>
          )}
        </div>
      )}
      {isCreateModalOpen && (
        <CreateMilestoneModal
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={onCreateMilestone}
        />
      )}

      {selectedMilestone && (
        <EditMilestoneModal
          milestone={selectedMilestone}
          onClose={() => setSelectedMilestone(null)}
          onSubmit={onUpdateMilestone}
        />
      )}

      {milestoneToDelete && (
        <DeleteMilestoneModal
          milestone={milestoneToDelete}
          onClose={() => setMilestoneToDelete(null)}
          onConfirm={onDeleteMilestone}
        />
      )}
    </section>
  );
}
