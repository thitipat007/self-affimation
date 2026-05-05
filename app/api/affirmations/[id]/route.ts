import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth-stub";
import { updateAffirmationSchema } from "@/modules/affirmations/schemas/affirmation.schema";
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

async function assertOwned(id: string, userId: string) {
  const existing = await prisma.affirmation.findUnique({ where: { id } });
  if (!existing) {
    return {
      response: NextResponse.json(
        { code: "NOT_FOUND", message: "Affirmation not found" },
        { status: 404 }
      ),
      row: null,
    };
  }
  if (existing.userId !== userId) {
    return {
      response: NextResponse.json(
        { code: "FORBIDDEN", message: "Forbidden" },
        { status: 403 }
      ),
      row: null,
    };
  }
  return { response: null, row: existing };
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const userId = await getCurrentUserId();

  const guard = await assertOwned(id, userId);
  if (guard.response) return guard.response;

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
    input = updateAffirmationSchema.parse(payload);
  } catch (err) {
    if (err instanceof ZodError) {
      return NextResponse.json(
        { code: "VALIDATION_ERROR", message: err.issues[0]?.message ?? "Invalid" },
        { status: 400 }
      );
    }
    throw err;
  }

  const updated = await prisma.affirmation.update({
    where: { id },
    data: { text: input.text },
  });

  return NextResponse.json(toDto(updated));
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const userId = await getCurrentUserId();

  const guard = await assertOwned(id, userId);
  if (guard.response) return guard.response;

  await prisma.affirmation.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
