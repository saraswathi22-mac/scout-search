import { useState, useEffect } from "react";
import { RATE_LIMIT_MESSAGE } from "../constants/errorMessages";

const BATCH_SIZE = 30;
const PAGE_SIZE = 10;

export const useImageSearch = (term) => {
  const [images, setImages] = useState([]);
  const [start, setStart] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [canLoadMore, setCanLoadMore] = useState(true);
  const [nextPauseAt, setNextPauseAt] = useState(BATCH_SIZE);

  const fetchImages = async () => {
    if (!term) return;

    setLoading(true);
    setError(null);

    try {
      // Construct image search query parameters
      const params = new URLSearchParams({
        q: term.trim(),
        searchType: "image",
        start: String(start),
      });

      // Fetch images from the Netlify Function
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

      // Append images while avoiding existing duplicates
      setImages((prev) => {
        const existing = new Set(prev.map((img) => img.link));

        const newImages = (result.items || []).filter(
          (img) => !existing.has(img.link)
        );

        return [...prev, ...newImages];
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Reset when search term changes
  useEffect(() => {
    setImages([]);
    setStart(1);
    setError(null);
    setCanLoadMore(true);
    setNextPauseAt(BATCH_SIZE);
  }, [term]);

  // Fetch when search term or pagination changes
  useEffect(() => {
    fetchImages();
  }, [term, start]);

  // Pause infinite scroll after each 30-image batch
  useEffect(() => {
    if (images.length >= nextPauseAt) {
      setCanLoadMore(false);
    }
  }, [images.length, nextPauseAt]);

  // Called by IntersectionObserver
  const loadMore = () => {
    // Prevent automatic requests during an error
    if (!canLoadMore || loading || error) return;

    setStart((prev) => prev + PAGE_SIZE);
  };

  // Called by Show More button
  const showMore = () => {
    // Prevent further loading during an error
    if (loading || error) return;

    setNextPauseAt((prev) => prev + BATCH_SIZE);
    setCanLoadMore(true);
  };

  return {
    images,
    loading,
    error,
    canLoadMore,
    loadMore,
    retry: fetchImages,
    showMore,
  };
};
