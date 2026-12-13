import { useState } from "react";
import { getSiteFavicon } from "../../utils/getSiteFavicon";
import { isValidExternalUrl } from "../../utils/urlValidation";
import "./ResultThumbnail.css";

function ResultThumbnail({ item }) {
  const [failedUrls, setFailedUrls] = useState([]);

  const isValidLink = isValidExternalUrl(item?.link);

  const canDisplayUrl = (url) =>
    isValidExternalUrl(url) &&
    !failedUrls.includes(url);

  const handleImageError = (url) => {
    setFailedUrls((prev) =>
      prev.includes(url) ? prev : [...prev, url],
    );
  };

  const image = [
    item?.pagemap?.cse_image?.[0]?.src,
    item?.pagemap?.cse_thumbnail?.[0]?.src,
  ].find(canDisplayUrl);

  const favicon = isValidLink
    ? getSiteFavicon(item.link)
    : null;

  if (image) {
    return (
      <img
        key={image}
        className="resultThumbnail"
        src={image}
        alt={item?.title || "Search result"}
        onError={() => handleImageError(image)}
      />
    );
  }

  if (canDisplayUrl(favicon)) {
    return (
      <div className="resultThumbnail faviconThumbnail">
        <img
          key={favicon}
          className="faviconImage"
          src={favicon}
          alt=""
          onError={() => handleImageError(favicon)}
        />
      </div>
    );
  }

  const letter = isValidLink
    ? new URL(item.link).hostname.charAt(0).toUpperCase()
    : item?.title?.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="resultThumbnail placeholderThumbnail">
      {letter}
    </div>
  );
}

export default ResultThumbnail;
