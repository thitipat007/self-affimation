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
  affirmationSchema,
  type AffirmationInput,
} from "@/modules/affirmations/schemas/affirmation.schema";
import { useCreateAffirmation } from "@/modules/affirmations/api/use-affirmations";
import { AffirmationTextField } from "./AffirmationTextField";

interface AddAffirmationSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categoryId: string;
}

export function AddAffirmationSheet({
  open,
  onOpenChange,
  categoryId,
}: AddAffirmationSheetProps) {
  const form = useForm<AffirmationInput>({
    resolver: zodResolver(affirmationSchema),
    defaultValues: { text: "", categoryId },
    mode: "onSubmit",
  });

  const create = useCreateAffirmation(categoryId);

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      await create.mutateAsync({ ...values, categoryId });
      form.reset({ text: "", categoryId });
      onOpenChange(false);
    } catch {
      toast.error("เพิ่มประโยคไม่สำเร็จ");
    }
  });

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          form.reset({ text: "", categoryId });
        }
        onOpenChange(nextOpen);
      }}
    >
      <SheetContent side="bottom" className="rounded-t-3xl pb-6">
        <SheetHeader>
          <SheetTitle>ประโยคใหม่</SheetTitle>
          <SheetDescription>
            เขียนคำพูดดี ๆ ที่อยากบอกตัวเองในแต่ละวัน
          </SheetDescription>
        </SheetHeader>

        <FormProvider {...form}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 px-4">
            <AffirmationTextField idPrefix="add-affirmation" />

            <SheetFooter className="px-0">
              <Button
                type="submit"
                disabled={create.isPending}
                className="h-11 w-full"
              >
                {create.isPending ? "กำลังบันทึก..." : "เพิ่มประโยค"}
              </Button>
            </SheetFooter>
          </form>
        </FormProvider>
      </SheetContent>
    </Sheet>
  );
}
