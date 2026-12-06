
import type { MediaAsset } from "./content";
import type { Banner } from "./banner";

export type BannerMediaSource = Omit<
  MediaAsset,
  "fileId"
> & {
  fileId?: string;
};

/**
 * Representação de um banner cadastrado em dados estáticos.
 *
 * Mantém o contrato oficial Banner, mas permite imagens
 * locais sem fileId e dispensa auditoria fictícia.
 */
export type PortalBannerSource = Omit<
  Banner,
  | "image"
  | "mobileImage"
  | "createdAt"
  | "updatedAt"
  | "createdBy"
  | "updatedBy"
> & {
  image: BannerMediaSource;
  mobileImage?: BannerMediaSource;

  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
};
