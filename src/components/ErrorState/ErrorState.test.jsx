import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ErrorState from "./ErrorState.jsx";

describe("ErrorState", () => {
  it("shows the error heading and a retry button", () => {
    render(<ErrorState onRetry={vi.fn()} />);

    expect(
      screen.getByRole("heading", { name: "Couldn't load images" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try Again" })).toBeEnabled();
  });

  it("calls the retry callback once when clicked", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ErrorState onRetry={onRetry} />);

    await user.click(screen.getByRole("button", { name: "Try Again" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("calls the retry callback once when activated with Tab and Enter", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ErrorState onRetry={onRetry} />);

    await user.tab();
    expect(screen.getByRole("button", { name: "Try Again" })).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
