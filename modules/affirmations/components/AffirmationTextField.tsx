"use client";

import { useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AFFIRMATION_TEXT_MAX } from "@/modules/affirmations/schemas/affirmation.schema";

interface AffirmationTextFieldProps {
  idPrefix?: string;
}

type FormValues = { text: string };

export function AffirmationTextField({
  idPrefix = "affirmation",
}: AffirmationTextFieldProps) {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<FormValues>();

  const value = watch("text") ?? "";
  const textError = errors.text?.message;

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`${idPrefix}-text`}>ข้อความประโยค</Label>
      <Textarea
        id={`${idPrefix}-text`}
        rows={5}
        autoComplete="off"
        placeholder="เขียนคำพูดดี ๆ ให้ตัวเอง..."
        maxLength={AFFIRMATION_TEXT_MAX}
        aria-invalid={Boolean(textError) || undefined}
        aria-describedby={textError ? `${idPrefix}-text-error` : `${idPrefix}-text-hint`}
        {...register("text")}
      />
      <div className="flex items-center justify-between">
        {textError ? (
          <p
            id={`${idPrefix}-text-error`}
            role="alert"
            className="text-xs text-destructive"
          >
            {textError}
          </p>
        ) : (
          <span id={`${idPrefix}-text-hint`} className="text-xs text-muted-foreground">
            ไม่เกิน {AFFIRMATION_TEXT_MAX} ตัวอักษร
          </span>
        )}
        <span className="text-xs text-muted-foreground">
          {value.length}/{AFFIRMATION_TEXT_MAX}
        </span>
      </div>
    </div>
  );
}
