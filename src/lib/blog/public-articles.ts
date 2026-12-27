
import 'server-only'

import { io } from 'next/cache'
import { adminDb } from '@/lib/firebase/firebase-admin'
import type { Article } from '@/types/article'
import type { DocumentData } from 'firebase-admin/firestore'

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
  // Impede que operações internas do Firestore sejam executadas
  // durante o prerender estático.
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
  const snapshot = await adminDb
    .collection(COLLECTION)
    .where('slug', '==', slug)
    .where('status', '==', 'published')
    .limit(1)
    .get()

  if (snapshot.empty) return null

  const document = snapshot.docs[0]

  return normalizeArticle(document.id, document.data())
}
