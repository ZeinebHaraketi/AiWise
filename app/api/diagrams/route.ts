import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const diagramTypes = [
  "Class",
  "Use Case",
  "Sequence",
  "Activity",
  "Component",
  "C4",
];

const diagramStatuses = ["Draft", "Completed"];

function isValidOptionalString(value: unknown, maxLength: number) {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "string" && value.length <= maxLength)
  );
}

function isValidUMLContent(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const content = value as Record<string, unknown>;

  if (
    !Array.isArray(content.nodes) ||
    !Array.isArray(content.edges) ||
    !content.viewport ||
    typeof content.viewport !== "object" ||
    Array.isArray(content.viewport)
  ) {
    return false;
  }

  const viewport = content.viewport as Record<string, unknown>;

  return (
    typeof viewport.x === "number" &&
    Number.isFinite(viewport.x) &&
    typeof viewport.y === "number" &&
    Number.isFinite(viewport.y) &&
    typeof viewport.zoom === "number" &&
    Number.isFinite(viewport.zoom) &&
    viewport.zoom > 0 &&
    viewport.zoom <= 4 &&
    content.nodes.length <= 200 &&
    content.edges.length <= 500
  );
}

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const diagrams = await prisma.diagram.findMany({
      where: {
        userId: session.user.id,
      },
      select: {
        id: true,
        name: true,
        description: true,
        type: true,
        status: true,
        projectId: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json({ diagrams });
  } catch (error) {
    console.error("Diagrams GET error:", error);

    return NextResponse.json(
      { error: "Unable to load diagrams" },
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
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
      "type",
      "projectId",
      "content",
    ];

    if (Object.keys(data).some((key) => !allowedFields.includes(key))) {
      return NextResponse.json(
        { error: "Unknown diagram field" },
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

    if (typeof data.type !== "string" || !diagramTypes.includes(data.type)) {
      return NextResponse.json(
        { error: "Invalid diagram type" },
        { status: 400 },
      );
    }

    if (!isValidUMLContent(data.content)) {
      return NextResponse.json(
        { error: "Invalid UML diagram content" },
        { status: 400 },
      );
    }

    if (
      data.projectId !== undefined &&
      data.projectId !== null &&
      (typeof data.projectId !== "string" || data.projectId.trim().length === 0)
    ) {
      return NextResponse.json(
        { error: "Invalid project ID" },
        { status: 400 },
      );
    }

    if (typeof data.projectId === "string") {
      const project = await prisma.project.findFirst({
        where: {
          id: data.projectId,
          userId: session.user.id,
        },
        select: {
          id: true,
        },
      });

      if (!project) {
        return NextResponse.json(
          { error: "Project not found" },
          { status: 404 },
        );
      }
    }

    const diagram = await prisma.diagram.create({
      data: {
        name: data.name.trim(),
        description:
          typeof data.description === "string" ? data.description.trim() : null,
        type: data.type,
        status: "Draft",
        content:
          data.content as import("@/src/generated/prisma/client").Prisma.InputJsonValue,
        userId: session.user.id,
        projectId: typeof data.projectId === "string" ? data.projectId : null,
      },
    });

    return NextResponse.json({ diagram }, { status: 201 });
  } catch (error) {
    console.error("Diagrams POST error:", error);

    return NextResponse.json(
      { error: "Unable to create diagram" },
      { status: 500 },
    );
  }
}
