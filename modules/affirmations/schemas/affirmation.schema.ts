import { z } from "zod";

export const AFFIRMATION_TEXT_MAX = 500;

export const affirmationSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "กรุณาเขียนประโยคของคุณ")
    .max(AFFIRMATION_TEXT_MAX, `ประโยคต้องไม่เกิน ${AFFIRMATION_TEXT_MAX} ตัวอักษร`),
  categoryId: z.string().min(1, "กรุณาเลือกหมวดหมู่"),
});

export type AffirmationInput = z.infer<typeof affirmationSchema>;

export const updateAffirmationSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "กรุณาเขียนประโยคของคุณ")
    .max(AFFIRMATION_TEXT_MAX, `ประโยคต้องไม่เกิน ${AFFIRMATION_TEXT_MAX} ตัวอักษร`),
});

export type UpdateAffirmationInput = z.infer<typeof updateAffirmationSchema>;

export const affirmationResponseSchema = z.object({
  id: z.string(),
  text: z.string(),
  categoryId: z.string(),
  userId: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const affirmationListSchema = z.array(affirmationResponseSchema);
