import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DeleteAffirmationDialog } from "@/modules/affirmations/components/DeleteAffirmationDialog";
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

const sample: Affirmation = {
  id: "a1",
  text: "I am loved",
  categoryId: "c1",
  userId: "u1",
  createdAt: "2026-05-05T00:00:00.000Z",
  updatedAt: "2026-05-05T00:00:00.000Z",
};

describe("DeleteAffirmationDialog", () => {
  it("does not render when affirmation is null", () => {
    renderWithClient(
      <DeleteAffirmationDialog
        affirmation={null}
        categoryId="c1"
        onClose={jest.fn()}
      />
    );

    expect(screen.queryByText("ลบประโยคนี้?")).not.toBeInTheDocument();
  });

  it("renders confirm dialog with affirmation preview when affirmation provided", () => {
    renderWithClient(
      <DeleteAffirmationDialog
        affirmation={sample}
        categoryId="c1"
        onClose={jest.fn()}
      />
    );

    expect(screen.getByText("ลบประโยคนี้?")).toBeInTheDocument();
    expect(screen.getByText("I am loved")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "ลบประโยค" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ไม่ลบ" })).toBeInTheDocument();
  });
});
