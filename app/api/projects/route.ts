
import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

function isValidOptionalString(
  value: unknown,
  maxLength: number,
) {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.length <= maxLength)
  );
}

function isValidDate(value: unknown) {
  if (value === undefined || value === null || value === "") {
    return true;
  }

  return (
    typeof value === "string" &&
    !Number.isNaN(Date.parse(value))
  );
}

function isValidStringArray(value: unknown) {
  return (
    value === undefined ||
    (Array.isArray(value) &&
      value.every(
        (item) =>
          typeof item === "string" &&
          item.trim().length > 0 &&
          item.length <= 50,
      ) &&
      value.length <= 30)
  );
}

function isValidUrl(value: unknown) {
  if (value === undefined || value === null || value === "") {
    return true;
  }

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

export async function GET() {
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

    const projects = await prisma.project.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json({ projects });
  } catch (error) {
    console.error("Projects GET error:", error);

    return NextResponse.json(
      { error: "Unable to load projects" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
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

    if (Object.keys(data).some((key) => !allowedFields.includes(key))) {
      return NextResponse.json(
        { error: "Unknown project field" },
        { status: 400 },
      );
    }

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

    if (!isValidOptionalString(data.description, 1000)) {
      return NextResponse.json(
        { error: "Description must not exceed 1000 characters" },
        { status: 400 },
      );
    }

    if (!isValidOptionalString(data.goal, 1000)) {
      return NextResponse.json(
        { error: "Goal must not exceed 1000 characters" },
        { status: 400 },
      );
    }

    if (
      data.category !== undefined &&
      (typeof data.category !== "string" ||
        data.category.trim().length === 0 ||
        data.category.length > 50)
    ) {
      return NextResponse.json(
        { error: "Invalid category" },
        { status: 400 },
      );
    }

    if (
      data.status !== undefined &&
      (typeof data.status !== "string" ||
        !projectStatuses.includes(data.status))
    ) {
      return NextResponse.json(
        { error: "Invalid project status" },
        { status: 400 },
      );
    }

    if (
      data.priority !== undefined &&
      (typeof data.priority !== "string" ||
        !projectPriorities.includes(data.priority))
    ) {
      return NextResponse.json(
        { error: "Invalid project priority" },
        { status: 400 },
      );
    }

    if (
      data.progress !== undefined &&
      (typeof data.progress !== "number" ||
        !Number.isInteger(data.progress) ||
        data.progress < 0 ||
        data.progress > 100)
    ) {
      return NextResponse.json(
        { error: "Progress must be an integer between 0 and 100" },
        { status: 400 },
      );
    }

    if (
      !isValidDate(data.startDate) ||
      !isValidDate(data.dueDate)
    ) {
      return NextResponse.json(
        { error: "Invalid project date" },
        { status: 400 },
      );
    }

    if (
      data.startDate &&
      data.dueDate &&
      new Date(data.dueDate as string) < new Date(data.startDate as string)
    ) {
      return NextResponse.json(
        { error: "Due date cannot be earlier than start date" },
        { status: 400 },
      );
    }

    if (
      !isValidStringArray(data.tags) ||
      !isValidStringArray(data.techStack)
    ) {
      return NextResponse.json(
        { error: "Invalid tags or tech stack" },
        { status: 400 },
      );
    }

    if (
      !isValidUrl(data.githubUrl) ||
      !isValidUrl(data.demoUrl)
    ) {
      return NextResponse.json(
        { error: "Invalid project URL" },
        { status: 400 },
      );
    }

    const project = await prisma.project.create({
      data: {
        name: data.name.trim(),
        description:
          typeof data.description === "string"
            ? data.description.trim()
            : null,
        goal:
          typeof data.goal === "string"
            ? data.goal.trim()
            : null,
        category:
          typeof data.category === "string"
            ? data.category.trim()
            : "General",
        status:
          typeof data.status === "string"
            ? data.status
            : "Draft",
        priority:
          typeof data.priority === "string"
            ? data.priority
            : "Medium",
        progress:
          typeof data.progress === "number"
            ? data.progress
            : 0,
        startDate:
          typeof data.startDate === "string" && data.startDate
            ? new Date(data.startDate)
            : null,
        dueDate:
          typeof data.dueDate === "string" && data.dueDate
            ? new Date(data.dueDate)
            : null,
        tags: Array.isArray(data.tags)
          ? (data.tags as string[]).map((tag) => tag.trim())
          : [],
        techStack: Array.isArray(data.techStack)
          ? (data.techStack as string[]).map((item) => item.trim())
          : [],
        githubUrl:
          typeof data.githubUrl === "string" && data.githubUrl
            ? data.githubUrl.trim()
            : null,
        demoUrl:
          typeof data.demoUrl === "string" && data.demoUrl
            ? data.demoUrl.trim()
            : null,
        userId: session.user.id,
      },
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error("Projects POST error:", error);

    return NextResponse.json(
      { error: "Unable to create project" },
      { status: 500 },
    );
  }
}
