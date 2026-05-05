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
import { useDeleteAffirmation } from "@/modules/affirmations/api/use-affirmations";
import type { Affirmation } from "@/modules/affirmations/types";

interface DeleteAffirmationDialogProps {
  affirmation: Affirmation | null;
  categoryId: string;
  onClose: () => void;
}

export function DeleteAffirmationDialog({
  affirmation,
  categoryId,
  onClose,
}: DeleteAffirmationDialogProps) {
  const remove = useDeleteAffirmation(categoryId);

  const handleConfirm = async () => {
    if (!affirmation) return;
    try {
      await remove.mutateAsync(affirmation.id);
      onClose();
    } catch {
      toast.error("ลบประโยคไม่สำเร็จ");
    }
  };

  return (
    <Dialog
      open={affirmation !== null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ลบประโยคนี้?</DialogTitle>
          <DialogDescription>
            ประโยคนี้จะถูกลบออกถาวร — แต่คุณเขียนใหม่ได้เสมอ
          </DialogDescription>
        </DialogHeader>

        {affirmation && (
          <p className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground line-clamp-4">
            {affirmation.text}
          </p>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={remove.isPending}>
            ไม่ลบ
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={remove.isPending}
          >
            {remove.isPending ? "กำลังลบ..." : "ลบประโยค"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
