import { sanitizeSearchResponse } from "../utils/sanitizeSearchResponse.js";

const REQUEST_TIMEOUT_MS = 8000;
const MAX_QUERY_LENGTH = 200;
const ALLOWED_QUERY_PARAMS = new Set(["q", "start", "searchType"]);

const RESULTS_PER_PAGE = 10;
const MAX_START_INDEX = 91;

export const handleSearch = async (event) => {
  const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store",
};

  // Validate HTTP method
  if (event.httpMethod !== "GET") {
    return {
      statusCode: 405,
      headers: { ...headers, Allow: "GET" },
      body: JSON.stringify({
        error: "Method not allowed",
      }),
    };
  }

  // Extract request parameters
  const queryParams = event.queryStringParameters || {};

  // Reject unsupported query parameters
  const unsupportedParams = Object.keys(queryParams).filter(
    (param) => !ALLOWED_QUERY_PARAMS.has(param)
  );

  if (unsupportedParams.length > 0) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        error: "Unsupported query parameters",
      }),
    };
  }

  const { q, start = "1", searchType } = queryParams;

  // Validate search term
  if (!q || !q.trim()) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        error: "Search term is required",
      }),
    };
  }

  // Normalize search term
  const normalizedQuery = q.trim();

  // Validate search term length
  if (normalizedQuery.length > MAX_QUERY_LENGTH) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        error: `Search term must not exceed ${MAX_QUERY_LENGTH} characters`,
      }),
    };
  }

  // Validate pagination index
  const startIndex = Number(start);

  if (
    !/^[1-9]\d*$/.test(start) ||
    !Number.isInteger(startIndex) ||
    startIndex < 1 ||
    startIndex > MAX_START_INDEX ||
    (startIndex - 1) % RESULTS_PER_PAGE !== 0
  ) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        error: "Invalid pagination index",
      }),
    };
  }

  // Validate search type
  if (searchType !== undefined && searchType !== "image") {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        error: "Invalid search type",
      }),
    };
  }

  // Read server-side credentials
  const apiKey = process.env.GOOGLE_API_KEY;
  const contextKey = process.env.GOOGLE_CONTEXT_KEY;

  // Validate server configuration
  if (!apiKey || !contextKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "Search service is not configured",
      }),
    };
  }

  // Construct Google API URL
  const url = new URL("https://www.googleapis.com/customsearch/v1");

  url.searchParams.set("key", apiKey);
  url.searchParams.set("cx", contextKey);
  url.searchParams.set("q", normalizedQuery);
  url.searchParams.set("start", String(startIndex));
  url.searchParams.set("num", String(RESULTS_PER_PAGE));

  // Add image search parameter when required
  if (searchType === "image") {
    url.searchParams.set("searchType", "image");
  }

  // Fetch and return Google search results
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    // Handle unsuccessful Google API responses
    if (!response.ok) {
      return {
        statusCode: 502,
        headers,
        body: JSON.stringify({
          error: "Failed to fetch search results",
        }),
      };
    }

    // Parse Google API response
    const result = await response.json();

    // Sanitize response before returning it to the frontend
    const sanitizedResult = sanitizeSearchResponse(result, searchType);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(sanitizedResult),
    };
  } catch (error) {
    // Handle request timeout
    if (error.name === "TimeoutError") {
      return {
        statusCode: 504,
        headers,
        body: JSON.stringify({
          error: "Search request timed out. Please try again.",
        }),
      };
    }

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "An unexpected error occurred",
      }),
    };
  }
};

export default async function search(request) {
  const url = new URL(request.url);

  const result = await handleSearch({
    httpMethod: request.method,
    queryStringParameters: Object.fromEntries(url.searchParams),
  });

  return new Response(result.body, {
    status: result.statusCode,
    headers: result.headers,
  });
}

export const config = {
  path: "/api/search",
  rateLimit: {
    action: "rate_limit",
    windowLimit: 15,
    windowSize: 60,
    aggregateBy: ["ip", "domain"],
  },
};
