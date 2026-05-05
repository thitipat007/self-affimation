"use client";

import { Menu } from "@base-ui/react/menu";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Category } from "@/modules/categories/types";

interface CategoryCardProps {
  category: Category;
  onEdit: () => void;
  onDelete: () => void;
  onSelect?: () => void;
}

export function formatCategoryCount(count: number): string {
  return count === 0 ? "ยังไม่มีประโยค" : `${count} ประโยค`;
}

export function CategoryCard({
  category,
  onEdit,
  onDelete,
  onSelect,
}: CategoryCardProps) {
  const countLabel = formatCategoryCount(category.affirmationCount);

  return (
    <div
      data-slot="category-card"
      className={cn(
        "group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-border/40 bg-card/70 p-4 text-left shadow-sm backdrop-blur-md transition",
        "hover:bg-card/85 hover:shadow-md focus-within:ring-2 focus-within:ring-ring/50"
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-label={`${category.emoji} ${category.name}, ${countLabel}`}
        className="flex flex-1 flex-col items-start gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <span aria-hidden className="text-3xl leading-none">
          {category.emoji}
        </span>
        <span className="line-clamp-2 font-heading text-sm font-medium text-foreground">
          {category.name}
        </span>
        <span className="text-xs text-muted-foreground">{countLabel}</span>
      </button>

      <div className="absolute top-2 right-2">
        <Menu.Root>
          <Menu.Trigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="ตัวเลือกหมวดหมู่"
              />
            }
          >
            <MoreVertical />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner sideOffset={4} align="end">
              <Menu.Popup
                className={cn(
                  "z-50 min-w-32 rounded-lg border border-border bg-popover p-1 text-sm text-popover-foreground shadow-md outline-none",
                  "data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
                )}
              >
                <Menu.Item
                  onClick={onEdit}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 outline-none transition",
                    "data-highlighted:bg-muted"
                  )}
                >
                  <Pencil className="size-4" aria-hidden />
                  <span>แก้ไข</span>
                </Menu.Item>
                <Menu.Item
                  onClick={onDelete}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-destructive outline-none transition",
                    "data-highlighted:bg-destructive/10"
                  )}
                >
                  <Trash2 className="size-4" aria-hidden />
                  <span>ลบ</span>
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>
    </div>
  );
}
