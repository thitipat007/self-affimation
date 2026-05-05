import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  CategoryCard,
  formatCategoryCount,
} from "@/modules/categories/components/CategoryCard";
import type { Category } from "@/modules/categories/types";

const baseCategory: Category = {
  id: "c1",
  name: "Morning Confidence",
  emoji: "🌅",
  userId: "u1",
  createdAt: new Date("2026-05-05T00:00:00Z").toISOString(),
  affirmationCount: 3,
};

describe("formatCategoryCount", () => {
  it("returns Thai zero label", () => {
    expect(formatCategoryCount(0)).toBe("ยังไม่มีประโยค");
  });

  it("returns N + suffix for non-zero", () => {
    expect(formatCategoryCount(1)).toBe("1 ประโยค");
    expect(formatCategoryCount(42)).toBe("42 ประโยค");
  });
});

describe("CategoryCard", () => {
  it("renders emoji, name, and count", () => {
    render(
      <CategoryCard
        category={baseCategory}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByText("Morning Confidence")).toBeInTheDocument();
    expect(screen.getByText("🌅")).toBeInTheDocument();
    expect(screen.getByText("3 ประโยค")).toBeInTheDocument();
  });

  it("renders zero-count label when no affirmations", () => {
    render(
      <CategoryCard
        category={{ ...baseCategory, affirmationCount: 0 }}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByText("ยังไม่มีประโยค")).toBeInTheDocument();
  });

  it("provides accessible aria-label combining emoji, name, and count", () => {
    render(
      <CategoryCard
        category={baseCategory}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(
      screen.getByRole("button", {
        name: "🌅 Morning Confidence, 3 ประโยค",
      })
    ).toBeInTheDocument();
  });

  it("fires onSelect when the main button is clicked", async () => {
    const onSelect = jest.fn();
    render(
      <CategoryCard
        category={baseCategory}
        onSelect={onSelect}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    await userEvent.click(
      screen.getByRole("button", {
        name: "🌅 Morning Confidence, 3 ประโยค",
      })
    );
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("renders the menu trigger button", () => {
    render(
      <CategoryCard
        category={baseCategory}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(
      screen.getByRole("button", { name: "ตัวเลือกหมวดหมู่" })
    ).toBeInTheDocument();
  });

  it("main button is keyboard focusable", () => {
    render(
      <CategoryCard
        category={baseCategory}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    const button = screen.getByRole("button", {
      name: "🌅 Morning Confidence, 3 ประโยค",
    });
    button.focus();
    expect(button).toHaveFocus();
  });
});
