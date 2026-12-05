
import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

const taskStatuses = [
  "Todo",
  "In Progress",
  "In Review",
  "Done",
  "Cancelled",
];

const taskPriorities = [
  "Low",
  "Medium",
  "High",
  "Critical",
];

export async function GET(
  _request: Request,
  context: RouteContext,
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const { projectId } = await context.params;

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId: session.user.id,
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 },
      );
    }

    const tasks = await prisma.projectTask.findMany({
      where: { projectId },
      orderBy: { position: "asc" },
    });

    return NextResponse.json({ tasks });
  } catch (error) {
    console.error("Tasks GET error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve tasks" },
      { status: 500 },
    );
  }
}

export async function POST(
  request: Request,
  context: RouteContext,
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const { projectId } = await context.params;

    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId: session.user.id,
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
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
      "priority",
      "dueDate",
      "milestoneId",
      "position",
    ];

    if (
      Object.keys(data).some(
        (key) => !allowedFields.includes(key),
      )
    ) {
      return NextResponse.json(
        { error: "Invalid task fields" },
        { status: 400 },
      );
    }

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

    if (
      data.description !== undefined &&
      data.description !== null &&
      (typeof data.description !== "string" ||
        data.description.length > 2000)
    ) {
      return NextResponse.json(
        { error: "Invalid description" },
        { status: 400 },
      );
    }

    const status =
      data.status === undefined ? "Todo" : data.status;

    if (
      typeof status !== "string" ||
      !taskStatuses.includes(status)
    ) {
      return NextResponse.json(
        { error: "Invalid task status" },
        { status: 400 },
      );
    }

    const priority =
      data.priority === undefined ? "Medium" : data.priority;

    if (
      typeof priority !== "string" ||
      !taskPriorities.includes(priority)
    ) {
      return NextResponse.json(
        { error: "Invalid task priority" },
        { status: 400 },
      );
    }

    if (
      data.dueDate !== undefined &&
      data.dueDate !== null &&
      data.dueDate !== "" &&
      (typeof data.dueDate !== "string" ||
        Number.isNaN(Date.parse(data.dueDate)))
    ) {
      return NextResponse.json(
        { error: "Invalid due date" },
        { status: 400 },
      );
    }

    if (
      data.milestoneId !== undefined &&
      data.milestoneId !== null &&
      (typeof data.milestoneId !== "string" ||
        data.milestoneId.trim().length === 0)
    ) {
      return NextResponse.json(
        { error: "Invalid milestone ID" },
        { status: 400 },
      );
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

    const milestoneId =
      typeof data.milestoneId === "string"
        ? data.milestoneId
        : null;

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

    const task = await prisma.projectTask.create({
      data: {
        title: data.title.trim(),
        description:
          typeof data.description === "string"
            ? data.description.trim() || null
            : null,
        status,
        priority,
        dueDate:
          typeof data.dueDate === "string" && data.dueDate
            ? new Date(data.dueDate)
            : null,
        completedAt: status === "Done" ? new Date() : null,
        position:
          typeof data.position === "number"
            ? data.position
            : 0,
        projectId,
        milestoneId,
      },
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error("Tasks POST error:", error);

    return NextResponse.json(
      { error: "Unable to create task" },
      { status: 500 },
    );
  }
}
