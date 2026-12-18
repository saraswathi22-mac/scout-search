const ALLOWED_PROTOCOLS = ["http:", "https:"];

export const isValidExternalUrl = (url: string): boolean => {
  if (typeof url !== "string" || !url.trim()) {
    return false;
  }

  try {
    const parsedUrl = new URL(url);

    return ALLOWED_PROTOCOLS.includes(
      parsedUrl.protocol
    );
  } catch {
    return false;
  }
};