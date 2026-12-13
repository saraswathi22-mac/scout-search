import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PhotoCard from "./PhotoCard";

const mockImage = {
  title: "India",
  link: "https://example.com/image.png",
  image: {
    contextLink: "https://example.com/india",
    thumbnailLink: "https://example.com/thumbnail.png",
  },
};

describe("PhotoCard", () => {
  it("displays a valid primary image", () => {
    render(<PhotoCard image={mockImage} />);

    expect(
      screen.getByRole("img", { name: "India" }),
    ).toHaveAttribute("src", mockImage.link);
  });

  it("renders a secure external website link", () => {
    render(<PhotoCard image={mockImage} />);

    const link = screen.getByRole("link");

    expect(link).toHaveAttribute(
      "href",
      mockImage.image.contextLink,
    );

    expect(link).toHaveAttribute("target", "_blank");

    expect(link).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });

  it("blocks an unsafe external website link", () => {
    const image = {
      ...mockImage,
      image: {
        ...mockImage.image,
        contextLink: "javascript:alert(1)",
      },
    };

    render(<PhotoCard image={image} />);

    expect(
      screen.queryByRole("link"),
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("img", { name: "India" }),
    ).toBeInTheDocument();
  });

  it("skips an unsafe primary image URL", () => {
    const image = {
      ...mockImage,
      link: "javascript:alert(1)",
    };

    render(<PhotoCard image={image} />);

    expect(
      screen.getByRole("img", { name: "India" }),
    ).toHaveAttribute(
      "src",
      mockImage.image.thumbnailLink,
    );
  });

  it("falls back to the thumbnail when the primary image fails", () => {
    render(<PhotoCard image={mockImage} />);

    fireEvent.error(
      screen.getByRole("img", { name: "India" }),
    );

    expect(
      screen.getByRole("img", { name: "India" }),
    ).toHaveAttribute(
      "src",
      mockImage.image.thumbnailLink,
    );
  });

  it("displays a placeholder when both images fail", () => {
    render(<PhotoCard image={mockImage} />);

    fireEvent.error(
      screen.getByRole("img", { name: "India" }),
    );

    fireEvent.error(
      screen.getByRole("img", { name: "India" }),
    );

    expect(
      screen.getByText("Image unavailable"),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("img"),
    ).not.toBeInTheDocument();
  });

  it("displays a placeholder when both URLs are invalid", () => {
    const image = {
      ...mockImage,
      link: "javascript:alert(1)",
      image: {
        ...mockImage.image,
        thumbnailLink: "data:text/html,example",
      },
    };

    render(<PhotoCard image={image} />);

    expect(
      screen.getByText("Image unavailable"),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("img"),
    ).not.toBeInTheDocument();
  });

  it("does not retry an identical failed image URL", () => {
    const image = {
      ...mockImage,
      image: {
        ...mockImage.image,
        thumbnailLink: mockImage.link,
      },
    };

    render(<PhotoCard image={image} />);

    fireEvent.error(
      screen.getByRole("img", { name: "India" }),
    );

    expect(
      screen.getByText("Image unavailable"),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("img"),
    ).not.toBeInTheDocument();
  });

  it("handles missing image metadata safely", () => {
    render(<PhotoCard image={{}} />);

    expect(
      screen.getByText("Image unavailable"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Search image"),
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("link"),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("img"),
    ).not.toBeInTheDocument();
  });
});