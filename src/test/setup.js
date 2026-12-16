import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

const fetchMock = vi.fn(async () => {
  throw new Error("Unexpected fetch in a test. Mock the request before calling fetch.");
});

vi.stubGlobal("fetch", fetchMock);

afterEach(() => {
  cleanup();
  // Reset test-specific responses while keeping the default rejection in place.
  fetchMock.mockReset();
});
