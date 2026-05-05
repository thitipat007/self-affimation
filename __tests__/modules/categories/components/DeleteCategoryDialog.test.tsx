import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DeleteCategoryDialog } from "@/modules/categories/components/DeleteCategoryDialog";
import type { Category } from "@/modules/categories/types";

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>
  );
}

const baseCategory: Category = {
  id: "c1",
  name: "Morning",
  emoji: "🌅",
  userId: "u1",
  createdAt: "2026-05-05T00:00:00.000Z",
  affirmationCount: 0,
};

describe("DeleteCategoryDialog", () => {
  it("renders nothing when category is null", () => {
    renderWithClient(<DeleteCategoryDialog category={null} onClose={jest.fn()} />);
    expect(screen.queryByText("ลบหมวดหมู่นี้?")).not.toBeInTheDocument();
  });

  it("shows neutral copy when affirmationCount is 0", () => {
    renderWithClient(
      <DeleteCategoryDialog category={baseCategory} onClose={jest.fn()} />
    );
    expect(screen.getByText("ลบหมวดหมู่นี้?")).toBeInTheDocument();
    expect(
      screen.getByText("การลบจะนำหมวดหมู่นี้ออกอย่างถาวร")
    ).toBeInTheDocument();
  });

  it("shows cascade warning copy with count when affirmations exist", () => {
    renderWithClient(
      <DeleteCategoryDialog
        category={{ ...baseCategory, affirmationCount: 5 }}
        onClose={jest.fn()}
      />
    );
    expect(
      screen.getByText("การลบจะลบประโยค 5 ข้อในหมวดหมู่นี้ทั้งหมดด้วย")
    ).toBeInTheDocument();
  });

  it("calls onClose when cancel button is clicked", async () => {
    const onClose = jest.fn();
    renderWithClient(
      <DeleteCategoryDialog category={baseCategory} onClose={onClose} />
    );

    await userEvent.click(screen.getByRole("button", { name: "ยกเลิก" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("renders confirm button with destructive styling intent", () => {
    renderWithClient(
      <DeleteCategoryDialog category={baseCategory} onClose={jest.fn()} />
    );
    expect(
      screen.getByRole("button", { name: "ลบทั้งหมด" })
    ).toBeInTheDocument();
  });
});
