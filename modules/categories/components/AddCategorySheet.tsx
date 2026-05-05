"use client";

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
import { useCreateCategory } from "@/modules/categories/api/use-categories";
import { CategoryFormFields } from "./CategoryFormFields";

interface AddCategorySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddCategorySheet({ open, onOpenChange }: AddCategorySheetProps) {
  const form = useForm<CategoryInput>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", emoji: "" },
    mode: "onSubmit",
  });

  const create = useCreateCategory();

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      await create.mutateAsync(values);
      form.reset({ name: "", emoji: "" });
      onOpenChange(false);
    } catch {
      toast.error("สร้างหมวดหมู่ไม่สำเร็จ");
    }
  });

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          form.reset({ name: "", emoji: "" });
        }
        onOpenChange(nextOpen);
      }}
    >
      <SheetContent side="bottom" className="rounded-t-3xl pb-6">
        <SheetHeader>
          <SheetTitle>หมวดหมู่ใหม่</SheetTitle>
          <SheetDescription>
            ตั้งชื่อและเลือกอีโมจิที่สื่อความหมายของหมวดหมู่นี้
          </SheetDescription>
        </SheetHeader>

        <FormProvider {...form}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 px-4">
            <CategoryFormFields idPrefix="add-category" />

            <SheetFooter className="px-0">
              <Button
                type="submit"
                disabled={create.isPending}
                className="h-11 w-full"
              >
                {create.isPending ? "กำลังสร้าง..." : "สร้างหมวดหมู่"}
              </Button>
            </SheetFooter>
          </form>
        </FormProvider>
      </SheetContent>
    </Sheet>
  );
}
