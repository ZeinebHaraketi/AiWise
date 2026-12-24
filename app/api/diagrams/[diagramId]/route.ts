import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/src/generated/prisma/client";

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

type RouteContext = {
  params: Promise<{ diagramId: string }>;
};


export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { diagramId } = await params;

    if (!diagramId || diagramId.length > 100) {
      return NextResponse.json(
        { error: "Invalid diagram ID" },
        { status: 400 },
      );
    }

    const diagram = await prisma.diagram.findFirst({
      where: {
        id: diagramId,
        userId: session.user.id,
      },
    });

    if (!diagram) {
      return NextResponse.json({ error: "Diagram not found" }, { status: 404 });
    }

    return NextResponse.json({ diagram });
  } catch (error) {
    console.error("Diagrams GET error:", error);

    return NextResponse.json(
      { error: "Unable to load diagram" },
      { status: 500 },
    );
  }
}


export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { diagramId } = await params;

    if (!diagramId || diagramId.length > 100) {
      return NextResponse.json(
        { error: "Invalid diagram ID" },
        { status: 400 },
      );
    }

    const existingDiagram = await prisma.diagram.findFirst({
      where: {
        id: diagramId,
        userId: session.user.id,
      },
      select: {
        id: true,
      },
    });

    if (!existingDiagram) {
      return NextResponse.json({ error: "Diagram not found" }, { status: 404 });
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }

    const data = body as Record<string, unknown>;

    const allowedFields = ["name", "description", "status", "content"];

    if (
      Object.keys(data).length === 0 ||
      Object.keys(data).some((key) => !allowedFields.includes(key))
    ) {
      return NextResponse.json(
        { error: "Invalid or empty diagram update" },
        { status: 400 },
      );
    }

    if (
      data.name !== undefined &&
      (typeof data.name !== "string" ||
        data.name.trim().length === 0 ||
        data.name.trim().length > 100)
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

    if (
      data.status !== undefined &&
      (typeof data.status !== "string" ||
        !diagramStatuses.includes(data.status))
    ) {
      return NextResponse.json(
        { error: "Invalid diagram status" },
        { status: 400 },
      );
    }

    if (data.content !== undefined && !isValidUMLContent(data.content)) {
      return NextResponse.json(
        { error: "Invalid UML diagram content" },
        { status: 400 },
      );
    }

    const diagram = await prisma.diagram.update({
      where: {
        id: existingDiagram.id,
      },
      data: {
        ...(data.name !== undefined && {
          name: (data.name as string).trim(),
        }),
        ...(data.description !== undefined && {
          description:
            typeof data.description === "string"
              ? data.description.trim()
              : null,
        }),
        ...(data.status !== undefined && {
          status: data.status as string,
        }),
        ...(data.content !== undefined && {
          content: data.content as Prisma.InputJsonValue,
        }),
      },
    });

    return NextResponse.json({ diagram });
  } catch (error) {
    console.error("Diagrams PATCH error:", error);

    return NextResponse.json(
      { error: "Unable to update diagram" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { diagramId } = await params;

    if (!diagramId || diagramId.length > 100) {
      return NextResponse.json(
        { error: "Invalid diagram ID" },
        { status: 400 },
      );
    }

    const result = await prisma.diagram.deleteMany({
      where: {
        id: diagramId,
        userId: session.user.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json({ error: "Diagram not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Diagram deleted successfully" });
  } catch (error) {
    console.error("Diagrams DELETE error:", error);

    return NextResponse.json(
      { error: "Unable to delete diagram" },
      { status: 500 },
    );
  }
}
