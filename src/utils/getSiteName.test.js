import { describe, expect, it } from "vitest";
import { getSiteName } from "./getSiteName.js";

describe("getSiteName", () => {
  it("formats the site name from a URL with a www prefix and a path", () => {
    expect(getSiteName("https://www.example.com/docs")).toBe("Example");
  });

  it("accepts a hostname without a protocol", () => {
    expect(getSiteName("example.com")).toBe("Example");
  });

  it("returns the original input when the URL is invalid", () => {
    expect(getSiteName("https://")).toBe("https://");
  });
});
