
import type { MediaAsset } from "./content";

export interface BannerCTA {
  label: string;
  href: string;
  external?: boolean;
}

export interface Banner {
  id: string;

  title: string;
  subtitle?: string;
  description?: string;

  image: MediaAsset;
  mobileImage?: MediaAsset;

  cta?: BannerCTA;

  enabled: boolean;
  order: number;

  startsAt?: string;
  endsAt?: string;

  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}
