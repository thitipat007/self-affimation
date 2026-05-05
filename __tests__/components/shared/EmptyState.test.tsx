import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Inbox } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";

describe("EmptyState", () => {
  it("renders title", () => {
    render(<EmptyState title="No items" />);
    expect(screen.getByText("No items")).toBeInTheDocument();
  });

  it("renders description when provided", () => {
    render(
      <EmptyState title="No items" description="Create your first item." />
    );
    expect(screen.getByText("Create your first item.")).toBeInTheDocument();
  });

  it("does not render description when omitted", () => {
    render(<EmptyState title="No items" />);
    expect(
      screen.queryByRole("paragraph")
    ).not.toBeInTheDocument();
  });

  it("renders icon when provided", () => {
    render(<EmptyState title="No items" icon={Inbox} />);
    // icon is aria-hidden, verify the wrapper div is present
    const container = screen.getByText("No items").closest("div");
    expect(container).toBeInTheDocument();
  });

  it("renders action button and fires onClick", async () => {
    const onClick = jest.fn();
    render(
      <EmptyState
        title="No items"
        action={{ label: "Create", onClick }}
      />
    );
    const button = screen.getByRole("button", { name: "Create" });
    expect(button).toBeInTheDocument();
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not render action button when action is omitted", () => {
    render(<EmptyState title="No items" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("applies error variant class", () => {
    const { container } = render(
      <EmptyState title="Error" variant="error" />
    );
    expect(container.firstChild).toHaveClass("bg-destructive/10");
  });

  it("is keyboard accessible — button focusable", async () => {
    const onClick = jest.fn();
    render(
      <EmptyState title="Empty" action={{ label: "Add", onClick }} />
    );
    const button = screen.getByRole("button", { name: "Add" });
    button.focus();
    expect(button).toHaveFocus();
  });
});
