"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDeleteCategory } from "@/modules/categories/api/use-categories";
import type { Category } from "@/modules/categories/types";

interface DeleteCategoryDialogProps {
  category: Category | null;
  onClose: () => void;
}

export function DeleteCategoryDialog({ category, onClose }: DeleteCategoryDialogProps) {
  const remove = useDeleteCategory();

  const handleConfirm = async () => {
    if (!category) return;
    try {
      await remove.mutateAsync(category.id);
      onClose();
    } catch {
      toast.error("ลบหมวดหมู่ไม่สำเร็จ");
    }
  };

  const description =
    category && category.affirmationCount > 0
      ? `การลบจะลบประโยค ${category.affirmationCount} ข้อในหมวดหมู่นี้ทั้งหมดด้วย`
      : "การลบจะนำหมวดหมู่นี้ออกอย่างถาวร";

  return (
    <Dialog
      open={category !== null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ลบหมวดหมู่นี้?</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={remove.isPending}>
            ยกเลิก
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={remove.isPending}
          >
            {remove.isPending ? "กำลังลบ..." : "ลบทั้งหมด"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
