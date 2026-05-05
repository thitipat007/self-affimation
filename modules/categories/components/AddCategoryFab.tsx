"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddCategorySheet } from "./AddCategorySheet";

export function AddCategoryFab() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        size="icon-lg"
        aria-label="สร้างหมวดหมู่ใหม่"
        onClick={() => setOpen(true)}
        className="fixed right-5 bottom-6 z-30 size-14 rounded-full shadow-lg"
      >
        <Plus className="size-6" />
      </Button>

      <AddCategorySheet open={open} onOpenChange={setOpen} />
    </>
  );
}
