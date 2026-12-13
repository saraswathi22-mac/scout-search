import { describe, expect, it } from "vitest";
import { isValidExternalUrl } from "./urlValidation";

describe("isValidExternalUrl", () => {
  it.each([
    "https://example.com",
    "http://example.com",
    "https://example.com/images/photo.png",
    "https://example.com/search?q=india",
  ])("accepts valid URL: %s", (url) => {
    expect(isValidExternalUrl(url)).toBe(true);
  });

  it.each([
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "data:text/html,example",
    "ftp://example.com",
    "file:///example.txt",
    "vbscript:example",
    "blob:https://example.com/id",
  ])("rejects unsupported protocol: %s", (url) => {
    expect(isValidExternalUrl(url)).toBe(false);
  });

  it.each([
    "invalid-url",
    "https://",
    "example.com",
    "/images/photo.png",
    "//example.com",
    "",
    "   ",
    null,
    undefined,
    123,
    {},
    [],
  ])("rejects invalid input: %s", (url) => {
    expect(isValidExternalUrl(url)).toBe(false);
  });
});
