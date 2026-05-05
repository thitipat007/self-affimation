import {
  AFFIRMATION_TEXT_MAX,
  affirmationSchema,
  updateAffirmationSchema,
} from "@/modules/affirmations/schemas/affirmation.schema";

describe("affirmationSchema", () => {
  it("accepts valid input", () => {
    const result = affirmationSchema.safeParse({
      text: "I am enough",
      categoryId: "cat-1",
    });
    expect(result.success).toBe(true);
  });

  it("trims whitespace from text", () => {
    const result = affirmationSchema.safeParse({
      text: "   Be kind   ",
      categoryId: "cat-1",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.text).toBe("Be kind");
    }
  });

  it("rejects empty text", () => {
    const result = affirmationSchema.safeParse({ text: "", categoryId: "cat-1" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("กรุณาเขียนประโยคของคุณ");
    }
  });

  it("rejects whitespace-only text", () => {
    const result = affirmationSchema.safeParse({
      text: "    ",
      categoryId: "cat-1",
    });
    expect(result.success).toBe(false);
  });

  it(`rejects text longer than ${AFFIRMATION_TEXT_MAX} characters`, () => {
    const result = affirmationSchema.safeParse({
      text: "x".repeat(AFFIRMATION_TEXT_MAX + 1),
      categoryId: "cat-1",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        `ประโยคต้องไม่เกิน ${AFFIRMATION_TEXT_MAX} ตัวอักษร`
      );
    }
  });

  it("accepts text exactly at max length", () => {
    const result = affirmationSchema.safeParse({
      text: "x".repeat(AFFIRMATION_TEXT_MAX),
      categoryId: "cat-1",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty categoryId", () => {
    const result = affirmationSchema.safeParse({
      text: "Hello",
      categoryId: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("กรุณาเลือกหมวดหมู่");
    }
  });

  it("rejects missing fields", () => {
    const result = affirmationSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("updateAffirmationSchema", () => {
  it("accepts valid text", () => {
    const result = updateAffirmationSchema.safeParse({ text: "Hello" });
    expect(result.success).toBe(true);
  });

  it("rejects empty text", () => {
    const result = updateAffirmationSchema.safeParse({ text: "" });
    expect(result.success).toBe(false);
  });

  it("does not require categoryId", () => {
    const result = updateAffirmationSchema.safeParse({ text: "Hi" });
    expect(result.success).toBe(true);
  });
});
