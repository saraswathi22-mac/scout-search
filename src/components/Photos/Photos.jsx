import { useEffect, useRef } from "react";
import { useImageSearch } from "../../hooks/useImageSearch";
import ImageSkeleton from "../ImageSkeleton/ImageSkeleton";
import "./Photos.css";
import ErrorState from "../ErrorState/ErrorState";
import EmptyState from "../EmptyState/EmptyState";

function Photos({ term }) {
  const { images, loading, error, canLoadMore, loadMore, retry, showMore } =
    useImageSearch(term);

  const loaderRef = useRef(null);

  useEffect(() => {
    // Stop observing during loading errors
    if (!canLoadMore || error) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading && !error) {
          loadMore();
        }
      },
      { threshold: 1 },
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [loadMore, loading, canLoadMore, error]);

  // Initial loading state
  if (loading && images.length === 0) {
    return <ImageSkeleton />;
  }

  // Initial request failure
  if (error && images.length === 0) {
    return <ErrorState error={error} onRetry={retry} />;
  }

  // Empty search results
  if (!loading && images.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="photos">
      {images.map((image, index) => (
        <a
          key={`${image.link}-${index}`}
          href={image.image.contextLink}
          target="_blank"
          rel="noopener noreferrer"
          className="photoCard"
        >
          <img
            src={image.link}
            alt={image.title}
            className="photoImage"
            loading="lazy"
            onError={(e) => {
              e.target.src = image.image.thumbnailLink;
            }}
          />

          <p className="photoTitle">{image.title}</p>
        </a>
      ))}

      {/* Loading additional images */}
      {loading && images.length > 0 && <ImageSkeleton count={4} />}

      {/* Preserve existing images and display the error */}
      {error && images.length > 0 && (
        <div className="photosError">
          <ErrorState error={error} onRetry={retry} />
        </div>
      )}

      {/* Show More button */}
      {!error && !canLoadMore && (
        <div className="loadMorePrompt">
          <p>Want to explore more images?</p>

          <button
            type="button"
            className="showMoreBtn"
            onClick={showMore}
            disabled={loading}
          >
            Show More
          </button>
        </div>
      )}

      {/* Infinite scroll observer target */}
      {!error && canLoadMore && <div ref={loaderRef} />}
    </div>
  );
}

export default Photos;
