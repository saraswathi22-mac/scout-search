import { useState } from "react";
import { isValidExternalUrl } from "../../utils/urlValidation";

function PhotoCard({ image }) {
  const [failedUrls, setFailedUrls] = useState([]);

  const contextLink = image?.image?.contextLink;
  const isValidLink = isValidExternalUrl(contextLink);

  const imageUrl = [
    image?.link,
    image?.image?.thumbnailLink,
  ].find(
    (url) =>
      isValidExternalUrl(url) &&
      !failedUrls.includes(url),
  );

  const title = image?.title || "Search image";

  const content = (
    <>
      {imageUrl ? (
        <img
          key={imageUrl}
          src={imageUrl}
          alt={title}
          className="photoImage"
          loading="lazy"
          onError={() =>
            setFailedUrls((prev) =>
              prev.includes(imageUrl)
                ? prev
                : [...prev, imageUrl],
            )
          }
        />
      ) : (
        <div className="photoImage photoPlaceholder">
          Image unavailable
        </div>
      )}

      <p className="photoTitle">{title}</p>
    </>
  );

  if (!isValidLink) {
    return (
      <div className="photoCard invalidPhotoCard">
        {content}
      </div>
    );
  }

  return (
    <a
      href={contextLink}
      target="_blank"
      rel="noopener noreferrer"
      className="photoCard"
    >
      {content}
    </a>
  );
}

export default PhotoCard;