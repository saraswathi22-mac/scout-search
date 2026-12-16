// @vitest-environment node

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import search, { handleSearch, config } from "../functions/search.js";

describe("Search API Security", () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    mockFetch.mockReset();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("Rate-limit configuration", () => {
    it("exposes the correct API path", () => {
      expect(config.path).toBe("/api/search");
    });

    it("uses the rate-limit action", () => {
      expect(config.rateLimit.action).toBe("rate_limit");
    });

    it("limits requests to 15 per window", () => {
      expect(config.rateLimit.windowLimit).toBe(15);
    });

    it("uses a 60-second window", () => {
      expect(config.rateLimit.windowSize).toBe(60);
    });

    it("aggregates requests by IP and domain", () => {
      expect(config.rateLimit.aggregateBy).toEqual(["ip", "domain"]);
    });
  });

  describe("Request validation", () => {
    const createEvent = (params = {}, method = "GET") => ({
      httpMethod: method,
      queryStringParameters: params,
    });

    it("rejects unsupported HTTP methods", async () => {
      const response = await handleSearch(createEvent({}, "POST"));

      expect(response.statusCode).toBe(405);
      expect(response.headers.Allow).toBe("GET");
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("rejects unsupported query parameters", async () => {
      const response = await handleSearch(
        createEvent({
          q: "flowers",
          unsupported: "value",
        })
      );

      expect(response.statusCode).toBe(400);
      expect(JSON.parse(response.body).error).toBe(
        "Unsupported query parameters"
      );
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("rejects missing search terms", async () => {
      const response = await handleSearch(createEvent());

      expect(response.statusCode).toBe(400);
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("rejects whitespace-only search terms", async () => {
      const response = await handleSearch(createEvent({ q: "   " }));

      expect(response.statusCode).toBe(400);
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("rejects search terms exceeding 200 characters", async () => {
      const response = await handleSearch(createEvent({ q: "a".repeat(201) }));

      expect(response.statusCode).toBe(400);
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it.each(["0", "-1", "2", "101", "abc", "1.5"])(
      "rejects invalid pagination index: %s",
      async (start) => {
        const response = await handleSearch(
          createEvent({
            q: "flowers",
            start,
          })
        );

        expect(response.statusCode).toBe(400);
        expect(JSON.parse(response.body).error).toBe(
          "Invalid pagination index"
        );
        expect(mockFetch).not.toHaveBeenCalled();
      }
    );

    it("rejects unsupported search types", async () => {
      const response = await handleSearch(
        createEvent({
          q: "flowers",
          searchType: "video",
        })
      );

      expect(response.statusCode).toBe(400);
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  describe("Modern Netlify function wrapper", () => {
    it("returns a valid Response object", async () => {
      const request = new Request("http://localhost/api/search");

      const response = await search(request);

      expect(response).toBeInstanceOf(Response);
      expect(response.status).toBe(400);
    });

    it("returns a JSON content type", async () => {
      const request = new Request("http://localhost/api/search");

      const response = await search(request);

      expect(response.headers.get("Content-Type")).toBe(
        "application/json; charset=utf-8"
      );
    });

    it("preserves validation error messages", async () => {
      const request = new Request("http://localhost/api/search");

      const response = await search(request);
      const data = await response.json();

      expect(data.error).toBe("Search term is required");
    });

    it("preserves HTTP method validation", async () => {
      const request = new Request("http://localhost/api/search", {
        method: "POST",
      });

      const response = await search(request);

      expect(response.status).toBe(405);
      expect(response.headers.get("Allow")).toBe("GET");
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });
});
