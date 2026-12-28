import 'server-only'

import { io } from 'next/cache'
import type { DocumentData } from 'firebase-admin/firestore'

import { adminDb } from '@/lib/firebase/firebase-admin'
import type { Article } from '@/types/article'

const COLLECTION = 'articles'

function toIso(value: unknown): string | null {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    return value.toDate().toISOString()
  }

  return typeof value === 'string' ? value : null
}

function normalizeArticle(
  id: string,
  data: DocumentData
): Article {
  return {
    ...data,
    id,
    createdAt: toIso(data.createdAt) ?? '',
    updatedAt: toIso(data.updatedAt) ?? '',
    submittedAt: toIso(data.submittedAt),
    approvedAt: toIso(data.approvedAt),
    publishedAt: toIso(data.publishedAt)
  } as Article
}

export async function getPublishedArticles(): Promise<Article[]> {
  await io()

  const snapshot = await adminDb
    .collection(COLLECTION)
    .where('status', '==', 'published')
    .get()

  return snapshot.docs
    .map(doc => normalizeArticle(doc.id, doc.data()))
    .sort((a, b) => {
      const dateA = a.publishedAt
        ? new Date(a.publishedAt).getTime()
        : 0

      const dateB = b.publishedAt
        ? new Date(b.publishedAt).getTime()
        : 0

      return dateB - dateA
    })
}

export async function getPublishedArticleBySlug(
  slug: string
): Promise<Article | null> {
  await io()

  const snapshot = await adminDb
    .collection(COLLECTION)
    .where('slug', '==', slug)
    .limit(1)
    .get()

  if (snapshot.empty) return null

  const document = snapshot.docs[0]
  const data = document.data()

  // A consulta usa somente o slug; a publicação é validada aqui.
  if (data.status !== 'published') return null

  return normalizeArticle(document.id, data)
}