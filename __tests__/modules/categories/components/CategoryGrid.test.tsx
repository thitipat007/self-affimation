import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CategoryGrid } from "@/modules/categories/components/CategoryGrid";
import type { Category } from "@/modules/categories/types";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), prefetch: jest.fn() }),
}));

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0, staleTime: Infinity },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>
  );
}

const sampleCategories: Category[] = [
  {
    id: "c1",
    name: "Morning",
    emoji: "🌅",
    userId: "u1",
    createdAt: "2026-05-05T00:00:00.000Z",
    affirmationCount: 2,
  },
  {
    id: "c2",
    name: "Work",
    emoji: "💼",
    userId: "u1",
    createdAt: "2026-05-05T00:00:00.000Z",
    affirmationCount: 0,
  },
];

describe("CategoryGrid", () => {
  it("renders all categories from initialData", () => {
    renderWithClient(<CategoryGrid initialData={sampleCategories} />);

    expect(screen.getByText("Morning")).toBeInTheDocument();
    expect(screen.getByText("Work")).toBeInTheDocument();
    expect(screen.getByText("2 ประโยค")).toBeInTheDocument();
    expect(screen.getByText("ยังไม่มีประโยค")).toBeInTheDocument();
  });

  it("renders empty state with CTA when initialData is empty", () => {
    renderWithClient(<CategoryGrid initialData={[]} />);

    expect(screen.getByText("ยังไม่มีหมวดหมู่")).toBeInTheDocument();
    expect(
      screen.getByText("สร้างหมวดหมู่แรกเพื่อเริ่มต้น")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "สร้างหมวดหมู่" })
    ).toBeInTheDocument();
  });

  it("renders one menu trigger per category", () => {
    renderWithClient(<CategoryGrid initialData={sampleCategories} />);
    const triggers = screen.getAllByRole("button", {
      name: "ตัวเลือกหมวดหมู่",
    });
    expect(triggers).toHaveLength(2);
  });
});
