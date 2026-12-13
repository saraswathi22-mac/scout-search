import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { useSearch } from "../../hooks/useSearch";
import SearchPage from "./SearchPage";

vi.mock("../../hooks/useSearch", () => ({
  useSearch: vi.fn(),
}));

vi.mock("../../context/StateProvider", () => ({
  useStateValue: () => ({
    term: { term: "India" },
  }),
}));

vi.mock("../../context/ThemeContext", () => ({
  useTheme: () => ({
    theme: "light",
    toggleTheme: vi.fn(),
  }),
}));

vi.mock("../../hooks/useDebounce", () => ({
  useDebounce: (value) => value,
}));

vi.mock("../../components/Search/Search", () => ({
  default: () => null,
}));

vi.mock(
  "../../components/Pagination/Pagination",
  () => ({
    default: () => null,
  }),
);

vi.mock(
  "../../components/ResultThumbnail/ResultThumbnail",
  () => ({
    default: () => null,
  }),
);

const renderSearchPage = (url) => {
  vi.mocked(useSearch).mockReturnValue({
    data: {
      items: [
        {
          title: "Explore India",
          link: url,
          snippet: "Discover Indian culture and heritage.",
        },
      ],
      searchInformation: {
        formattedTotalResults: "1",
        formattedSearchTime: "0.20",
      },
    },
    loading: false,
    error: null,
    page: 1,
    setPage: vi.fn(),
    retry: vi.fn(),
  });

  return render(
    <MemoryRouter>
      <SearchPage />
    </MemoryRouter>,
  );
};

describe("SearchPage external URL security", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  it("renders a clickable title for a valid URL", () => {
    const url = "https://example.com/india";

    renderSearchPage(url);

    expect(
      screen.getByRole("link", { name: "Explore India" }),
    ).toHaveAttribute("href", url);
  });

  it("includes secure external link attributes", () => {
    renderSearchPage("https://example.com/india");

    const link = screen.getByRole("link", {
      name: "Explore India",
    });

    expect(link).toHaveAttribute("target", "_blank");

    expect(link).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,example",
    "ftp://example.com",
    "invalid-url",
    "",
    null,
    undefined,
  ])("blocks navigation for invalid URL: %s", (url) => {
    const { container } = renderSearchPage(url);

    expect(
      screen.queryByRole("link", {
        name: "Explore India",
      }),
    ).not.toBeInTheDocument();

    const title = container.querySelector(
      ".invalidResultTitle",
    );

    expect(title).toHaveTextContent("Explore India");
    expect(title.tagName).toBe("SPAN");

    expect(
      container.querySelector(".resultSnippet"),
    ).toHaveTextContent(
      "Discover Indian culture and heritage.",
    );

    expect(
      container.querySelector(".site-info"),
    ).not.toBeInTheDocument();
  });
});