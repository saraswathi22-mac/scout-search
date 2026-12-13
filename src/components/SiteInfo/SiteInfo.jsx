import { useState } from "react";
import { getSiteFavicon } from "../../utils/getSiteFavicon";
import { getSiteName } from "../../utils/getSiteName";
import { getSitePath } from "../../utils/getSitePath";
import { isValidExternalUrl } from "../../utils/urlValidation";
import "./SiteInfo.css";

const SiteInfo = ({ url }) => {
  const [failedFavicon, setFailedFavicon] = useState(null);

  if (!isValidExternalUrl(url)) {
    return null;
  }

  const siteName = getSiteName(url);
  const faviconUrl = getSiteFavicon(url);
  const sitePath = getSitePath(url);

  const canDisplayFavicon =
    isValidExternalUrl(faviconUrl) && failedFavicon !== faviconUrl;

  const letter = siteName?.charAt(0).toUpperCase() || "?";

  return (
    <a
      href={url}
      className="site-info"
      target="_blank"
      rel="noopener noreferrer"
    >
      {canDisplayFavicon ? (
        <img
          src={faviconUrl}
          alt=""
          className="site-icon"
          onError={() => setFailedFavicon(faviconUrl)}
        />
      ) : (
        <span className="site-icon site-icon-fallback" aria-hidden="true">
          {letter}
        </span>
      )}

      <div className="site-details">
        <span className="site-name">{siteName}</span>
        <span className="site-path">{sitePath}</span>
      </div>
    </a>
  );
};

export default SiteInfo;
