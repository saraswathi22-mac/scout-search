import { describe, expect, it } from "vitest";
import { getSitePath } from "./getSitePath.js";

describe("getSitePath", () => {
  it("includes only the first two path segments after the hostname", () => {
    expect(getSitePath("https://example.com/docs/setup/advanced")).toBe(
      "example.com › docs › setup",
    );
  });

  it("displays only the hostname for a root URL", () => {
    expect(getSitePath("https://example.com/")).toBe("example.com");
  });

  it("returns an empty string when the URL is invalid", () => {
    expect(getSitePath("https://")).toBe("");
  });
});
