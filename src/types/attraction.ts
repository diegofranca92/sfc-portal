
import type { BaseContent, MediaAsset } from "./content";

export type AttractionCategory =
  | "island"
  | "beach"
  | "historical"
  | "religious"
  | "nature"
  | "viewpoint"
  | "experience"
  | "other";

export type VisitingStatus =
  | "open"
  | "restricted"
  | "appointment"
  | "unconfirmed";

export interface AttractionLocation {
  address?: string;
  neighborhood?: string;
  latitude?: number;
  longitude?: number;
}

export interface Attraction extends BaseContent {
  category: AttractionCategory;
  coverImage: MediaAsset;
  gallery: MediaAsset[];

  location: AttractionLocation;

  howToGetThere?: string;
  visitingInformation?: string;
  visitingStatus: VisitingStatus;

  recommendedDuration?: string;
  accessibilityInformation?: string;
  contactInformation?: string;
}
