"use client";

import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  categorySchema,
  type CategoryInput,
} from "@/modules/categories/schemas/category.schema";
import { useUpdateCategory } from "@/modules/categories/api/use-categories";
import type { Category } from "@/modules/categories/types";
import { CategoryFormFields } from "./CategoryFormFields";

interface EditCategorySheetProps {
  category: Category | null;
  onClose: () => void;
}

export function EditCategorySheet({ category, onClose }: EditCategorySheetProps) {
  const form = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", emoji: "" },
    mode: "onSubmit",
  });

  const update = useUpdateCategory();

  useEffect(() => {
    if (category) {
      form.reset({ name: category.name, emoji: category.emoji });
    }
  }, [category, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!category) return;
    try {
      await update.mutateAsync({ id: category.id, input: values });
      onClose();
    } catch {
      toast.error("แก้ไขหมวดหมู่ไม่สำเร็จ");
    }
  });

  return (
    <Sheet
      open={category !== null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <SheetContent side="bottom" className="rounded-t-3xl pb-6">
        <SheetHeader>
          <SheetTitle>แก้ไขหมวดหมู่</SheetTitle>
          <SheetDescription>
            ปรับชื่อหรืออีโมจิตามที่ต้องการ
          </SheetDescription>
        </SheetHeader>

        <FormProvider {...form}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 px-4">
            <CategoryFormFields idPrefix="edit-category" />

            <SheetFooter className="px-0">
              <Button
                type="submit"
                disabled={update.isPending}
                className="h-11 w-full"
              >
                {update.isPending ? "กำลังบันทึก..." : "บันทึก"}
              </Button>
            </SheetFooter>
          </form>
        </FormProvider>
      </SheetContent>
    </Sheet>
  );
}
