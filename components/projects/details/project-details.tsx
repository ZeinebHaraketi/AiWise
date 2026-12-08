"use client";

import { useEffect, useState } from "react";
import type {
  Project,
  ProjectInput,
} from "@/features/projects/types/project.types";
import { projectService } from "@/features/projects/services/project.service";
import { EditProjectModal } from "@/components/projects/modals/edit-project-modal";

import { taskService } from "@/features/projects/services/task.service";
import { milestoneService } from "@/features/projects/services/milestone.service";

import type { Task, TaskInput } from "@/features/projects/types/task.types";
import type {
  Milestone,
  MilestoneInput,
} from "@/features/projects/types/milestone.types";

import { ProjectHeader } from "@/components/projects/details/sections/project-header";
import { ProjectOverview } from "@/components/projects/details/sections/project-overview";
import { ProjectStatistics } from "@/components/projects/details/sections/project-statistics";
import { useRouter } from "next/navigation";

import { ProjectTasks } from "@/components/projects/details/sections/project-tasks";
import { ProjectMilestones } from "@/components/projects/details/sections/project-milestones";

type ProjectDetailsProps = {
  projectId: string;
};

export function ProjectDetails({ projectId }: ProjectDetailsProps) {
  const router = useRouter();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    async function loadProject() {
      try {
        setIsLoading(true);
        setError(null);

        const [projectData, tasksData, milestonesData] = await Promise.all([
          projectService.getProject(projectId),
          taskService.getTasks(projectId),
          milestoneService.getMilestones(projectId),
        ]);

        setProject(projectData);
        setTasks(tasksData);
        setMilestones(milestonesData);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Unable to load project.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadProject();
  }, [projectId]);

  async function handleUpdateProject(data: ProjectInput) {
    const updatedProject = await projectService.updateProject(projectId, data);

    setProject(updatedProject);
    setIsEditModalOpen(false);
  }

  async function handleCreateTask(data: Omit<TaskInput, "projectId">) {
    const newTask = await taskService.createTask(projectId, data);

    setTasks((currentTasks) => [...currentTasks, newTask]);
  }

  async function handleUpdateTask(
    taskId: string,
    data: Partial<Omit<TaskInput, "projectId">>,
  ) {
    const updatedTask = await taskService.updateTask(projectId, taskId, data);

    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? updatedTask : task)),
    );
  }

  async function handleDeleteTask(taskId: string) {
    await taskService.deleteTask(projectId, taskId);

    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== taskId),
    );
  }

  async function handleCreateMilestone(
    data: Omit<MilestoneInput, "projectId">,
  ) {
    const newMilestone = await milestoneService.createMilestone(
      projectId,
      data,
    );

    setMilestones((currentMilestones) => [...currentMilestones, newMilestone]);
  }

  async function handleUpdateMilestone(
    milestoneId: string,
    data: Partial<Omit<MilestoneInput, "projectId">>,
  ) {
    const updatedMilestone = await milestoneService.updateMilestone(
      projectId,
      milestoneId,
      data,
    );

    setMilestones((currentMilestones) =>
      currentMilestones.map((milestone) =>
        milestone.id === milestoneId ? updatedMilestone : milestone,
      ),
    );
  }

  async function handleDeleteMilestone(milestoneId: string) {
    await milestoneService.deleteMilestone(projectId, milestoneId);

    setMilestones((currentMilestones) =>
      currentMilestones.filter((milestone) => milestone.id !== milestoneId),
    );
  }

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter((task) => task.status === "Done").length;

  const pendingTasks = tasks.filter(
    (task) => task.status !== "Done" && task.status !== "Cancelled",
  ).length;

  const totalMilestones = milestones.length;

  if (isLoading) {
    return <div className="p-8 text-slate-400">Loading project...</div>;
  }

  if (error || !project) {
    return (
      <div className="p-8 text-red-400">{error ?? "Project not found."}</div>
    );
  }

  return (
    <div className="space-y-6">
      <ProjectHeader
        project={project}
        onEdit={() => setIsEditModalOpen(true)}
        onBack={() => router.push("/projects")}
      />

      <ProjectOverview project={project} />

      <ProjectStatistics
        totalTasks={totalTasks}
        completedTasks={completedTasks}
        pendingTasks={pendingTasks}
        totalMilestones={totalMilestones}
      />

      <ProjectTasks
        tasks={tasks}
        milestones={milestones}
        onCreateTask={handleCreateTask}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
      />
      <ProjectMilestones
        milestones={milestones}
        projectProgress={project.progress}
        onCreateMilestone={handleCreateMilestone}
        onUpdateMilestone={handleUpdateMilestone}
        onDeleteMilestone={handleDeleteMilestone}
      />
      {isEditModalOpen && (
        <EditProjectModal
          project={project}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdateProject}
        />
      )}
    </div>
  );
}
