import type { MediaAsset } from "./content";

export interface Banner {
  id: string;
  title: string;
  subtitle: string;

  desktopImage: MediaAsset;
  mobileImage?: MediaAsset;

  ctaLabel?: string;
  ctaUrl?: string;

  alignment: "left" | "center" | "right";
  overlayOpacity: number;

  active: boolean;
  order: number;

  startsAt?: Date;
  endsAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}