
import type { BaseContent, MediaAsset } from "./content";

export type CulturalCategory =
  | "capoeira"
  | "samba"
  | "charanga"
  | "dance"
  | "music"
  | "religious"
  | "craft"
  | "traditional"
  | "other";

export interface CulturalContact {
  name?: string;
  phone?: string;
  email?: string;
  instagram?: string;
  website?: string;
}

export interface CulturalGroup extends BaseContent {
  category: CulturalCategory;

  coverImage: MediaAsset;
  gallery: MediaAsset[];

  history?: string;
  activities?: string[];
  neighborhood?: string;
  contact?: CulturalContact;

  foundedAt?: string;
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
    website?: string;
  };
}
