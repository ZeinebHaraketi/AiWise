import { prisma } from "@/lib/prisma";

type ProgressInput = {
  milestoneStatuses: string[];
  taskStatuses: string[];
};

export function calculateProjectProgress({
  milestoneStatuses,
  taskStatuses,
}: ProgressInput): number {
  const completedMilestones = milestoneStatuses.filter(
    (status) => status === "Completed",
  ).length;

  const eligibleTasks = taskStatuses.filter(
    (status) => status !== "Cancelled",
  );

  const completedTasks = eligibleTasks.filter(
    (status) => status === "Done",
  ).length;

  const hasMilestones = milestoneStatuses.length > 0;
  const hasTasks = eligibleTasks.length > 0;

  if (!hasMilestones && !hasTasks) {
    return 0;
  }

  const milestoneProgress = hasMilestones
    ? (completedMilestones / milestoneStatuses.length) * 100
    : 0;

  const taskProgress = hasTasks
    ? (completedTasks / eligibleTasks.length) * 100
    : 0;

  if (hasMilestones && hasTasks) {
    return Math.round(
      milestoneProgress * 0.6 + taskProgress * 0.4,
    );
  }

  return Math.round(
    hasMilestones ? milestoneProgress : taskProgress,
  );
}

export async function updateProjectProgress(
  projectId: string,
): Promise<number> {
  const [milestones, tasks] = await Promise.all([
    prisma.projectMilestone.findMany({
      where: { projectId },
      select: { status: true },
    }),
    prisma.projectTask.findMany({
      where: { projectId },
      select: { status: true },
    }),
  ]);

  const progress = calculateProjectProgress({
    milestoneStatuses: milestones.map((milestone) => milestone.status),
    taskStatuses: tasks.map((task) => task.status),
  });

  await prisma.project.update({
    where: { id: projectId },
    data: { progress },
  });

  return progress;
}