import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth-stub";
import { buttonVariants } from "@/components/ui/button";
import { GradientBlobBackground } from "@/components/shared/GradientBlobBackground";
import { cn } from "@/lib/utils";
import { AffirmationList } from "@/modules/affirmations/components/AffirmationList";
import { AddAffirmationFab } from "@/modules/affirmations/components/AddAffirmationFab";
import type { Affirmation } from "@/modules/affirmations/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ categoryId: string }>;
}

async function loadCategoryWithAffirmations(categoryId: string, userId: string) {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    include: {
      affirmations: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!category || category.userId !== userId) {
    return null;
  }

  const affirmations: Affirmation[] = category.affirmations.map((row) => ({
    id: row.id,
    text: row.text,
    categoryId: row.categoryId,
    userId: row.userId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  return {
    category: {
      id: category.id,
      name: category.name,
      emoji: category.emoji,
    },
    affirmations,
  };
}

export default async function CategoryDetailPage({ params }: PageProps) {
  const { categoryId } = await params;
  const userId = await getCurrentUserId();
  const data = await loadCategoryWithAffirmations(categoryId, userId);

  if (!data) {
    notFound();
  }

  return (
    <GradientBlobBackground className="flex flex-1 flex-col">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-5 pt-6 pb-28">
        <header className="flex flex-col gap-4">
          <Link
            href="/"
            aria-label="กลับสู่หน้าหลัก"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "self-start gap-1 px-2 text-muted-foreground"
            )}
          >
            <ChevronLeft className="size-4" aria-hidden />
            กลับ
          </Link>

          <div className="flex items-center gap-3">
            <span aria-hidden className="text-4xl leading-none">
              {data.category.emoji}
            </span>
            <h1 className="font-heading text-2xl font-medium text-foreground">
              {data.category.name}
            </h1>
          </div>
        </header>

        <section aria-label={`ประโยคในหมวดหมู่ ${data.category.name}`}>
          <AffirmationList
            categoryId={data.category.id}
            initialData={data.affirmations}
          />
        </section>
      </main>

      <AddAffirmationFab categoryId={data.category.id} />
    </GradientBlobBackground>
  );
}
