import { sanitizeSearchResponse } from "../utils/sanitizeSearchResponse.js";

const REQUEST_TIMEOUT_MS = 8000;

export const handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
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
  const { q, start = "1", searchType } = event.queryStringParameters || {};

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

  // Validate pagination index
  const startIndex = Number(start);

  if (!Number.isInteger(startIndex) || startIndex < 1 || startIndex > 91) {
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
  url.searchParams.set("q", q.trim());
  url.searchParams.set("start", String(startIndex));
  url.searchParams.set("num", "10");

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
