"use client";

import { useEffect, useState } from "react";
import type { Project, ProjectInput } from "@/types/project.types";
import { projectService } from "@/features/projects/services/project.service";
import { EditProjectModal } from "@/components/projects/modals/edit-project-modal";

import { taskService } from "@/features/projects/services/task.service";
import { milestoneService } from "@/features/projects/services/milestone.service";

import type { Task, TaskInput } from "@/types/task.types";
import type { Milestone, MilestoneInput } from "@/types/milestone.types";

import { ProjectHeader } from "@/components/projects/details/sections/project-header";
import { ProjectOverview } from "@/components/projects/details/sections/project-overview";
import { ProjectStatistics } from "@/components/projects/details/sections/project-statistics";
import { useRouter } from "next/navigation";

import { ProjectTasks } from "@/components/projects/details/sections/project-tasks";
import { ProjectMilestones } from "@/components/projects/details/sections/project-milestones";

import { ProjectTimeline } from "@/components/projects/details/timeline/project-timeline";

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
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string | null>(
    null,
  );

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
    const result = await taskService.createTask(projectId, data);

    setTasks((currentTasks) => [...currentTasks, result.task]);

    setProject((currentProject) =>
      currentProject
        ? { ...currentProject, progress: result.progress }
        : currentProject,
    );
  }

  async function handleUpdateTask(
    taskId: string,
    data: Partial<Omit<TaskInput, "projectId">>,
  ) {
    const result = await taskService.updateTask(projectId, taskId, data);

    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? result.task : task)),
    );

    setProject((currentProject) =>
      currentProject
        ? { ...currentProject, progress: result.progress }
        : currentProject,
    );
  }

  async function handleDeleteTask(taskId: string) {
    const progress = await taskService.deleteTask(projectId, taskId);

    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== taskId),
    );

    setProject((currentProject) =>
      currentProject ? { ...currentProject, progress } : currentProject,
    );
  }

  async function handleCreateMilestone(
    data: Omit<MilestoneInput, "projectId">,
  ) {
    const result = await milestoneService.createMilestone(projectId, data);

    setMilestones((currentMilestones) => [
      ...currentMilestones,
      result.milestone,
    ]);

    setProject((currentProject) =>
      currentProject
        ? { ...currentProject, progress: result.progress }
        : currentProject,
    );
  }

  async function handleUpdateMilestone(
    milestoneId: string,
    data: Partial<Omit<MilestoneInput, "projectId">>,
  ) {
    const result = await milestoneService.updateMilestone(
      projectId,
      milestoneId,
      data,
    );

    setMilestones((currentMilestones) =>
      currentMilestones.map((milestone) =>
        milestone.id === milestoneId ? result.milestone : milestone,
      ),
    );

    setProject((currentProject) =>
      currentProject
        ? { ...currentProject, progress: result.progress }
        : currentProject,
    );
  }

  async function handleDeleteMilestone(milestoneId: string) {
    const progress = await milestoneService.deleteMilestone(
      projectId,
      milestoneId,
    );

    setMilestones((currentMilestones) =>
      currentMilestones.filter((milestone) => milestone.id !== milestoneId),
    );

    setProject((currentProject) =>
      currentProject ? { ...currentProject, progress } : currentProject,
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
        selectedTaskId={selectedTaskId}
        onTaskSelectionHandled={() => setSelectedTaskId(null)}
        onCreateTask={handleCreateTask}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
      />
      <ProjectMilestones
        milestones={milestones}
        projectProgress={project.progress}
        selectedMilestoneId={selectedMilestoneId}
        onMilestoneSelectionHandled={() => setSelectedMilestoneId(null)}
        onCreateMilestone={handleCreateMilestone}
        onUpdateMilestone={handleUpdateMilestone}
        onDeleteMilestone={handleDeleteMilestone}
      />

      <ProjectTimeline
        project={project}
        tasks={tasks}
        milestones={milestones}
        onSelectTask={setSelectedTaskId}
        onSelectMilestone={setSelectedMilestoneId}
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
