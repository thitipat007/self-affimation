import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "กรุณาระบุชื่อหมวดหมู่")
    .max(50, "ชื่อต้องไม่เกิน 50 ตัวอักษร"),
  emoji: z.string().min(1, "กรุณาเลือกอีโมจิ"),
});

export type CategoryInput = z.infer<typeof categorySchema>;

export const categoryResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  emoji: z.string(),
  userId: z.string(),
  createdAt: z.string(),
  affirmationCount: z.number().int().nonnegative(),
});

export const categoryListSchema = z.array(categoryResponseSchema);
