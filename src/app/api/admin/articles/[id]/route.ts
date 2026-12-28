import { NextRequest, NextResponse } from 'next/server'

import { getApiAdminAccess } from '@/lib/auth/admin-api'
import {
  buildContentAuditSnapshot,
  writeAdminAuditLog
} from '@/lib/audit/admin-audit'
import {
  hasPermission,
  isOwnerUser
} from '@/lib/auth/permissions'
import { adminDb } from '@/lib/firebase/firebase-admin'
import type { ArticleStatus } from '@/types/article'
import type { JSONContent } from '@tiptap/core'

interface RouteContext {
  params: Promise<{ id: string }>
}

interface ArticlePayload {
  title: string
  slug: string
  excerpt: string
  content: JSONContent
  coverImage: Record<string, unknown> | null
  category: string
  tags: string[]
  seo: {
    title: string
    description: string
  }
}

interface ReviewComment {
  id: string
  authorUid: string
  authorName: string
  body: string
  createdAt: string
}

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  )
}

function getPayload(body: Record<string, unknown>): ArticlePayload | null {
  const title = String(body.title ?? '').trim()
  const excerpt = String(body.excerpt ?? '').trim()
  const content = body.content

  if (title.length < 5 || excerpt.length < 20) {
    return null
  }

  if (!isValidContent(content)) {
    return null
  }

  const slug = slugify(String(body.slug || title))

  if (!slug) return null

  const seo = isRecord(body.seo) ? body.seo : {}

  return {
    title,
    slug,
    excerpt,
    content,
    coverImage: isRecord(body.coverImage) ? body.coverImage : null,
    category: String(body.category ?? '').trim(),
    tags: Array.isArray(body.tags)
      ? body.tags
          .filter((tag): tag is string => typeof tag === 'string')
          .map(tag => tag.trim())
          .filter(Boolean)
          .slice(0, 15)
      : [],
    seo: {
      title: String(seo.title ?? title).trim(),
      description: String(seo.description ?? excerpt).trim()
    }
  }
}

function getCapabilities(
  admin: NonNullable<
    Extract<
      Awaited<ReturnType<typeof getApiAdminAccess>>,
      { authorized: true }
    >['admin']
  >,
  article: Record<string, any>
) {
  const owner = isOwnerUser(admin)
  const isAuthor = article.author?.uid === admin.uid

  const canReview =
    owner ||
    hasPermission(admin, 'blog.articles.approve') ||
    hasPermission(admin, 'reviews.general.evaluate') ||
    hasPermission(admin, 'reviews.general.approve')

  const canPublish = hasPermission(admin, 'blog.articles.publish')
  const canUnpublish = hasPermission(admin, 'blog.articles.unpublish')

  return {
    currentUid: admin.uid,
    isOwner: owner,
    isAuthor,

    // O proprietário revisa e publica, mas não altera o texto de outro autor.
    canEdit: isAuthor && hasPermission(admin, 'blog.articles.edit'),

    canSubmit:
      isAuthor && hasPermission(admin, 'blog.articles.submit'),

    canReview,

    canComment: canReview || isAuthor,

    canPublish,
    canUnpublish,

    canDelete: hasPermission(admin, 'blog.articles.delete'),

    canDeleteAnyComment: owner
  }
}

function getReviewState(article: Record<string, any>) {
  const isPublished = article.status === 'published'
  const hasPendingRevision = Boolean(article.pendingRevision)

  if (isPublished && hasPendingRevision) {
    return String(article.revisionStatus ?? 'draft')
  }

  return String(article.status ?? 'draft')
}

function isReviewing(article: Record<string, any>) {
  return getReviewState(article) === 'in_review'
}

function isValidComment(value: unknown): value is ReviewComment {
  if (!isRecord(value)) return false

  return (
    typeof value.id === 'string' &&
    typeof value.authorUid === 'string' &&
    typeof value.authorName === 'string' &&
    typeof value.body === 'string' &&
    typeof value.createdAt === 'string'
  )
}

async function checkSlugAvailability(slug: string, id: string) {
  const duplicate = await adminDb
    .collection(COLLECTION)
    .where('slug', '==', slug)
    .limit(2)
    .get()

  return !duplicate.docs.some(item => item.id !== id)
}

async function auditArticle(
  admin: Parameters<typeof writeAdminAuditLog>[0]['actor'],
  action: Parameters<typeof writeAdminAuditLog>[0]['action'],
  id: string,
  title: string,
  description: string,
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  metadata?: Record<string, unknown>
) {
  return writeAdminAuditLog({
    actor: admin,
    action,
    targetType: 'article',
    targetId: id,
    targetName: title,
    description,
    before: buildContentAuditSnapshot('article', before),
    after: buildContentAuditSnapshot('article', after),
    metadata
  })
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  const access = await getApiAdminAccess('blog.articles.view')

  if (!access.authorized) {
    return NextResponse.json(
      { error: access.error },
      { status: access.status }
    )
  }

  try {
    const { id } = await context.params
    const document = await adminDb.collection(COLLECTION).doc(id).get()

    if (!document.exists) {
      return NextResponse.json(
        { error: 'Artigo não encontrado.' },
        { status: 404 }
      )
    }

    const article = {
      id: document.id,
      ...document.data()
    } as Record<string, any>

    const capabilities = getCapabilities(access.admin, article)

    // A tela de edição/revisão recebe a versão pendente quando ela existe.
    // A versão pública continua sendo o documento principal.
    const editorArticle =
      article.status === 'published' && article.pendingRevision
        ? {
            ...article,
            ...article.pendingRevision,
            id: article.id,
            status: article.status,
            revisionStatus: article.revisionStatus,
            publishedAt: article.publishedAt,
            author: article.author,
            pendingRevision: article.pendingRevision
          }
        : article

    return NextResponse.json({
      article,
      editorArticle,
      capabilities,
      reviewState: getReviewState(article),
      reviewComments: Array.isArray(article.reviewComments)
        ? article.reviewComments.filter(isValidComment)
        : [],
      assignedReviewer: article.assignedReviewer ?? null
    })
  } catch (error) {
    console.error('Erro ao buscar artigo:', error)

    return NextResponse.json(
      { error: 'Não foi possível carregar o artigo.' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Origem inválida.' },
      { status: 403 }
    )
  }

  const access = await getApiAdminAccess()

  if (!access.authorized) {
    return NextResponse.json(
      { error: access.error },
      { status: access.status }
    )
  }

  try {
    const admin = access.admin
    const { id } = await context.params
    const body = await request.json()

    if (!isRecord(body)) {
      return NextResponse.json(
        { error: 'Dados inválidos.' },
        { status: 400 }
      )
    }

    const reference = adminDb.collection(COLLECTION).doc(id)
    const document = await reference.get()

    if (!document.exists) {
      return NextResponse.json(
        { error: 'Artigo não encontrado.' },
        { status: 404 }
      )
    }

    const current = document.data() as Record<string, any>
    const intent = String(body.intent ?? 'save')
    const now = new Date().toISOString()

    const owner = isOwnerUser(admin)
    const isAuthor = current.author?.uid === admin.uid

    const canReview =
      owner ||
      hasPermission(admin, 'blog.articles.approve') ||
      hasPermission(admin, 'reviews.general.evaluate') ||
      hasPermission(admin, 'reviews.general.approve')

    const canPublish = hasPermission(admin, 'blog.articles.publish')
    const canUnpublish = hasPermission(admin, 'blog.articles.unpublish')

    const currentReviewState = getReviewState(current)
    const isPublished = current.status === 'published'
    const hasPendingRevision = Boolean(current.pendingRevision)

    if (
      typeof body.expectedUpdatedAt === 'string' &&
      typeof current.updatedAt === 'string' &&
      body.expectedUpdatedAt !== current.updatedAt
    ) {
      return NextResponse.json(
        {
          error:
            'Este artigo foi atualizado por outra pessoa. Atualize a página antes de salvar novamente.'
        },
        { status: 409 }
      )
    }

    if (intent === 'save') {
      if (!isAuthor || !hasPermission(admin, 'blog.articles.edit')) {
        return NextResponse.json(
          {
            error:
              'Somente o autor do artigo pode alterar o conteúdo. Você pode registrar observações na área de revisão.'
          },
          { status: 403 }
        )
      }

      if (
        currentReviewState === 'in_review' ||
        currentReviewState === 'approved'
      ) {
        return NextResponse.json(
          {
            error:
              'O artigo está em revisão ou aprovado. Aguarde a conclusão desta etapa antes de editar.'
          },
          { status: 409 }
        )
      }

      const payload = getPayload(body)

      if (!payload) {
        return NextResponse.json(
          {
            error:
              'Revise o título, o resumo, o endereço e o conteúdo do artigo.'
          },
          { status: 400 }
        )
      }

      const available = await checkSlugAvailability(payload.slug, id)

      if (!available) {
        return NextResponse.json(
          { error: 'Esse endereço já está sendo utilizado.' },
          { status: 409 }
        )
      }

      if (isPublished || hasPendingRevision) {
        const updated = {
          pendingRevision: {
            ...payload,
            updatedAt: now,
            updatedBy: admin.uid
          },
          revisionStatus: 'draft',
          revisionUpdatedAt: now,
          revisionUpdatedBy: admin.uid,
          updatedAt: now,
          updatedBy: admin.uid
        }

        await reference.update(updated)

        const auditOk = await auditArticle(
          admin,
          'article.updated',
          id,
          payload.title,
          `Salvou uma nova versão do artigo publicado "${payload.title}".`,
          current,
          { ...current, ...updated }
        )

        return NextResponse.json({
          success: true,
          status: current.status,
          reviewState: 'draft',
          updatedAt: now,
          auditWarning: !auditOk
        })
      }

      const updated = {
        ...payload,
        updatedAt: now,
        updatedBy: admin.uid
      }

      await reference.update(updated)

      const auditOk = await auditArticle(
        admin,
        'article.updated',
        id,
        payload.title,
        `Atualizou o artigo "${payload.title}".`,
        current,
        { ...current, ...updated }
      )

      return NextResponse.json({
        success: true,
        status: current.status,
        reviewState: current.status,
        updatedAt: now,
        auditWarning: !auditOk
      })
    }

    if (intent === 'submit') {
      if (!isAuthor || !hasPermission(admin, 'blog.articles.submit')) {
        return NextResponse.json(
          { error: 'Somente o autor pode enviar o artigo para revisão.' },
          { status: 403 }
        )
      }

      if (currentReviewState === 'in_review') {
        return NextResponse.json(
          { error: 'Este artigo já está aguardando revisão.' },
          { status: 409 }
        )
      }

      if (currentReviewState === 'approved') {
        return NextResponse.json(
          { error: 'Este artigo já foi aprovado.' },
          { status: 409 }
        )
      }

      if (isPublished && !current.pendingRevision) {
        return NextResponse.json(
          {
            error:
              'Salve as alterações da nova versão antes de enviá-la para revisão.'
          },
          { status: 409 }
        )
      }

      const updated = isPublished
        ? {
            revisionStatus: 'in_review',
            revisionSubmittedAt: now,
            revisionSubmittedBy: admin.uid,
            assignedReviewer: null,
            updatedAt: now,
            updatedBy: admin.uid
          }
        : {
            status: 'in_review' as ArticleStatus,
            submittedAt: now,
            assignedReviewer: null,
            updatedAt: now,
            updatedBy: admin.uid
          }

      await reference.update(updated)

      const auditOk = await auditArticle(
        admin,
        'article.submitted',
        id,
        current.title,
        `Enviou o artigo "${current.title}" para revisão.`,
        current,
        { ...current, ...updated }
      )

      return NextResponse.json({
        success: true,
        status: isPublished ? current.status : 'in_review',
        reviewState: 'in_review',
        updatedAt: now,
        auditWarning: !auditOk
      })
    }

    if (intent === 'claim_review') {
      if (!canReview) {
        return NextResponse.json(
          { error: 'Você não possui permissão para revisar artigos.' },
          { status: 403 }
        )
      }

      if (!isReviewing(current)) {
        return NextResponse.json(
          { error: 'Este artigo não está aguardando revisão.' },
          { status: 409 }
        )
      }

      const updated = {
        assignedReviewer: {
          uid: admin.uid,
          name: admin.name,
          assignedAt: now
        },
        updatedAt: now
      }

      await reference.update(updated)

      return NextResponse.json({
        success: true,
        assignedReviewer: updated.assignedReviewer,
        reviewState: currentReviewState
      })
    }

    if (intent === 'comment') {
      const canComment = canReview || isAuthor

      if (!canComment) {
        return NextResponse.json(
          { error: 'Você não pode comentar neste artigo.' },
          { status: 403 }
        )
      }

      const commentText = String(body.comment ?? '').trim()

      if (commentText.length < 2 || commentText.length > 3000) {
        return NextResponse.json(
          { error: 'O comentário deve ter entre 2 e 3.000 caracteres.' },
          { status: 400 }
        )
      }

      const comment: ReviewComment = {
        id: crypto.randomUUID(),
        authorUid: admin.uid,
        authorName: admin.name,
        body: commentText,
        createdAt: now
      }

      const comments = Array.isArray(current.reviewComments)
        ? current.reviewComments.filter(isValidComment)
        : []

      await reference.update({
        reviewComments: [...comments, comment],
        updatedAt: now
      })

      const auditOk = await auditArticle(
        admin,
        'article.updated',
        id,
        current.title,
        `Adicionou um comentário ao artigo "${current.title}".`,
        current,
        {
          ...current,
          reviewComments: [...comments, comment]
        },
        { commentId: comment.id }
      )

      return NextResponse.json({
        success: true,
        comment,
        auditWarning: !auditOk
      })
    }

    if (intent === 'delete_comment') {
      const commentId = String(body.commentId ?? '').trim()

      const comments = Array.isArray(current.reviewComments)
        ? current.reviewComments.filter(isValidComment)
        : []

      const target = comments.find(comment => comment.id === commentId)

      if (!target) {
        return NextResponse.json(
          { error: 'Comentário não encontrado.' },
          { status: 404 }
        )
      }

      const canDelete =
        owner ||
        target.authorUid === admin.uid

      if (!canDelete) {
        return NextResponse.json(
          {
            error:
              'Somente o proprietário ou quem escreveu o comentário pode removê-lo.'
          },
          { status: 403 }
        )
      }

      const nextComments = comments.filter(
        comment => comment.id !== commentId
      )

      await reference.update({
        reviewComments: nextComments,
        updatedAt: now
      })

      const auditOk = await auditArticle(
        admin,
        'article.updated',
        id,
        current.title,
        `Removeu um comentário do artigo "${current.title}".`,
        current,
        {
          ...current,
          reviewComments: nextComments
        },
        { deletedCommentId: commentId }
      )

      return NextResponse.json({
        success: true,
        reviewComments: nextComments,
        auditWarning: !auditOk
      })
    }

    if (intent === 'request_changes' || intent === 'approve') {
      if (!canReview) {
        return NextResponse.json(
          { error: 'Você não possui permissão para avaliar artigos.' },
          { status: 403 }
        )
      }

      if (!isReviewing(current)) {
        return NextResponse.json(
          { error: 'Este artigo não está aguardando revisão.' },
          { status: 409 }
        )
      }

      const comment = String(body.comment ?? '').trim()

      if (intent === 'request_changes' && comment.length < 5) {
        return NextResponse.json(
          {
            error:
              'Informe um comentário explicando os ajustes necessários.'
          },
          { status: 400 }
        )
      }

      const decision =
        intent === 'approve' ? 'approved' : 'changes_requested'

      const review = {
        reviewerUid: admin.uid,
        reviewerName: admin.name,
        decision,
        comment,
        reviewedAt: now
      }

      const updated = isPublished && hasPendingRevision
        ? {
            revisionStatus: decision,
            revisionReview: review,
            revisionReviewedAt: now,
            updatedAt: now,
            updatedBy: admin.uid
          }
        : {
            status: decision as ArticleStatus,
            review,
            approvedAt: decision === 'approved' ? now : null,
            updatedAt: now,
            updatedBy: admin.uid
          }

      await reference.update(updated)

      const auditOk = await auditArticle(
        admin,
        intent === 'approve' ? 'article.approved' : 'article.rejected',
        id,
        current.title,
        intent === 'approve'
          ? `Aprovou o artigo "${current.title}".`
          : `Solicitou ajustes no artigo "${current.title}".`,
        current,
        { ...current, ...updated },
        { comment }
      )

      return NextResponse.json({
        success: true,
        status: isPublished ? current.status : decision,
        reviewState: decision,
        review,
        auditWarning: !auditOk
      })
    }

    if (intent === 'publish') {
      if (!canPublish) {
        return NextResponse.json(
          { error: 'Você não possui permissão para publicar artigos.' },
          { status: 403 }
        )
      }

      if (isPublished && hasPendingRevision) {
        if (current.revisionStatus !== 'approved') {
          return NextResponse.json(
            {
              error:
                'A nova versão precisa ser aprovada antes de substituir a versão pública.'
            },
            { status: 409 }
          )
        }

        const revision = current.pendingRevision

        const updated = {
          ...revision,
          status: 'published' as ArticleStatus,
          publishedAt: current.publishedAt ?? now,
          publishedBy: admin.uid,
          pendingRevision: null,
          revisionStatus: null,
          revisionPublishedAt: now,
          revisionPublishedBy: admin.uid,
          updatedAt: now,
          updatedBy: admin.uid
        }

        await reference.update(updated)

        const auditOk = await auditArticle(
          admin,
          'article.published',
          id,
          String(revision.title ?? current.title),
          `Publicou a nova versão do artigo "${String(revision.title ?? current.title)}".`,
          current,
          { ...current, ...updated }
        )

        return NextResponse.json({
          success: true,
          status: 'published',
          reviewState: 'published',
          updatedAt: now,
          auditWarning: !auditOk
        })
      }

      if (current.status !== 'approved') {
        return NextResponse.json(
          { error: 'O artigo precisa ser aprovado antes da publicação.' },
          { status: 409 }
        )
      }

      const updated = {
        status: 'published' as ArticleStatus,
        publishedAt: now,
        publishedBy: admin.uid,
        updatedAt: now,
        updatedBy: admin.uid
      }

      await reference.update(updated)

      const auditOk = await auditArticle(
        admin,
        'article.published',
        id,
        current.title,
        `Publicou o artigo "${current.title}".`,
        current,
        { ...current, ...updated }
      )

      return NextResponse.json({
        success: true,
        status: 'published',
        reviewState: 'published',
        updatedAt: now,
        auditWarning: !auditOk
      })
    }

    if (intent === 'unpublish') {
      if (!canUnpublish) {
        return NextResponse.json(
          { error: 'Você não possui permissão para retirar artigos do ar.' },
          { status: 403 }
        )
      }

      if (!isPublished) {
        return NextResponse.json(
          { error: 'Este artigo não está publicado.' },
          { status: 409 }
        )
      }

      const updated = {
        status: 'approved' as ArticleStatus,
        publishedAt: null,
        publishedBy: null,
        updatedAt: now,
        updatedBy: admin.uid
      }

      await reference.update(updated)

      const auditOk = await auditArticle(
        admin,
        'article.unpublished',
        id,
        current.title,
        `Retirou o artigo "${current.title}" do ar.`,
        current,
        { ...current, ...updated }
      )

      return NextResponse.json({
        success: true,
        status: 'approved',
        reviewState: 'approved',
        updatedAt: now,
        auditWarning: !auditOk
      })
    }

    return NextResponse.json(
      { error: 'Operação não reconhecida.' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Erro ao atualizar artigo:', error)

    return NextResponse.json(
      { error: 'Não foi possível atualizar o artigo.' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Origem inválida.' },
      { status: 403 }
    )
  }

  const access = await getApiAdminAccess('blog.articles.delete')

  if (!access.authorized) {
    return NextResponse.json(
      { error: access.error },
      { status: access.status }
    )
  }

  try {
    const { id } = await context.params
    const reference = adminDb.collection(COLLECTION).doc(id)
    const document = await reference.get()

    if (!document.exists) {
      return NextResponse.json(
        { error: 'Artigo não encontrado.' },
        { status: 404 }
      )
    }

    const article = document.data() as Record<string, any>

    if (
      article.status === 'published' &&
      !hasPermission(access.admin, 'blog.articles.unpublish')
    ) {
      return NextResponse.json(
        {
          error:
            'Retire o artigo do ar antes de excluí-lo. Você não possui permissão para fazer isso.'
        },
        { status: 403 }
      )
    }

    await reference.delete()

    const auditOk = await writeAdminAuditLog({
      actor: access.admin,
      action: 'article.deleted',
      targetType: 'article',
      targetId: id,
      targetName: String(article.title ?? ''),
      description: `Excluiu o artigo "${String(article.title ?? id)}".`,
      before: buildContentAuditSnapshot('article', article)
    })

    return NextResponse.json({
      success: true,
      auditWarning: !auditOk
    })
  } catch (error) {
    console.error('Erro ao excluir artigo:', error)

    return NextResponse.json(
      { error: 'Não foi possível excluir o artigo.' },
      { status: 500 }
    )
  }
}