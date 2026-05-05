import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AffirmationListItem } from "@/modules/affirmations/components/AffirmationListItem";
import type { Affirmation } from "@/modules/affirmations/types";

const baseAffirmation: Affirmation = {
  id: "a1",
  text: "I am capable of amazing things",
  categoryId: "c1",
  userId: "u1",
  createdAt: "2026-05-05T00:00:00.000Z",
  updatedAt: "2026-05-05T00:00:00.000Z",
};

describe("AffirmationListItem", () => {
  it("renders the affirmation text", () => {
    render(
      <AffirmationListItem
        affirmation={baseAffirmation}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(
      screen.getByText("I am capable of amazing things")
    ).toBeInTheDocument();
  });

  it("renders play and menu trigger buttons", () => {
    render(
      <AffirmationListItem
        affirmation={baseAffirmation}
        onPlay={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(
      screen.getByRole("button", { name: "เริ่มอ่านประโยคนี้" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "ตัวเลือกประโยค" })
    ).toBeInTheDocument();
  });

  it("disables play button when onPlay is not provided", () => {
    render(
      <AffirmationListItem
        affirmation={baseAffirmation}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(
      screen.getByRole("button", { name: "เริ่มอ่านประโยคนี้" })
    ).toBeDisabled();
  });

  it("fires onPlay when play button clicked", async () => {
    const onPlay = jest.fn();
    render(
      <AffirmationListItem
        affirmation={baseAffirmation}
        onPlay={onPlay}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    await userEvent.click(
      screen.getByRole("button", { name: "เริ่มอ่านประโยคนี้" })
    );
    expect(onPlay).toHaveBeenCalledTimes(1);
  });

  it("disables interactions for optimistic items", () => {
    render(
      <AffirmationListItem
        affirmation={{ ...baseAffirmation, id: "optimistic-123" }}
        onPlay={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(
      screen.getByRole("button", { name: "เริ่มอ่านประโยคนี้" })
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "ตัวเลือกประโยค" })
    ).toBeDisabled();
  });
});
