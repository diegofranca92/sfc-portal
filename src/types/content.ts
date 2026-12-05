
export type ContentStatus = "draft" | "published" | "archived";

export interface MediaAsset {
  url: string;
  fileId: string;
  alt: string;
  caption?: string;
  credit?: string;
  width?: number;
  height?: number;
}

export interface SEOFields {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  ogImage?: string;
}

export interface AuditFields {
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  publishedAt?: string;
}

export interface BaseContent extends AuditFields {
  id: string;
  title: string;
  slug: string;
  description: string;
  excerpt: string;
  status: ContentStatus;
  featured: boolean;
  featuredOrder: number;
  seo?: SEOFields;
}
