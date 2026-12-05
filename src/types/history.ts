
import type { BaseContent, MediaAsset } from "./content";

export interface HistoricalSection {
  id: string;
  title: string;
  content: string;
  image?: MediaAsset;
  imagePosition?: "left" | "right";
  order: number;
}

export interface HistoricalPage extends BaseContent {
  coverImage?: MediaAsset;
  sections: HistoricalSection[];
  gallery: MediaAsset[];
  historicalPeriod?: string;
  sources?: {
    title: string;
    url?: string;
    reference?: string;
  }[];
}
