import type { Timestamp } from "firebase/firestore";

export type ContentStatus =
  | "draft"
  | "published"
  | "archived";

export interface BaseContent {
  id: string;
  title: string;
  slug: string;
  description: string;

  status: ContentStatus;
  featured: boolean;
  featuredOrder: number;

  createdAt: Timestamp;
  updatedAt: Timestamp;
  createdBy: string;
  updatedBy: string;
  publishedAt?: Timestamp;
}

export interface MediaAsset {
  url: string;
  fileId: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}