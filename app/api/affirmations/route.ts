import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth-stub";
import { affirmationSchema } from "@/modules/affirmations/schemas/affirmation.schema";
import type { Affirmation } from "@/modules/affirmations/types";

type AffirmationRow = {
  id: string;
  text: string;
  categoryId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
};

function toDto(row: AffirmationRow): Affirmation {
  return {
    id: row.id,
    text: row.text,
    categoryId: row.categoryId,
    userId: row.userId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function GET(request: Request) {
  const userId = await getCurrentUserId();
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("categoryId");

  if (!categoryId) {
    return NextResponse.json(
      { code: "MISSING_CATEGORY_ID", message: "categoryId is required" },
      { status: 400 }
    );
  }

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category || category.userId !== userId) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Category not found" },
      { status: 404 }
    );
  }

  const rows = await prisma.affirmation.findMany({
    where: { categoryId, userId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(rows.map(toDto));
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { code: "INVALID_JSON", message: "Invalid JSON body" },
      { status: 400 }
    );
  }

  let input;
  try {
    input = affirmationSchema.parse(payload);
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { code: "VALIDATION_ERROR", message: err.issues[0]?.message ?? "Invalid" },
        { status: 400 }
      );
    }
    throw err;
  }

  const userId = await getCurrentUserId();

  const category = await prisma.category.findUnique({
    where: { id: input.categoryId },
  });
  if (!category || category.userId !== userId) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Category not found" },
      { status: 404 }
    );
  }

  const created = await prisma.affirmation.create({
    data: { text: input.text, categoryId: input.categoryId, userId },
  });

  return NextResponse.json(toDto(created), { status: 201 });
}
