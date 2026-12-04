import type { BaseContent, MediaAsset } from "./content";

export interface Attraction extends BaseContent {
  category:
    | "island"
    | "historical"
    | "religious"
    | "nature"
    | "experience";

  coverImage: MediaAsset;
  gallery: MediaAsset[];

  address?: string;

  location?: {
    lat: number;
    lng: number;
  };

  howToGetThere?: string;
  visitingInformation?: string;

  visitingStatus?:
    | "open"
    | "restricted"
    | "closed"
    | "unknown";
}