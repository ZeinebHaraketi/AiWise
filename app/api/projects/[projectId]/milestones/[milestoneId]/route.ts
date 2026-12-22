import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateProjectProgress } from "@/features/projects/utils/project-progress.utils";

type RouteContext = {
  params: Promise<{
    projectId: string;
    milestoneId: string;
  }>;
};

const milestoneStatuses = ["Pending", "In Progress", "Completed"];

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

    const { projectId, milestoneId } = await context.params;

    const existingMilestone = await prisma.projectMilestone.findFirst({
      where: {
        id: milestoneId,
        projectId,
        project: {
          userId: session.user.id,
        },
      },
    });

    if (!existingMilestone) {
      return NextResponse.json(
        { error: "Milestone not found" },
        { status: 404 },
      );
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
      "dueDate",
      "position",
    ];

    if (
      Object.keys(data).length === 0 ||
      Object.keys(data).some((key) => !allowedFields.includes(key))
    ) {
      return NextResponse.json(
        { error: "Invalid or empty milestone update" },
        { status: 400 },
      );
    }

    const updateData: {
      title?: string;
      description?: string | null;
      status?: string;
      dueDate?: Date | null;
      position?: number;
    } = {};

    if ("title" in data) {
      if (
        typeof data.title !== "string" ||
        data.title.trim().length === 0 ||
        data.title.trim().length > 100
      ) {
        return NextResponse.json(
          { error: "Title must contain between 1 and 100 characters" },
          { status: 400 },
        );
      }

      updateData.title = data.title.trim();
    }

    if ("description" in data) {
      if (
        data.description !== null &&
        (typeof data.description !== "string" || data.description.length > 1000)
      ) {
        return NextResponse.json(
          { error: "Invalid description" },
          { status: 400 },
        );
      }

      updateData.description =
        typeof data.description === "string" ? data.description.trim() : null;
    }

    if ("status" in data) {
      if (
        typeof data.status !== "string" ||
        !milestoneStatuses.includes(data.status)
      ) {
        return NextResponse.json(
          { error: "Invalid milestone status" },
          { status: 400 },
        );
      }

      updateData.status = data.status;
    }

    if ("dueDate" in data) {
      if (!isValidDate(data.dueDate)) {
        return NextResponse.json(
          { error: "Invalid due date" },
          { status: 400 },
        );
      }

      updateData.dueDate =
        typeof data.dueDate === "string" && data.dueDate
          ? new Date(data.dueDate)
          : null;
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

    const milestone = await prisma.projectMilestone.update({
      where: { id: milestoneId },
      data: updateData,
    });

    const progress = await updateProjectProgress(projectId);

    return NextResponse.json({ milestone, progress });
  } catch (error) {
    console.error("Milestones PATCH error:", error);

    return NextResponse.json(
      { error: "Unable to update milestone" },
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

    const { projectId, milestoneId } = await context.params;

    const existingMilestone = await prisma.projectMilestone.findFirst({
      where: {
        id: milestoneId,
        projectId,
        project: {
          userId: session.user.id,
        },
      },
    });

    if (!existingMilestone) {
      return NextResponse.json(
        { error: "Milestone not found" },
        { status: 404 },
      );
    }

    await prisma.projectMilestone.delete({
      where: { id: milestoneId },
    });

    const progress = await updateProjectProgress(projectId);

    return NextResponse.json({
      message: "Milestone deleted successfully",
      progress,
    });
  } catch (error) {
    console.error("Milestones DELETE error:", error);

    return NextResponse.json(
      { error: "Unable to delete milestone" },
      { status: 500 },
    );
  }
}
