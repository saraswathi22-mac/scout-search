import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SiteInfo from "./SiteInfo";

const validUrl = "https://example.com/india";

const faviconUrl =
  "https://www.google.com/s2/favicons?domain=example.com&sz=32";

describe("SiteInfo", () => {
  it("renders a valid website link", () => {
    render(<SiteInfo url={validUrl} />);

    expect(screen.getByRole("link"))
      .toHaveAttribute("href", validUrl);
  });

  it("opens external links securely in a new tab", () => {
    render(<SiteInfo url={validUrl} />);

    const link = screen.getByRole("link");

    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });

  it("displays a valid favicon", () => {
    render(<SiteInfo url={validUrl} />);

    expect(screen.getByAltText(""))
      .toHaveAttribute("src", faviconUrl);
  });

  it("displays a letter placeholder when the favicon fails", () => {
    render(<SiteInfo url={validUrl} />);

    fireEvent.error(screen.getByAltText(""));

    expect(screen.getByText("E")).toBeInTheDocument();

    expect(
      screen.queryByAltText(""),
    ).not.toBeInTheDocument();
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,example",
    "ftp://example.com",
    "invalid-url",
    "",
    null,
    undefined,
  ])("does not render for invalid URL: %s", (url) => {
    const { container } = render(<SiteInfo url={url} />);

    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("link"))
      .not.toBeInTheDocument();
  });

  it("allows a new favicon after a previous favicon fails", () => {
    const { rerender } = render(
      <SiteInfo url={validUrl} />,
    );

    fireEvent.error(screen.getByAltText(""));

    expect(screen.getByText("E")).toBeInTheDocument();

    rerender(
      <SiteInfo url="https://www.wikipedia.org/wiki/India" />,
    );

    expect(screen.getByAltText(""))
      .toHaveAttribute(
        "src",
        "https://www.google.com/s2/favicons?domain=www.wikipedia.org&sz=32",
      );
  });
});