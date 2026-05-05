"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddAffirmationSheet } from "./AddAffirmationSheet";

interface AddAffirmationFabProps {
  categoryId: string;
}

export function AddAffirmationFab({ categoryId }: AddAffirmationFabProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        size="icon-lg"
        aria-label="เพิ่มประโยคใหม่"
        onClick={() => setOpen(true)}
        className="fixed right-5 bottom-6 z-30 size-14 rounded-full shadow-lg"
      >
        <Plus className="size-6" />
      </Button>

      <AddAffirmationSheet
        open={open}
        onOpenChange={setOpen}
        categoryId={categoryId}
      />
    </>
  );
}
