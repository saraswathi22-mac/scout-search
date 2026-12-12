import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import { useSearch } from "./useSearch";
import { RATE_LIMIT_MESSAGE } from "../constants/errorMessages";

describe("useSearch", () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    mockFetch.mockReset();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns search results for a successful response", async () => {
    const mockData = {
      items: [
        {
          title: "India",
          link: "https://example.com",
        },
      ],
    };

    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockData,
    });

    const { result } = renderHook(() => useSearch("successful-search"));

    await waitFor(() => {
      expect(result.current.data).toEqual(mockData);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it("returns a friendly message when rate limited", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 429,
      statusText: "Too Many Requests",
    });

    const { result } = renderHook(() => useSearch("rate-limited-search"));

    await waitFor(() => {
      expect(result.current.error).toBe(RATE_LIMIT_MESSAGE);
    });

    expect(result.current.data).toBeNull();
  });

  it("returns a generic error for other unsuccessful responses", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });

    const { result } = renderHook(() => useSearch("server-error-search"));

    await waitFor(() => {
      expect(result.current.error).toBe("Error: 500 Internal Server Error");
    });
  });

  it("resets loading after a rate-limit error", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 429,
    });

    const { result } = renderHook(() => useSearch("rate-limit-loading"));

    await waitFor(() => {
      expect(result.current.error).toBe(RATE_LIMIT_MESSAGE);
      expect(result.current.loading).toBe(false);
    });
  });

  it("does not parse the response body when rate limited", async () => {
    const mockJson = vi.fn();

    mockFetch.mockResolvedValue({
      ok: false,
      status: 429,
      json: mockJson,
    });

    const { result } = renderHook(() => useSearch("rate-limit-json"));

    await waitFor(() => {
      expect(result.current.error).toBe(RATE_LIMIT_MESSAGE);
    });

    expect(mockJson).not.toHaveBeenCalled();
  });
});
