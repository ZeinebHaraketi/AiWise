import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const preferences = await prisma.userPreferences.upsert({
      where: {
        userId: user.id,
      },
      update: {},
      create: {
        userId: user.id,
      },
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        createdAt: user.createdAt,
      },
      preferences,
    });
  } catch (error) {
    console.error("Settings GET error:", error);

    return NextResponse.json(
      { error: "Unable to load settings" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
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

    if ("email" in data) {
      return NextResponse.json(
        { error: "Email cannot be changed through this endpoint" },
        { status: 400 },
      );
    }

    const allowedFields = [
      "name",
      "role",
      "appearance",
      "language",
      "timezone",
      "productUpdates",
      "weeklyDigest",
      "securityAlerts",
    ];

    if (Object.keys(data).some((key) => !allowedFields.includes(key))) {
      return NextResponse.json(
        { error: "Unknown settings field" },
        { status: 400 },
      );
    }

    const userData: { name?: string } = {};
    const preferencesData: {
      role?: string | null;
      appearance?: string;
      language?: string;
      timezone?: string;
      productUpdates?: boolean;
      weeklyDigest?: boolean;
      securityAlerts?: boolean;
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

      userData.name = data.name.trim();
    }

    if ("role" in data) {
      if (
        data.role !== null &&
        (typeof data.role !== "string" || data.role.length > 100)
      ) {
        return NextResponse.json({ error: "Invalid role" }, { status: 400 });
      }

      preferencesData.role = data.role as string | null;
    }

    for (const field of ["appearance", "language", "timezone"] as const) {
      if (field in data) {
        const value = data[field];

        if (
          typeof value !== "string" ||
          value.trim().length === 0 ||
          value.length > 100
        ) {
          return NextResponse.json(
            { error: `Invalid ${field}` },
            { status: 400 },
          );
        }

        preferencesData[field] = value.trim();
      }
    }

    for (const field of [
      "productUpdates",
      "weeklyDigest",
      "securityAlerts",
    ] as const) {
      if (field in data) {
        if (typeof data[field] !== "boolean") {
          return NextResponse.json(
            { error: `Invalid ${field}` },
            { status: 400 },
          );
        }

        preferencesData[field] = data[field];
      }
    }

    if (
      Object.keys(userData).length === 0 &&
      Object.keys(preferencesData).length === 0
    ) {
      return NextResponse.json(
        { error: "No valid settings provided" },
        { status: 400 },
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: {
          id: session.user.id,
        },
        data: userData,
      });

      const preferences = await tx.userPreferences.upsert({
        where: {
          userId: session.user.id,
        },
        update: preferencesData,
        create: {
          userId: session.user.id,
          ...preferencesData,
        },
      });

      return { user, preferences };
    });

    return NextResponse.json({
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        image: result.user.image,
      },
      preferences: result.preferences,
    });
  } catch (error) {
    console.error("Settings PATCH error:", error);

    return NextResponse.json(
      { error: "Unable to update settings" },
      { status: 500 },
    );
  }
}
