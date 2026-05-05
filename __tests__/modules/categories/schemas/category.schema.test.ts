import { categorySchema } from "@/modules/categories/schemas/category.schema";

describe("categorySchema", () => {
  it("accepts valid input", () => {
    const result = categorySchema.safeParse({
      name: "Morning",
      emoji: "🌅",
    });
    expect(result.success).toBe(true);
  });

  it("trims whitespace from name", () => {
    const result = categorySchema.safeParse({
      name: "   Hello   ",
      emoji: "🌅",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Hello");
    }
  });

  it("rejects empty name", () => {
    const result = categorySchema.safeParse({ name: "", emoji: "🌅" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("กรุณาระบุชื่อหมวดหมู่");
    }
  });

  it("rejects whitespace-only name", () => {
    const result = categorySchema.safeParse({ name: "    ", emoji: "🌅" });
    expect(result.success).toBe(false);
  });

  it("rejects name longer than 50 characters", () => {
    const result = categorySchema.safeParse({
      name: "x".repeat(51),
      emoji: "🌅",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        "ชื่อต้องไม่เกิน 50 ตัวอักษร"
      );
    }
  });

  it("accepts name exactly 50 characters", () => {
    const result = categorySchema.safeParse({
      name: "x".repeat(50),
      emoji: "🌅",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty emoji", () => {
    const result = categorySchema.safeParse({ name: "Morning", emoji: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("กรุณาเลือกอีโมจิ");
    }
  });

  it("rejects missing fields", () => {
    const result = categorySchema.safeParse({});
    expect(result.success).toBe(false);
  });
});
