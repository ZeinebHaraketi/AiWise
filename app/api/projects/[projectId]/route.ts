
import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

const projectStatuses = [
  "Draft",
  "Planned",
  "In Progress",
  "On Hold",
  "Completed",
  "Archived",
];

const projectPriorities = [
  "Low",
  "Medium",
  "High",
  "Critical",
];

function isValidOptionalString(value: unknown, maxLength: number) {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.length <= maxLength)
  );
}

function isValidDate(value: unknown) {
  if (value === null || value === "") return true;

  return (
    typeof value === "string" &&
    !Number.isNaN(Date.parse(value))
  );
}

function isValidStringArray(value: unknown) {
  return (
    Array.isArray(value) &&
    value.length <= 30 &&
    value.every(
      (item) =>
        typeof item === "string" &&
        item.trim().length > 0 &&
        item.length <= 50,
    )
  );
}

function isValidUrl(value: unknown) {
  if (value === null || value === "") return true;

  if (typeof value !== "string" || value.length > 2048) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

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

    return NextResponse.json({ project });
  } catch (error) {
    console.error("Projects GET error:", error);

    return NextResponse.json(
      { error: "Unable to fetch project" },
      { status: 500 },
    );
  }
}


export async function PATCH(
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

    const existingProject = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId: session.user.id,
      },
    });

    if (!existingProject) {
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
      "name",
      "description",
      "goal",
      "category",
      "status",
      "priority",
      "progress",
      "startDate",
      "dueDate",
      "tags",
      "techStack",
      "githubUrl",
      "demoUrl",
    ];

    if (
      Object.keys(data).length === 0 ||
      Object.keys(data).some((key) => !allowedFields.includes(key))
    ) {
      return NextResponse.json(
        { error: "Invalid or empty project update" },
        { status: 400 },
      );
    }

    const updateData: {
      name?: string;
      description?: string | null;
      goal?: string | null;
      category?: string;
      status?: string;
      priority?: string;
      progress?: number;
      startDate?: Date | null;
      dueDate?: Date | null;
      tags?: string[];
      techStack?: string[];
      githubUrl?: string | null;
      demoUrl?: string | null;
    } = {};

    if ("name" in data) {
      if (
        typeof data.name !== "string" ||
        data.name.trim().length === 0 ||
        data.name.trim().length > 100
      ) {
        return NextResponse.json(
          { error: "Name must contain between 1 and 100 characters" },
          { status: 400 },
        );
      }

      updateData.name = data.name.trim();
    }

    if ("description" in data) {
      if (!isValidOptionalString(data.description, 1000)) {
        return NextResponse.json(
          { error: "Invalid description" },
          { status: 400 },
        );
      }

      updateData.description =
        typeof data.description === "string"
          ? data.description.trim()
          : null;
    }

    if ("goal" in data) {
      if (!isValidOptionalString(data.goal, 1000)) {
        return NextResponse.json(
          { error: "Invalid goal" },
          { status: 400 },
        );
      }

      updateData.goal =
        typeof data.goal === "string" ? data.goal.trim() : null;
    }

    if ("category" in data) {
      if (
        typeof data.category !== "string" ||
        data.category.trim().length === 0 ||
        data.category.length > 50
      ) {
        return NextResponse.json(
          { error: "Invalid category" },
          { status: 400 },
        );
      }

      updateData.category = data.category.trim();
    }

    if ("status" in data) {
      if (
        typeof data.status !== "string" ||
        !projectStatuses.includes(data.status)
      ) {
        return NextResponse.json(
          { error: "Invalid project status" },
          { status: 400 },
        );
      }

      updateData.status = data.status;
    }

    if ("priority" in data) {
      if (
        typeof data.priority !== "string" ||
        !projectPriorities.includes(data.priority)
      ) {
        return NextResponse.json(
          { error: "Invalid project priority" },
          { status: 400 },
        );
      }

      updateData.priority = data.priority;
    }

    if ("progress" in data) {
      if (
        typeof data.progress !== "number" ||
        !Number.isInteger(data.progress) ||
        data.progress < 0 ||
        data.progress > 100
      ) {
        return NextResponse.json(
          { error: "Progress must be an integer between 0 and 100" },
          { status: 400 },
        );
      }

      updateData.progress = data.progress;
    }

    if ("startDate" in data) {
      if (!isValidDate(data.startDate)) {
        return NextResponse.json(
          { error: "Invalid start date" },
          { status: 400 },
        );
      }

      updateData.startDate =
        typeof data.startDate === "string" && data.startDate
          ? new Date(data.startDate)
          : null;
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

    const effectiveStartDate =
      updateData.startDate !== undefined
        ? updateData.startDate
        : existingProject.startDate;

    const effectiveDueDate =
      updateData.dueDate !== undefined
        ? updateData.dueDate
        : existingProject.dueDate;

    if (
      effectiveStartDate &&
      effectiveDueDate &&
      effectiveDueDate < effectiveStartDate
    ) {
      return NextResponse.json(
        { error: "Due date cannot be earlier than start date" },
        { status: 400 },
      );
    }

    if ("tags" in data) {
      if (!isValidStringArray(data.tags)) {
        return NextResponse.json(
          { error: "Invalid tags" },
          { status: 400 },
        );
      }

      updateData.tags = (data.tags as string[]).map((tag) =>
        tag.trim(),
      );
    }

    if ("techStack" in data) {
      if (!isValidStringArray(data.techStack)) {
        return NextResponse.json(
          { error: "Invalid tech stack" },
          { status: 400 },
        );
      }

      updateData.techStack = (
        data.techStack as string[]
      ).map((item) => item.trim());
    }

    if ("githubUrl" in data) {
      if (!isValidUrl(data.githubUrl)) {
        return NextResponse.json(
          { error: "Invalid GitHub URL" },
          { status: 400 },
        );
      }

      updateData.githubUrl =
        typeof data.githubUrl === "string" && data.githubUrl
          ? data.githubUrl.trim()
          : null;
    }

    if ("demoUrl" in data) {
      if (!isValidUrl(data.demoUrl)) {
        return NextResponse.json(
          { error: "Invalid demo URL" },
          { status: 400 },
        );
      }

      updateData.demoUrl =
        typeof data.demoUrl === "string" && data.demoUrl
          ? data.demoUrl.trim()
          : null;
    }

    const project = await prisma.project.update({
      where: {
        id: projectId,
        userId: session.user.id,
      },
      data: updateData,
    });

    return NextResponse.json({ project });
  } catch (error) {
    console.error("Projects PATCH error:", error);

    return NextResponse.json(
      { error: "Unable to update project" },
      { status: 500 },
    );
  }
}

export async function DELETE(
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

    const existingProject = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId: session.user.id,
      },
    });

    if (!existingProject) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 },
      );
    }

    await prisma.project.delete({
      where: {
        id: projectId,
        userId: session.user.id,
      },
    });

    return NextResponse.json({
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Projects DELETE error:", error);

    return NextResponse.json(
      { error: "Unable to delete project" },
      { status: 500 },
    );
  }
}
