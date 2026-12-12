import "./ErrorState.css";
import { RATE_LIMIT_MESSAGE } from "../../constants/errorMessages";

function ErrorState({ onRetry, error, variant = "image" }) {
  const isRateLimited = error === RATE_LIMIT_MESSAGE;
  const isWebSearch = variant === "web";

  const heading = isRateLimited
    ? "Too many requests"
    : isWebSearch
      ? "Couldn't load search results"
      : "Couldn't load images";

  const message = isRateLimited
    ? RATE_LIMIT_MESSAGE
    : isWebSearch
      ? "Something went wrong while fetching search results."
      : "Something went wrong while fetching images.";

  return (
    <div className="error-state" role="alert">
      <span className="error-icon" aria-hidden="true">
        {isRateLimited ? "⏳" : "⚠️"}
      </span>

      <h2>{heading}</h2>

      <p>{message}</p>

      <button type="button" onClick={onRetry}>
        Try Again
      </button>
    </div>
  );
}

export default ErrorState;
