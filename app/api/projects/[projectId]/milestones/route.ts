import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateProjectProgress } from "@/features/projects/utils/project-progress.utils";

type RouteContext = {
  params: Promise<{ projectId: string }>;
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

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId } = await context.params;

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId: session.user.id,
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const milestones = await prisma.projectMilestone.findMany({
      where: { projectId },
      orderBy: { position: "asc" },
    });

    return NextResponse.json({ milestones });
  } catch (error) {
    console.error("Milestones GET error:", error);

    return NextResponse.json(
      { error: "Unable to load milestones" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId } = await context.params;

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId: session.user.id,
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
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

    if (Object.keys(data).some((key) => !allowedFields.includes(key))) {
      return NextResponse.json(
        { error: "Unknown milestone field" },
        { status: 400 },
      );
    }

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

    if (
      data.description !== undefined &&
      data.description !== null &&
      (typeof data.description !== "string" || data.description.length > 1000)
    ) {
      return NextResponse.json(
        { error: "Description must not exceed 1000 characters" },
        { status: 400 },
      );
    }

    if (
      data.status !== undefined &&
      (typeof data.status !== "string" ||
        !milestoneStatuses.includes(data.status))
    ) {
      return NextResponse.json(
        { error: "Invalid milestone status" },
        { status: 400 },
      );
    }

    if (!isValidDate(data.dueDate)) {
      return NextResponse.json({ error: "Invalid due date" }, { status: 400 });
    }

    if (
      data.position !== undefined &&
      (typeof data.position !== "number" ||
        !Number.isInteger(data.position) ||
        data.position < 0)
    ) {
      return NextResponse.json(
        { error: "Position must be a non-negative integer" },
        { status: 400 },
      );
    }

    const milestone = await prisma.projectMilestone.create({
      data: {
        title: data.title.trim(),
        description:
          typeof data.description === "string" ? data.description.trim() : null,
        status: typeof data.status === "string" ? data.status : "Pending",
        dueDate:
          typeof data.dueDate === "string" && data.dueDate
            ? new Date(data.dueDate)
            : null,
        position: typeof data.position === "number" ? data.position : 0,
        projectId,
      },
    });

    const progress = await updateProjectProgress(projectId);

    return NextResponse.json({ milestone, progress }, { status: 201 });
  } catch (error) {
    console.error("Milestones POST error:", error);

    return NextResponse.json(
      { error: "Unable to create milestone" },
      { status: 500 },
    );
  }
}
