import type { JSONContent } from '@tiptap/core'

export type ArticleStatus =
  | 'draft'
  | 'in_review'
  | 'changes_requested'
  | 'approved'
  | 'published'
  | 'archived'

export interface ArticleImage {
  url: string
  fileId: string
  alt: string
  width?: number | null
  height?: number | null
}

export interface ArticleAuthor {
  uid: string
  name: string
  email: string
}

export interface ArticleReview {
  reviewerUid: string
  reviewerName: string
  decision: 'approved' | 'changes_requested'
  comment: string
  reviewedAt: string
}

export interface Article {
  id: string
  title: string
  slug: string
  excerpt: string
  content: JSONContent
  coverImage: ArticleImage | null
  category: string
  tags: string[]
  status: ArticleStatus
  author: ArticleAuthor
  createdAt: string
  updatedAt: string
  submittedAt?: string | null
  approvedAt?: string | null
  publishedAt?: string | null
  publishedBy?: string | null
  review?: ArticleReview | null
  reviewComment?: string | null
  seo: {
    title?: string
    description?: string
  }
}