import { describe, expect, it } from "vitest";
import { getSiteFavicon } from "./getSiteFavicon";

describe("getSiteFavicon", () => {
  it.each([
    "https://example.com",
    "http://example.com",
    "https://example.com/about",
    "https://example.com/search?q=india",
    "https://example.com#section",
  ])("generates a favicon URL for %s", (url) => {
    expect(getSiteFavicon(url)).toBe(
      "https://www.google.com/s2/favicons?domain=example.com&sz=32",
    );
  });

  it("preserves the website subdomain", () => {
    expect(
      getSiteFavicon("https://www.wikipedia.org/wiki/India"),
    ).toBe(
      "https://www.google.com/s2/favicons?domain=www.wikipedia.org&sz=32",
    );
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,example",
    "ftp://example.com",
    "file:///example.txt",
    "invalid-url",
    "example.com",
    "",
    "   ",
    null,
    undefined,
    123,
  ])("returns null for invalid input: %s", (url) => {
    expect(getSiteFavicon(url)).toBeNull();
  });
});