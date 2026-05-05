"use client";

import { Menu } from "@base-ui/react/menu";
import { MoreVertical, Pencil, Play, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Affirmation } from "@/modules/affirmations/types";

interface AffirmationListItemProps {
  affirmation: Affirmation;
  onPlay?: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function AffirmationListItem({
  affirmation,
  onPlay,
  onEdit,
  onDelete,
}: AffirmationListItemProps) {
  const isOptimistic = affirmation.id.startsWith("optimistic-");

  return (
    <li
      data-slot="affirmation-list-item"
      className={cn(
        "group relative flex items-start gap-3 rounded-2xl border border-border/40 bg-card/70 p-4 shadow-sm backdrop-blur-md transition",
        "hover:bg-card/85 hover:shadow-md focus-within:ring-2 focus-within:ring-ring/50",
        isOptimistic && "opacity-70"
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="เริ่มอ่านประโยคนี้"
        onClick={onPlay}
        disabled={isOptimistic || !onPlay}
        className="mt-0.5 shrink-0 text-primary"
      >
        <Play className="size-4" aria-hidden />
      </Button>

      <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-foreground">
        {affirmation.text}
      </p>

      <div className="shrink-0">
        <Menu.Root>
          <Menu.Trigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="ตัวเลือกประโยค"
                disabled={isOptimistic}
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
    </li>
  );
}
