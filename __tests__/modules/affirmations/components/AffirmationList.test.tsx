import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AffirmationList } from "@/modules/affirmations/components/AffirmationList";
import type { Affirmation } from "@/modules/affirmations/types";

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

const sample: Affirmation[] = [
  {
    id: "a1",
    text: "First affirmation",
    categoryId: "c1",
    userId: "u1",
    createdAt: "2026-05-05T00:00:00.000Z",
    updatedAt: "2026-05-05T00:00:00.000Z",
  },
  {
    id: "a2",
    text: "Second affirmation",
    categoryId: "c1",
    userId: "u1",
    createdAt: "2026-05-05T00:00:00.000Z",
    updatedAt: "2026-05-05T00:00:00.000Z",
  },
];

describe("AffirmationList", () => {
  it("renders all affirmations from initialData", () => {
    renderWithClient(
      <AffirmationList categoryId="c1" initialData={sample} />
    );

    expect(screen.getByText("First affirmation")).toBeInTheDocument();
    expect(screen.getByText("Second affirmation")).toBeInTheDocument();
  });

  it("renders empty state with CTA when initialData is empty", () => {
    renderWithClient(<AffirmationList categoryId="c1" initialData={[]} />);

    expect(screen.getByText("ยังไม่มีประโยค")).toBeInTheDocument();
    expect(
      screen.getByText("เพิ่มประโยคแรกในหมวดหมู่นี้")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "เพิ่มประโยค" })
    ).toBeInTheDocument();
  });

  it("renders one menu trigger per affirmation", () => {
    renderWithClient(
      <AffirmationList categoryId="c1" initialData={sample} />
    );

    expect(
      screen.getAllByRole("button", { name: "ตัวเลือกประโยค" })
    ).toHaveLength(2);
  });
});
