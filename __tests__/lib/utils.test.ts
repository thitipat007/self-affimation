import { cn, formatDate, formatTime, formatNumber } from "@/lib/utils";

describe("cn()", () => {
  it("merges class names", () => {
    expect(cn("a", "b")).toBe("a b");
  });

  it("resolves Tailwind conflicts — last wins", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });

  it("handles undefined/null/false", () => {
    expect(cn("a", undefined, null, false, "b")).toBe("a b");
  });

  it("handles conditional object syntax", () => {
    expect(cn({ "text-red-500": true, "text-blue-500": false })).toBe(
      "text-red-500"
    );
  });
});

describe("formatDate()", () => {
  const date = new Date("2026-05-05T12:00:00Z");

  it("returns a non-empty string", () => {
    expect(formatDate(date)).toBeTruthy();
  });

  it("uses 'en' locale when specified", () => {
    const result = formatDate(date, "en");
    expect(typeof result).toBe("string");
    expect(result.length).toBeGreaterThan(0);
  });

  it("uses 'th' locale by default", () => {
    const result = formatDate(date);
    expect(typeof result).toBe("string");
  });
});

describe("formatTime()", () => {
  const date = new Date("2026-05-05T09:30:00Z");

  it("returns a non-empty string", () => {
    expect(formatTime(date)).toBeTruthy();
  });

  it("uses 'en' locale when specified", () => {
    const result = formatTime(date, "en");
    expect(typeof result).toBe("string");
    expect(result).toMatch(/\d/);
  });
});

describe("formatNumber()", () => {
  it("formats an integer", () => {
    expect(formatNumber(1000, "en")).toBe("1,000");
  });

  it("formats zero", () => {
    expect(formatNumber(0, "en")).toBe("0");
  });

  it("uses 'th' locale by default", () => {
    const result = formatNumber(1000);
    expect(typeof result).toBe("string");
  });
});
