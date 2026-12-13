import { isValidExternalUrl } from "./urlValidation";

export const getSiteFavicon = (url) => {
  if (!isValidExternalUrl(url)) {
    return null;
  }

  const { hostname } = new URL(url);

  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=32`;
};