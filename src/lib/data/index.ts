/**
 * Ponto central de acesso aos dados públicos do portal SFC.
 */

// Turismo e Cultura
export {
  CULTURE_CONTENT,
  getCultureContent,
  getTourismContent,
  TOURISM_CONTENT
} from './portal-content'

export type { PortalContent, PortalGalleryImage } from './portal-content'

// Eventos
export { getEvent, getPublishedEvents, getUpcomingOccurrences } from './events'

export type { EventOccurrence, PortalEvent } from './events'

// Banners
export { BANNERS_CONTENT, getActiveBanners, getBannerById } from './banners'

export type { Banner } from '@/types/banner'

export type { BannerMediaSource, PortalBannerSource } from '@/types/banner-view'

// História
export { getHistorySections, HISTORY_SECTIONS } from './history'

export type { HistorySectionView } from '@/types/history-view'

// Consultas centralizadas
export { getHistoryPageData, getHomepageData } from './queries'
