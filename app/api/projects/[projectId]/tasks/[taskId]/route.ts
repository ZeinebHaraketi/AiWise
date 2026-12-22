import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateProjectProgress } from "@/features/projects/utils/project-progress.utils";

type RouteContext = {
  params: Promise<{
    projectId: string;
    taskId: string;
  }>;
};

const taskStatuses = ["Todo", "In Progress", "In Review", "Done", "Cancelled"];

const taskPriorities = ["Low", "Medium", "High", "Critical"];

function isValidDate(value: unknown) {
  if (value === undefined || value === null || value === "") {
    return true;
  }

  if (typeof value !== "string") {
    return false;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return false;
  }

  const [, year, month, day] = match;

  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));

  return (
    date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day)
  );
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId, taskId } = await context.params;

    const existingTask = await prisma.projectTask.findFirst({
      where: {
        id: taskId,
        projectId,
        project: {
          userId: session.user.id,
        },
      },
    });

    if (!existingTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }

    const data = body as Record<string, unknown>;

    const allowedFields = [
      "title",
      "description",
      "status",
      "priority",
      "dueDate",
      "milestoneId",
      "position",
    ];

    if (
      Object.keys(data).length === 0 ||
      Object.keys(data).some((key) => !allowedFields.includes(key))
    ) {
      return NextResponse.json(
        { error: "Invalid or empty task update" },
        { status: 400 },
      );
    }

    const updateData: {
      title?: string;
      description?: string | null;
      status?: string;
      priority?: string;
      dueDate?: Date | null;
      milestoneId?: string | null;
      position?: number;
      completedAt?: Date | null;
    } = {};

    if ("title" in data) {
      if (
        typeof data.title !== "string" ||
        data.title.trim().length === 0 ||
        data.title.trim().length > 150
      ) {
        return NextResponse.json(
          { error: "Title must contain between 1 and 150 characters" },
          { status: 400 },
        );
      }

      updateData.title = data.title.trim();
    }

    if ("description" in data) {
      if (
        data.description !== null &&
        (typeof data.description !== "string" || data.description.length > 2000)
      ) {
        return NextResponse.json(
          { error: "Invalid description" },
          { status: 400 },
        );
      }

      updateData.description =
        typeof data.description === "string"
          ? data.description.trim() || null
          : null;
    }

    if ("status" in data) {
      if (
        typeof data.status !== "string" ||
        !taskStatuses.includes(data.status)
      ) {
        return NextResponse.json(
          { error: "Invalid task status" },
          { status: 400 },
        );
      }

      updateData.status = data.status;

      if (data.status === "Done") {
        updateData.completedAt =
          existingTask.status === "Done" && existingTask.completedAt
            ? existingTask.completedAt
            : new Date();
      } else {
        updateData.completedAt = null;
      }
    }

    if ("priority" in data) {
      if (
        typeof data.priority !== "string" ||
        !taskPriorities.includes(data.priority)
      ) {
        return NextResponse.json(
          { error: "Invalid task priority" },
          { status: 400 },
        );
      }

      updateData.priority = data.priority;
    }

    if ("dueDate" in data) {
      if (!isValidDate(data.dueDate)) {
        return NextResponse.json(
          { error: "Invalid due date" },
          { status: 400 },
        );
      }

      if (typeof data.dueDate === "string" && data.dueDate !== "") {
        updateData.dueDate = new Date(data.dueDate);
      } else {
        updateData.dueDate = null;
      }
    }

    if ("milestoneId" in data) {
      if (
        data.milestoneId !== null &&
        (typeof data.milestoneId !== "string" ||
          data.milestoneId.trim().length === 0)
      ) {
        return NextResponse.json(
          { error: "Invalid milestone ID" },
          { status: 400 },
        );
      }

      const milestoneId =
        typeof data.milestoneId === "string" ? data.milestoneId : null;

      if (milestoneId) {
        const milestone = await prisma.projectMilestone.findFirst({
          where: {
            id: milestoneId,
            projectId,
          },
        });

        if (!milestone) {
          return NextResponse.json(
            { error: "Milestone not found in this project" },
            { status: 400 },
          );
        }
      }

      updateData.milestoneId = milestoneId;
    }

    if ("position" in data) {
      if (
        typeof data.position !== "number" ||
        !Number.isInteger(data.position) ||
        data.position < 0
      ) {
        return NextResponse.json(
          { error: "Position must be a non-negative integer" },
          { status: 400 },
        );
      }

      updateData.position = data.position;
    }

    const task = await prisma.projectTask.update({
      where: { id: taskId },
      data: updateData,
    });

    const progress = await updateProjectProgress(projectId);

    return NextResponse.json({ task, progress });
  } catch (error) {
    console.error("Tasks PATCH error:", error);

    return NextResponse.json(
      { error: "Unable to update task" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId, taskId } = await context.params;

    const existingTask = await prisma.projectTask.findFirst({
      where: {
        id: taskId,
        projectId,
        project: {
          userId: session.user.id,
        },
      },
    });

    if (!existingTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    await prisma.projectTask.delete({
      where: { id: taskId },
    });

    const progress = await updateProjectProgress(projectId);

    return NextResponse.json({
      message: "Task deleted successfully",
      progress,
    });
  } catch (error) {
    console.error("Tasks DELETE error:", error);

    return NextResponse.json(
      { error: "Unable to delete task" },
      { status: 500 },
    );
  }
}
