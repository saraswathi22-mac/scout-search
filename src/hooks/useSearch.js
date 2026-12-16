import { useState, useEffect } from "react";
import { RATE_LIMIT_MESSAGE } from "../constants/errorMessages";

const searchCache = {};
const RESULTS_PER_PAGE = 10;

export const useSearch = (term) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);

  // Track retry attempts
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!term) return;

    const start = (page - 1) * RESULTS_PER_PAGE + 1;
    const cacheKey = `${term.trim().toLowerCase()}::${page}`;

    const fetchData = async () => {
      // Return cached results when available
      if (searchCache[cacheKey]) {
        setError(null);
        setData(searchCache[cacheKey]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Construct search query parameters
        const params = new URLSearchParams({
          q: term.trim(),
          start: String(start),
        });

        // Fetch results from the Netlify Function
        const res = await fetch(`/api/search?${params.toString()}`);

        // Handle rate-limit errors
        if (res.status === 429) {
          throw new Error(RATE_LIMIT_MESSAGE);
        }

        // Handle other unsuccessful responses
        if (!res.ok) {
          throw new Error(`Error: ${res.status} ${res.statusText}`);
        }

        const result = await res.json();

        // Cache and store search results
        searchCache[cacheKey] = result;
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [term, page, retryCount]);

  // Retry the current failed search request
  const retry = () => {
    if (!term || loading || !error) return;

    setRetryCount((prev) => prev + 1);
  };

  return { data, loading, error, page, setPage, retry };
};
