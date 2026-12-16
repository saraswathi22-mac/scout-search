import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ResultThumbnail from "./ResultThumbnail";

const mockItem = {
  title: "India",
  link: "https://example.com/india",
  pagemap: {
    cse_image: [
      { src: "https://example.com/image.png" },
    ],
    cse_thumbnail: [
      { src: "https://example.com/thumbnail.png" },
    ],
  },
};

const faviconUrl =
  "https://www.google.com/s2/favicons?domain=example.com&sz=32";

describe("ResultThumbnail", () => {
  it("displays a valid primary image", () => {
    render(<ResultThumbnail item={mockItem} />);

    expect(screen.getByRole("img", { name: "India" }))
      .toHaveAttribute(
        "src",
        "https://example.com/image.png",
      );
  });

  it("skips an unsafe primary image URL", () => {
    const item = {
      ...mockItem,
      pagemap: {
        ...mockItem.pagemap,
        cse_image: [
          { src: "javascript:alert(1)" },
        ],
      },
    };

    render(<ResultThumbnail item={item} />);

    expect(screen.getByRole("img", { name: "India" }))
      .toHaveAttribute(
        "src",
        "https://example.com/thumbnail.png",
      );
  });

  it("falls back to the thumbnail when the primary image fails", () => {
    render(<ResultThumbnail item={mockItem} />);

    fireEvent.error(
      screen.getByRole("img", { name: "India" }),
    );

    expect(screen.getByRole("img", { name: "India" }))
      .toHaveAttribute(
        "src",
        "https://example.com/thumbnail.png",
      );
  });

  it("falls back to the favicon when both images fail", () => {
    render(<ResultThumbnail item={mockItem} />);

    fireEvent.error(
      screen.getByRole("img", { name: "India" }),
    );

    fireEvent.error(
      screen.getByRole("img", { name: "India" }),
    );

    expect(screen.getByAltText(""))
      .toHaveAttribute("src", faviconUrl);
  });

  it("displays a letter when all images fail", () => {
    render(<ResultThumbnail item={mockItem} />);

    fireEvent.error(
      screen.getByRole("img", { name: "India" }),
    );

    fireEvent.error(
      screen.getByRole("img", { name: "India" }),
    );

    fireEvent.error(screen.getByAltText(""));

    expect(screen.getByText("E")).toBeInTheDocument();
    expect(screen.queryByAltText("")).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("handles an invalid website URL safely", () => {
    render(
      <ResultThumbnail
        item={{
          title: "India",
          link: "javascript:alert(1)",
        }}
      />,
    );

    expect(screen.getByText("I")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByAltText("")).not.toBeInTheDocument();
  });

  it("displays a default placeholder for missing data", () => {
    render(<ResultThumbnail item={{}} />);

    expect(screen.getByText("?")).toBeInTheDocument();
  });

  it("does not retry an identical failed thumbnail URL", () => {
    const item = {
      ...mockItem,
      pagemap: {
        cse_image: [
          { src: "https://example.com/image.png" },
        ],
        cse_thumbnail: [
          { src: "https://example.com/image.png" },
        ],
      },
    };

    render(<ResultThumbnail item={item} />);

    fireEvent.error(
      screen.getByRole("img", { name: "India" }),
    );

    expect(screen.getByAltText(""))
      .toHaveAttribute("src", faviconUrl);
  });
});