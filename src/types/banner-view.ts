import type { MediaAsset } from "./content";
import type { Banner } from "./banner";

export type BannerMediaSource = Omit<MediaAsset, "fileId"> & {
  fileId?: string;
};

export type PortalBannerSource = Omit<
  Banner,
  "image" | "mobileImage" | "createdAt" | "updatedAt" | "createdBy" | "updatedBy"
> & {
  image: BannerMediaSource;
  mobileImage?: BannerMediaSource;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
};