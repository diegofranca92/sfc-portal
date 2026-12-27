import { NextRequest, NextResponse } from 'next/server'

import { getApiAdminAccess } from '@/lib/auth/admin-api'
import {
  buildContentAuditSnapshot,
  writeAdminAuditLog
} from '@/lib/audit/admin-audit'
import { adminDb } from '@/lib/firebase/firebase-admin'
import type { Article, ArticleStatus } from '@/types/article'
import type { JSONContent } from '@tiptap/core'

const COLLECTION = 'articles'

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  return !origin || origin === request.nextUrl.origin
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function isValidContent(value: unknown): value is JSONContent {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false
  }

  const content = value as JSONContent

  return content.type === 'doc' && Array.isArray(content.content)
}

function serializeArticle(
  id: string,
  data: FirebaseFirestore.DocumentData
): Article {
  const toIso = (value: unknown): string | null => {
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

export async function GET(request: NextRequest) {
  const access = await getApiAdminAccess('blog.articles.view')

  if (!access.authorized) {
    return NextResponse.json(
      { error: access.error },
      { status: access.status }
    )
  }

  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const authorId = searchParams.get('authorId')

    const snapshot = await adminDb.collection(COLLECTION).get()

    let articles = snapshot.docs.map(doc =>
      serializeArticle(doc.id, doc.data())
    )

    if (status) {
      articles = articles.filter(article => article.status === status)
    }

    if (authorId) {
      articles = articles.filter(article => article.author.uid === authorId)
    }

    articles.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime()
    )

    return NextResponse.json({ articles })
  } catch (error) {
    console.error('Erro ao listar artigos:', error)

    return NextResponse.json(
      { error: 'Não foi possível carregar os artigos.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Origem inválida.' },
      { status: 403 }
    )
  }

  const access = await getApiAdminAccess('blog.articles.create')

  if (!access.authorized) {
    return NextResponse.json(
      { error: access.error },
      { status: access.status }
    )
  }

  try {
    const admin = access.admin
    const body = await request.json()

    const title = String(body.title ?? '').trim()
    const excerpt = String(body.excerpt ?? '').trim()
    const category = String(body.category ?? '').trim()
    const content = body.content

    if (title.length < 5) {
      return NextResponse.json(
        { error: 'O título precisa ter pelo menos 5 caracteres.' },
        { status: 400 }
      )
    }

    if (excerpt.length < 20) {
      return NextResponse.json(
        { error: 'O resumo precisa ter pelo menos 20 caracteres.' },
        { status: 400 }
      )
    }

    if (!isValidContent(content)) {
      return NextResponse.json(
        { error: 'O conteúdo do artigo é inválido.' },
        { status: 400 }
      )
    }

    const slug = slugify(String(body.slug || title))

    if (!slug) {
      return NextResponse.json(
        { error: 'Informe um endereço válido para o artigo.' },
        { status: 400 }
      )
    }

    const existingSlug = await adminDb
      .collection(COLLECTION)
      .where('slug', '==', slug)
      .limit(1)
      .get()

    if (!existingSlug.empty) {
      return NextResponse.json(
        { error: 'Já existe um artigo com esse endereço.' },
        { status: 409 }
      )
    }

    const coverImage = body.coverImage ?? null

    if (
      coverImage &&
      (
        typeof coverImage.url !== 'string' ||
        typeof coverImage.fileId !== 'string'
      )
    ) {
      return NextResponse.json(
        { error: 'A imagem de capa é inválida.' },
        { status: 400 }
      )
    }

    const now = new Date().toISOString()

    const articleData = {
      title,
      slug,
      excerpt,
      content,
      coverImage,
      category,
      tags: Array.isArray(body.tags)
        ? body.tags
            .filter((tag: unknown) => typeof tag === 'string')
            .map((tag: string) => tag.trim())
            .filter(Boolean)
            .slice(0, 15)
        : [],
      status: 'draft' as ArticleStatus,
      author: {
        uid: admin.uid,
        name: admin.name,
        email: admin.email
      },
      createdAt: now,
      updatedAt: now,
      submittedAt: null,
      approvedAt: null,
      publishedAt: null,
      publishedBy: null,
      review: null,
      seo: {
        title: String(body.seo?.title ?? title).trim(),
        description: String(body.seo?.description ?? excerpt).trim()
      }
    }

    const document = await adminDb
      .collection(COLLECTION)
      .add(articleData)

    const auditOk = await writeAdminAuditLog({
      actor: admin,
      action: 'article.created',
      targetType: 'article',
      targetId: document.id,
      targetName: title,
      description: `Criou o artigo "${title}".`,
      after: buildContentAuditSnapshot('article', articleData)
    })

    return NextResponse.json(
      {
        article: {
          id: document.id,
          ...articleData
        },
        auditWarning: !auditOk
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Erro ao criar artigo:', error)

    return NextResponse.json(
      { error: 'Não foi possível criar o artigo.' },
      { status: 500 }
    )
  }
}