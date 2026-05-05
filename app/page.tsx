import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/auth-stub";
import { GradientBlobBackground } from "@/components/shared/GradientBlobBackground";
import { CategoryGrid } from "@/modules/categories/components/CategoryGrid";
import { AddCategoryFab } from "@/modules/categories/components/AddCategoryFab";
import type { Category } from "@/modules/categories/types";

export const dynamic = "force-dynamic";

async function loadCategories(): Promise<Category[]> {
  const userId = await getCurrentUserId();
  const rows = await prisma.category.findMany({
    where: { userId },
    include: { _count: { select: { affirmations: true } } },
    orderBy: { createdAt: "desc" },
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    emoji: row.emoji,
    userId: row.userId,
    createdAt: row.createdAt.toISOString(),
    affirmationCount: row._count.affirmations,
  }));
}

export default async function HomePage() {
  const categories = await loadCategories();

  return (
    <GradientBlobBackground className="flex flex-1 flex-col">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-5 pt-10 pb-28">
        <header className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">วันนี้</p>
          <h1 className="font-heading text-2xl font-medium text-foreground">
            หมวดหมู่ของคุณ
          </h1>
        </header>

        <section aria-label="หมวดหมู่ทั้งหมด">
          <CategoryGrid initialData={categories} />
        </section>
      </main>

      <AddCategoryFab />
    </GradientBlobBackground>
  );
}
