import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ErrorState from "./ErrorState.jsx";
import { RATE_LIMIT_MESSAGE } from "../../constants/errorMessages";

describe("ErrorState", () => {
  // Default error behaviour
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

  // Image search rate-limit regression tests
  it("displays the rate-limit heading and message", () => {
    render(<ErrorState error={RATE_LIMIT_MESSAGE} onRetry={vi.fn()} />);

    expect(
      screen.getByRole("heading", { name: "Too many requests" }),
    ).toBeInTheDocument();

    expect(screen.getByText(RATE_LIMIT_MESSAGE)).toBeInTheDocument();
  });

  it("allows the user to retry after a rate-limit error", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(<ErrorState error={RATE_LIMIT_MESSAGE} onRetry={onRetry} />);

    await user.click(screen.getByRole("button", { name: "Try Again" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("displays the generic error message for other errors", () => {
    render(<ErrorState error="Network error" onRetry={vi.fn()} />);

    expect(
      screen.getByRole("heading", { name: "Couldn't load images" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Something went wrong while fetching images."),
    ).toBeInTheDocument();

    expect(screen.queryByText(RATE_LIMIT_MESSAGE)).not.toBeInTheDocument();
  });

  it("announces rate-limit errors through an accessible alert", () => {
    render(<ErrorState error={RATE_LIMIT_MESSAGE} onRetry={vi.fn()} />);

    expect(screen.getByRole("alert")).toHaveTextContent(RATE_LIMIT_MESSAGE);
  });

  // Web search regression tests
  it("displays the generic error message for web search", () => {
    render(
      <ErrorState variant="web" error="Network error" onRetry={vi.fn()} />,
    );

    expect(
      screen.getByRole("heading", {
        name: "Couldn't load search results",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Something went wrong while fetching search results."),
    ).toBeInTheDocument();
  });

  it("displays the rate-limit message for web search", () => {
    render(
      <ErrorState variant="web" error={RATE_LIMIT_MESSAGE} onRetry={vi.fn()} />,
    );

    expect(
      screen.getByRole("heading", {
        name: "Too many requests",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText(RATE_LIMIT_MESSAGE)).toBeInTheDocument();
  });

  it("calls the retry callback for web search errors", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <ErrorState variant="web" error={RATE_LIMIT_MESSAGE} onRetry={onRetry} />,
    );

    await user.click(screen.getByRole("button", { name: "Try Again" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
