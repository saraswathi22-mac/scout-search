const sanitizeWebSearchItem = (item) => {
  const primaryImage = item.pagemap?.cse_image?.[0]?.src;
  const thumbnail = item.pagemap?.cse_thumbnail?.[0]?.src;

  return {
    title: item.title,
    link: item.link,
    snippet: item.snippet,

    pagemap: {
      cse_image: primaryImage ? [{ src: primaryImage }] : [],
      cse_thumbnail: thumbnail ? [{ src: thumbnail }] : [],
    },
  };
};

const sanitizeImageSearchItem = (item) => {
  return {
    title: item.title,
    link: item.link,

    image: {
      contextLink: item.image?.contextLink,
      thumbnailLink: item.image?.thumbnailLink,
    },
  };
};

export const sanitizeSearchResponse = (data, searchType) => {
  const isImageSearch = searchType === "image";

  const items = Array.isArray(data.items) ? data.items : [];

  return {
    items: items.map(
      isImageSearch ? sanitizeImageSearchItem : sanitizeWebSearchItem
    ),

    searchInformation: {
      formattedTotalResults:
        data.searchInformation?.formattedTotalResults ?? "0",

      formattedSearchTime: data.searchInformation?.formattedSearchTime ?? "0",
    },

    queries: {
      ...(data.queries?.previousPage?.length && {
        previousPage: [
          {
            startIndex: data.queries.previousPage[0].startIndex,
          },
        ],
      }),

      ...(data.queries?.nextPage?.length && {
        nextPage: [
          {
            startIndex: data.queries.nextPage[0].startIndex,
          },
        ],
      }),
    },
  };
};
