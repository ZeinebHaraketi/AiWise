import type { Task } from "@/types/task.types";
import {
  taskPriorityStyles,
  taskStatusStyles,
} from "@/features/projects/constants/task.constants";
import { useEffect, useState } from "react";
import { CreateTaskModal } from "@/components/projects/modals/create-task-modal";
import type { TaskInput } from "@/types/task.types";
import { EditTaskModal } from "@/components/projects/modals/edit-task-modal";
import { DeleteTaskModal } from "@/components/projects/modals/delete-task-modal";
import type { Milestone } from "@/types/milestone.types";

import { CalendarDays } from "lucide-react";

type ProjectTasksProps = {
  tasks: Task[];
  selectedTaskId?: string | null;
  onTaskSelectionHandled?: () => void;
  milestones: Milestone[];
  onCreateTask: (data: Omit<TaskInput, "projectId">) => Promise<void>;
  onUpdateTask: (
    taskId: string,
    data: Partial<Omit<TaskInput, "projectId">>,
  ) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
};

export function ProjectTasks({
  tasks,
  selectedTaskId,
  onTaskSelectionHandled,
  milestones,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
}: ProjectTasksProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  useEffect(() => {
    if (!selectedTaskId) return;

    const task = tasks.find((item) => item.id === selectedTaskId);

    if (task) {
      setSelectedTask(task);
      onTaskSelectionHandled?.();
    }
  }, [selectedTaskId, tasks, onTaskSelectionHandled]);

  const todoTasks = tasks.filter((task) => task.status === "Todo").length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress",
  ).length;

  const completedTasks = tasks.filter((task) => task.status === "Done").length;

  return (
    <section className="space-y-6">
      {/* Tasks Management */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Tasks Management</h2>

          <p className="mt-1 text-sm text-slate-400">
            Organize, track, and manage your project tasks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-purple-500"
        >
          + New Task
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
          <p className="text-sm text-slate-400">Todo</p>
          <p className="mt-4 text-3xl font-bold text-white">{todoTasks}</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
          <p className="text-sm text-slate-400">In Progress</p>
          <p className="mt-4 text-3xl font-bold text-white">
            {inProgressTasks}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
          <p className="text-sm text-slate-400">Completed</p>
          <p className="mt-4 text-3xl font-bold text-white">{completedTasks}</p>
        </div>
      </div>

      {/* Tasks List */}
      <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
        <div className="mb-5">
          <h3 className="text-lg font-semibold text-white">All Tasks</h3>
          <p className="mt-1 text-sm text-slate-400">
            View and manage all tasks in this project.
          </p>
        </div>

        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <p className="text-sm font-medium text-slate-300">No tasks yet</p>
            <p className="mt-2 text-sm text-slate-500">
              Create your first task to start organizing this project.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-white/10 bg-[#080b16] p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h4 className="font-medium text-white">{task.title}</h4>

                    {task.description && (
                      <p className="mt-1 text-sm text-slate-400">
                        {task.description}
                      </p>
                    )}

                    {task.dueDate && (
                      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                        <CalendarDays size={14} />
                        <span>
                          Due{" "}
                          {new Date(task.dueDate).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${taskStatusStyles[task.status]}`}
                    >
                      {task.status}
                    </span>

                    <span
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${taskPriorityStyles[task.priority]}`}
                    >
                      {task.priority}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedTask(task)}
                      className="rounded-lg border border-white/10 px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-purple-500/40 hover:text-purple-300"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setTaskToDelete(task)}
                      className="rounded-lg border border-rose-500/20 px-3 py-1 text-xs font-medium text-rose-400 transition hover:border-rose-500/40 hover:bg-rose-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isCreateModalOpen && (
        <CreateTaskModal
          milestones={milestones}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={onCreateTask}
        />
      )}

      {selectedTask && (
        <EditTaskModal
          task={selectedTask}
          milestones={milestones}
          onClose={() => setSelectedTask(null)}
          onSubmit={onUpdateTask}
        />
      )}

      {taskToDelete && (
        <DeleteTaskModal
          task={taskToDelete}
          onClose={() => setTaskToDelete(null)}
          onConfirm={onDeleteTask}
        />
      )}
    </section>
  );
}
