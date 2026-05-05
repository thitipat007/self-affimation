import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth-stub";
import { categorySchema } from "@/modules/categories/schemas/category.schema";
import type { Category } from "@/modules/categories/types";

type CategoryRow = {
  id: string;
  name: string;
  emoji: string;
  userId: string;
  createdAt: Date;
  _count: { affirmations: number };
};

function toCategoryDto(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    emoji: row.emoji,
    userId: row.userId,
    createdAt: row.createdAt.toISOString(),
    affirmationCount: row._count.affirmations,
  };
}

async function assertOwnedCategory(id: string, userId: string) {
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { code: "NOT_FOUND", message: "Category not found" },
      { status: 404 }
    );
  }
  if (existing.userId !== userId) {
    return NextResponse.json(
      { code: "FORBIDDEN", message: "Forbidden" },
      { status: 403 }
    );
  }
  return null;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const userId = await getCurrentUserId();

  const guard = await assertOwnedCategory(id, userId);
  if (guard) return guard;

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
    input = categorySchema.parse(payload);
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { code: "VALIDATION_ERROR", message: err.issues[0]?.message ?? "Invalid" },
        { status: 400 }
      );
    }
    throw err;
  }

  const updated = await prisma.category.update({
    where: { id },
    data: input,
    include: { _count: { select: { affirmations: true } } },
  });

  return NextResponse.json(toCategoryDto(updated));
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const userId = await getCurrentUserId();

  const guard = await assertOwnedCategory(id, userId);
  if (guard) return guard;

  await prisma.category.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
