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
  updateAffirmationSchema,
  type UpdateAffirmationInput,
} from "@/modules/affirmations/schemas/affirmation.schema";
import { useUpdateAffirmation } from "@/modules/affirmations/api/use-affirmations";
import type { Affirmation } from "@/modules/affirmations/types";
import { AffirmationTextField } from "./AffirmationTextField";

interface EditAffirmationSheetProps {
  affirmation: Affirmation | null;
  categoryId: string;
  onClose: () => void;
}

export function EditAffirmationSheet({
  affirmation,
  categoryId,
  onClose,
}: EditAffirmationSheetProps) {
  const form = useForm<UpdateAffirmationInput>({
    resolver: zodResolver(updateAffirmationSchema),
    defaultValues: { text: "" },
    mode: "onSubmit",
  });

  const update = useUpdateAffirmation(categoryId);

  useEffect(() => {
    if (affirmation) {
      form.reset({ text: affirmation.text });
    }
  }, [affirmation, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!affirmation) return;
    try {
      await update.mutateAsync({ id: affirmation.id, input: values });
      onClose();
    } catch {
      toast.error("แก้ไขประโยคไม่สำเร็จ");
    }
  });

  return (
    <Sheet
      open={affirmation !== null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <SheetContent side="bottom" className="rounded-t-3xl pb-6">
        <SheetHeader>
          <SheetTitle>แก้ไขประโยค</SheetTitle>
          <SheetDescription>ปรับข้อความให้ตรงใจคุณยิ่งขึ้น</SheetDescription>
        </SheetHeader>

        <FormProvider {...form}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 px-4">
            <AffirmationTextField idPrefix="edit-affirmation" />

            <SheetFooter className="px-0">
              <Button
                type="submit"
                disabled={update.isPending}
                className="h-11 w-full"
              >
                {update.isPending ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
              </Button>
            </SheetFooter>
          </form>
        </FormProvider>
      </SheetContent>
    </Sheet>
  );
}
