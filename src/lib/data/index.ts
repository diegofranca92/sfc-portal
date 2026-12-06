
/**
 * Ponto central de acesso aos dados públicos do portal SFC.
 */

// Turismo e Cultura
export {
  TOURISM_CONTENT,
  CULTURE_CONTENT,
  getTourismContent,
  getCultureContent,
} from "./portal-content";

export type {
  PortalContent,
  PortalGalleryImage,
} from "./portal-content";

// Eventos
export {
  EVENTS_CONTENT,
  getEvent,
  getPublishedEvents,
  getUpcomingOccurrences,
} from "./events";

export type {
  PortalEvent,
  EventOccurrence,
} from "./events";

// Banners
export {
  BANNERS_CONTENT,
  getActiveBanners,
  getBannerById,
} from "./banners";

export type {
  Banner,
} from "@/types/banner";

export type {
  PortalBannerSource,
  BannerMediaSource,
} from "@/types/banner-view";

// História
export {
  HISTORY_SECTIONS,
  getHistorySections,
} from "./history";

export type {
  HistorySectionView,
} from "@/types/history-view";

// Consultas centralizadas
export {
  getHomepageData,
  getHistoryPageData,
} from "./queries";
