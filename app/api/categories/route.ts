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

export async function GET() {
  const userId = await getCurrentUserId();
  const rows = await prisma.category.findMany({
    where: { userId },
    include: { _count: { select: { affirmations: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(rows.map(toCategoryDto));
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

  const userId = await getCurrentUserId();
  const created = await prisma.category.create({
    data: { ...input, userId },
    include: { _count: { select: { affirmations: true } } },
  });

  return NextResponse.json(toCategoryDto(created), { status: 201 });
}
