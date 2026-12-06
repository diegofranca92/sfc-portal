
import {
  TOURISM_CONTENT,
  CULTURE_CONTENT,
} from "./portal-content";

import {
  getPublishedEvents,
} from "./events";

import {
  getActiveBanners,
} from "./banners";

import {
  getHistorySections,
} from "./history";

/**
 * Retorna os conteúdos necessários para montar a página inicial.
 */
export function getHomepageData() {
  const featuredTourism = TOURISM_CONTENT
    .filter(
      (item) => item.published && item.featured
    )
    .sort(
      (a, b) => a.featuredOrder - b.featuredOrder
    );

  const featuredCulture = CULTURE_CONTENT
    .filter(
      (item) => item.published && item.featured
    )
    .sort(
      (a, b) => a.featuredOrder - b.featuredOrder
    );

  return {
    banners: getActiveBanners(),
    tourism: featuredTourism,
    culture: featuredCulture,
    events: getPublishedEvents(),
  };
}

/**
 * Retorna os blocos editoriais da página História.
 */
export function getHistoryPageData() {
  return {
    sections: getHistorySections(),
  };
}
