import "./ErrorState.css";
import { RATE_LIMIT_MESSAGE } from "../../constants/errorMessages";

function ErrorState({ onRetry, error }) {
  const isRateLimited = error === RATE_LIMIT_MESSAGE;

  return (
    <div className="error-state" role="alert">
      <span className="error-icon" aria-hidden="true">
        {isRateLimited ? "⏳" : "⚠️"}
      </span>

      <h2>{isRateLimited ? "Too many requests" : "Couldn't load images"}</h2>

      <p>
        {isRateLimited
          ? RATE_LIMIT_MESSAGE
          : "Something went wrong while fetching images."}
      </p>

      <button type="button" onClick={onRetry}>
        Try Again
      </button>
    </div>
  );
}

export default ErrorState;
