"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import type { Affirmation } from "@/modules/affirmations/types";
import { useAffirmations } from "@/modules/affirmations/api/use-affirmations";
import { AffirmationListItem } from "./AffirmationListItem";
import { AddAffirmationSheet } from "./AddAffirmationSheet";
import { EditAffirmationSheet } from "./EditAffirmationSheet";
import { DeleteAffirmationDialog } from "./DeleteAffirmationDialog";

interface AffirmationListProps {
  categoryId: string;
  initialData: Affirmation[];
}

export function AffirmationList({ categoryId, initialData }: AffirmationListProps) {
  const { data, isLoading } = useAffirmations(categoryId, { initialData });

  const [editing, setEditing] = useState<Affirmation | null>(null);
  const [deleting, setDeleting] = useState<Affirmation | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  if (isLoading && !data) {
    return (
      <ul className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <li key={i}>
            <Skeleton className="h-20 rounded-2xl" />
          </li>
        ))}
      </ul>
    );
  }

  const affirmations = data ?? [];

  if (affirmations.length === 0) {
    return (
      <>
        <EmptyState
          icon={Sparkles}
          title="ยังไม่มีประโยค"
          description="เพิ่มประโยคแรกในหมวดหมู่นี้"
          action={{ label: "เพิ่มประโยค", onClick: () => setAddOpen(true) }}
          className="min-h-56"
        />
        <AddAffirmationSheet
          open={addOpen}
          onOpenChange={setAddOpen}
          categoryId={categoryId}
        />
      </>
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-3">
        {affirmations.map((affirmation) => (
          <AffirmationListItem
            key={affirmation.id}
            affirmation={affirmation}
            onEdit={() => setEditing(affirmation)}
            onDelete={() => setDeleting(affirmation)}
          />
        ))}
      </ul>

      <EditAffirmationSheet
        affirmation={editing}
        categoryId={categoryId}
        onClose={() => setEditing(null)}
      />
      <DeleteAffirmationDialog
        affirmation={deleting}
        categoryId={categoryId}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
