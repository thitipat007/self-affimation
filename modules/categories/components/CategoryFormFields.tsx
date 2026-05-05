"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Smile } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CategoryInput } from "@/modules/categories/schemas/category.schema";

const EmojiPicker = dynamic(() => import("emoji-picker-react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 items-center justify-center rounded-lg bg-muted text-sm text-muted-foreground">
      กำลังโหลด...
    </div>
  ),
});

interface CategoryFormFieldsProps {
  idPrefix?: string;
}

export function CategoryFormFields({ idPrefix = "category" }: CategoryFormFieldsProps) {
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<CategoryInput>();

  const [pickerOpen, setPickerOpen] = useState(false);
  const emoji = watch("emoji");

  const nameError = errors.name?.message;
  const emojiError = errors.emoji?.message;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-name`}>ชื่อหมวดหมู่</Label>
        <Input
          id={`${idPrefix}-name`}
          autoComplete="off"
          placeholder="เช่น เริ่มต้นวันด้วยพลัง"
          aria-invalid={Boolean(nameError) || undefined}
          aria-describedby={nameError ? `${idPrefix}-name-error` : undefined}
          {...register("name")}
        />
        {nameError && (
          <p
            id={`${idPrefix}-name-error`}
            role="alert"
            className="text-xs text-destructive"
          >
            {nameError}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-emoji-trigger`}>เลือกอีโมจิ</Label>
        <Button
          id={`${idPrefix}-emoji-trigger`}
          type="button"
          variant="outline"
          aria-invalid={Boolean(emojiError) || undefined}
          aria-describedby={emojiError ? `${idPrefix}-emoji-error` : undefined}
          aria-expanded={pickerOpen}
          onClick={() => setPickerOpen((prev) => !prev)}
          className={cn("h-12 justify-start gap-2 px-3 text-base")}
        >
          {emoji ? (
            <span aria-hidden className="text-2xl leading-none">
              {emoji}
            </span>
          ) : (
            <Smile className="size-5 text-muted-foreground" aria-hidden />
          )}
          <span className={cn(emoji ? "text-foreground" : "text-muted-foreground")}>
            {emoji ? emoji : "เลือกอีโมจิ"}
          </span>
        </Button>
        {emojiError && (
          <p
            id={`${idPrefix}-emoji-error`}
            role="alert"
            className="text-xs text-destructive"
          >
            {emojiError}
          </p>
        )}

        {pickerOpen && (
          <div className="mt-2 overflow-hidden rounded-lg border border-border">
            <EmojiPicker
              width="100%"
              height={320}
              onEmojiClick={(data) => {
                setValue("emoji", data.emoji, { shouldValidate: true });
                setPickerOpen(false);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
