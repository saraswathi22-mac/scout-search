import { renderHook, waitFor, act } from "@testing-library/react";

import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import { useImageSearch } from "./useImageSearch";
import { RATE_LIMIT_MESSAGE } from "../constants/errorMessages";

describe("useImageSearch", () => {
  const mockFetch = vi.fn();

  const mockImages = [
    {
      title: "Sunflower",
      link: "https://example.com/sunflower.jpg",
    },
    {
      title: "Rose",
      link: "https://example.com/rose.jpg",
    },
  ];

  const successResponse = {
    ok: true,
    status: 200,
    json: async () => ({
      items: mockImages,
    }),
  };

  const rateLimitResponse = {
    ok: false,
    status: 429,
    statusText: "Too Many Requests",
  };

  beforeEach(() => {
    mockFetch.mockReset();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns images for a successful response", async () => {
    mockFetch.mockResolvedValue(successResponse);

    const { result } = renderHook(() => useImageSearch("flowers"));

    await waitFor(() => {
      expect(result.current.images).toEqual(mockImages);
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeNull();
  });

  it("returns a friendly message when rate limited", async () => {
    mockFetch.mockResolvedValue(rateLimitResponse);

    const { result } = renderHook(() => useImageSearch("flowers"));

    await waitFor(() => {
      expect(result.current.error).toBe(RATE_LIMIT_MESSAGE);
    });
  });

  it("resets loading after a rate-limit error", async () => {
    mockFetch.mockResolvedValue(rateLimitResponse);

    const { result } = renderHook(() => useImageSearch("flowers"));

    await waitFor(() => {
      expect(result.current.error).toBe(RATE_LIMIT_MESSAGE);
      expect(result.current.loading).toBe(false);
    });
  });

  it("preserves existing images when an additional request fails", async () => {
    mockFetch
      .mockResolvedValueOnce(successResponse)
      .mockResolvedValueOnce(rateLimitResponse);

    const { result } = renderHook(() => useImageSearch("flowers"));

    await waitFor(() => {
      expect(result.current.images).toEqual(mockImages);
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.loadMore();
    });

    await waitFor(() => {
      expect(result.current.error).toBe(RATE_LIMIT_MESSAGE);
    });

    expect(result.current.images).toEqual(mockImages);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("prevents infinite scrolling during an error", async () => {
    mockFetch.mockResolvedValue(rateLimitResponse);

    const { result } = renderHook(() => useImageSearch("flowers"));

    await waitFor(() => {
      expect(result.current.error).toBe(RATE_LIMIT_MESSAGE);
    });

    act(() => {
      result.current.loadMore();
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("prevents Show More from resuming loading during an error", async () => {
    const batch = Array.from({ length: 30 }, (_, index) => ({
      title: `Flower ${index}`,
      link: `https://example.com/flower-${index}.jpg`,
    }));

    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ items: batch }),
      })
      .mockResolvedValueOnce(rateLimitResponse);

    const { result } = renderHook(() => useImageSearch("flowers"));

    await waitFor(() => {
      expect(result.current.canLoadMore).toBe(false);
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.retry();
    });

    expect(result.current.error).toBe(RATE_LIMIT_MESSAGE);

    act(() => {
      result.current.showMore();
    });

    expect(result.current.canLoadMore).toBe(false);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("retries the same failed page and preserves existing images", async () => {
    const additionalImages = [
      {
        title: "Lotus",
        link: "https://example.com/lotus.jpg",
      },
    ];

    mockFetch
      .mockResolvedValueOnce(successResponse)
      .mockResolvedValueOnce(rateLimitResponse)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          items: additionalImages,
        }),
      });

    const { result } = renderHook(() => useImageSearch("flowers"));

    await waitFor(() => {
      expect(result.current.images).toEqual(mockImages);
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.loadMore();
    });

    await waitFor(() => {
      expect(result.current.error).toBe(RATE_LIMIT_MESSAGE);
    });

    const failedRequestUrl = mockFetch.mock.calls[1][0];

    await act(async () => {
      await result.current.retry();
    });

    expect(mockFetch.mock.calls[2][0]).toBe(failedRequestUrl);

    expect(result.current.images).toEqual([...mockImages, ...additionalImages]);

    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(mockFetch).toHaveBeenCalledTimes(3);
  });
});
