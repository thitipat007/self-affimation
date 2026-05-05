"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FolderHeart } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import type { Category } from "@/modules/categories/types";
import { useCategories } from "@/modules/categories/api/use-categories";
import { CategoryCard } from "./CategoryCard";
import { EditCategorySheet } from "./EditCategorySheet";
import { DeleteCategoryDialog } from "./DeleteCategoryDialog";
import { AddCategorySheet } from "./AddCategorySheet";

interface CategoryGridProps {
  initialData: Category[];
}

export function CategoryGrid({ initialData }: CategoryGridProps) {
  const router = useRouter();
  const { data, isLoading } = useCategories({ initialData });

  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  if (isLoading && !data) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    );
  }

  const categories = data ?? [];

  if (categories.length === 0) {
    return (
      <>
        <EmptyState
          icon={FolderHeart}
          title="ยังไม่มีหมวดหมู่"
          description="สร้างหมวดหมู่แรกเพื่อเริ่มต้น"
          action={{ label: "สร้างหมวดหมู่", onClick: () => setAddOpen(true) }}
          className="min-h-56"
        />
        <AddCategorySheet open={addOpen} onOpenChange={setAddOpen} />
      </>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            onSelect={() => router.push(`/categories/${category.id}`)}
            onEdit={() => setEditing(category)}
            onDelete={() => setDeleting(category)}
          />
        ))}
      </div>

      <EditCategorySheet category={editing} onClose={() => setEditing(null)} />
      <DeleteCategoryDialog
        category={deleting}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
