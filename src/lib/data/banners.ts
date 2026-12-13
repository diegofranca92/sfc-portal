
import type {
  PortalBannerSource,
} from "@/types/banner-view";

/**
 * Dados estáticos dos banners da página inicial.
 */
export const BANNERS_CONTENT: PortalBannerSource[] = [];

/**
 * Verifica se o banner está dentro do período de exibição.
 */
function isWithinSchedule(
  banner: PortalBannerSource,
  referenceTime: number
): boolean {
  if (banner.startsAt) {
    const startsAt = new Date(banner.startsAt).getTime();

    if (
      !Number.isFinite(startsAt) ||
      startsAt > referenceTime
    ) {
      return false;
    }
  }

  if (banner.endsAt) {
    const endsAt = new Date(banner.endsAt).getTime();

    if (
      !Number.isFinite(endsAt) ||
      endsAt < referenceTime
    ) {
      return false;
    }
  }

  return true;
}

/**
 * Retorna os banners habilitados.
 *
 * Quando referenceDate é informada, também verifica
 * o período de exibição.
 *
 * Sem referenceDate, considera todos os banners habilitados,
 * sem avaliar restrições temporais.
 *
 * Isso evita leituras implícitas de new Date() durante
 * o prerender estático do Next.js.
 */
export function getActiveBanners(
  referenceDate?: Date
): PortalBannerSource[] {
  const banners = BANNERS_CONTENT.filter(
    (banner) => banner.enabled
  );

  if (!referenceDate) {
    return [...banners].sort(
      (a, b) => a.order - b.order
    );
  }

  const referenceTime = referenceDate.getTime();

  return banners
    .filter((banner) =>
      isWithinSchedule(banner, referenceTime)
    )
    .sort((a, b) => a.order - b.order);
}

/**
 * Busca um banner pelo identificador.
 */
export function getBannerById(
  id: string
): PortalBannerSource | undefined {
  return BANNERS_CONTENT.find(
    (banner) => banner.id === id
  );
}
