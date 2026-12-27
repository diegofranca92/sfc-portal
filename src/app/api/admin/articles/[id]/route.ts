import { NextRequest, NextResponse } from 'next/server'

import { getApiAdminAccess } from '@/lib/auth/admin-api'
import {
  buildContentAuditSnapshot,
  writeAdminAuditLog
} from '@/lib/audit/admin-audit'
import { hasPermission } from '@/lib/auth/permissions'
import { adminDb } from '@/lib/firebase/firebase-admin'
import type { ArticleStatus } from '@/types/article'
import type { JSONContent } from '@tiptap/core'

interface RouteContext {
  params: Promise<{ id: string }>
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

export async function GET(
  request: NextRequest,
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

    return NextResponse.json({
      article: {
        id: document.id,
        ...document.data()
      }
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

    const reference = adminDb.collection(COLLECTION).doc(id)
    const document = await reference.get()

    if (!document.exists) {
      return NextResponse.json(
        { error: 'Artigo não encontrado.' },
        { status: 404 }
      )
    }

    const current = document.data()!
    const intent = String(body.intent ?? 'save')
    const now = new Date().toISOString()

    const isAuthor = current.author?.uid === admin.uid
    const canEdit = hasPermission(admin, 'blog.articles.edit')
    const canApprove = hasPermission(admin, 'blog.articles.approve')
    const canPublish = hasPermission(admin, 'blog.articles.publish')
    const canUnpublish = hasPermission(admin, 'blog.articles.unpublish')

    if (intent === 'save') {
      if (!canEdit && !isAuthor) {
        return NextResponse.json(
          { error: 'Você não pode editar este artigo.' },
          { status: 403 }
        )
      }

      if (
        current.status === 'published' &&
        !canPublish
      ) {
        return NextResponse.json(
          {
            error:
              'Um artigo publicado só pode ser editado por quem possui permissão de publicação.'
          },
          { status: 403 }
        )
      }

      const title = String(body.title ?? '').trim()
      const excerpt = String(body.excerpt ?? '').trim()
      const content = body.content

      if (title.length < 5 || excerpt.length < 20) {
        return NextResponse.json(
          { error: 'Revise o título e o resumo do artigo.' },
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

      const duplicate = await adminDb
        .collection(COLLECTION)
        .where('slug', '==', slug)
        .limit(2)
        .get()

      if (duplicate.docs.some(item => item.id !== id)) {
        return NextResponse.json(
          { error: 'Esse endereço já está sendo utilizado.' },
          { status: 409 }
        )
      }

      const updated = {
        title,
        slug,
        excerpt,
        content,
        coverImage: body.coverImage ?? null,
        category: String(body.category ?? '').trim(),
        tags: Array.isArray(body.tags)
          ? body.tags
              .filter((tag: unknown) => typeof tag === 'string')
              .map((tag: string) => tag.trim())
              .filter(Boolean)
              .slice(0, 15)
          : [],
        seo: {
          title: String(body.seo?.title ?? title).trim(),
          description: String(body.seo?.description ?? excerpt).trim()
        },
        updatedAt: now,
        updatedBy: admin.uid
      }

      await reference.update(updated)

      const auditOk = await writeAdminAuditLog({
        actor: admin,
        action: 'article.updated',
        targetType: 'article',
        targetId: id,
        targetName: title,
        description: `Atualizou o artigo "${title}".`,
        before: buildContentAuditSnapshot('article', current),
        after: buildContentAuditSnapshot('article', {
          ...current,
          ...updated
        })
      })

      return NextResponse.json({
        success: true,
        article: {
          id,
          ...current,
          ...updated
        },
        auditWarning: !auditOk
      })
    }

    if (intent === 'submit') {
      if (!hasPermission(admin, 'blog.articles.submit')) {
        return NextResponse.json(
          { error: 'Você não pode enviar artigos para revisão.' },
          { status: 403 }
        )
      }

      if (
        !['draft', 'changes_requested'].includes(current.status)
      ) {
        return NextResponse.json(
          { error: 'Este artigo não pode ser enviado para revisão.' },
          { status: 409 }
        )
      }

      const updated = {
        status: 'in_review' as ArticleStatus,
        submittedAt: now,
        updatedAt: now,
        updatedBy: admin.uid
      }

      await reference.update(updated)

      const auditOk = await writeAdminAuditLog({
        actor: admin,
        action: 'article.submitted',
        targetType: 'article',
        targetId: id,
        targetName: current.title,
        description: `Enviou o artigo "${current.title}" para revisão.`,
        before: buildContentAuditSnapshot('article', current),
        after: buildContentAuditSnapshot('article', {
          ...current,
          ...updated
        })
      })

      return NextResponse.json({
        success: true,
        status: updated.status,
        auditWarning: !auditOk
      })
    }

    if (intent === 'request_changes' || intent === 'approve') {
      if (!canApprove) {
        return NextResponse.json(
          { error: 'Você não possui permissão para avaliar artigos.' },
          { status: 403 }
        )
      }

      if (current.status !== 'in_review') {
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

      const nextStatus: ArticleStatus =
        intent === 'approve' ? 'approved' : 'changes_requested'

      const updated = {
        status: nextStatus,
        review: {
          reviewerUid: admin.uid,
          reviewerName: admin.name,
          decision:
            intent === 'approve'
              ? 'approved'
              : 'changes_requested',
          comment,
          reviewedAt: now
        },
        approvedAt: intent === 'approve' ? now : null,
        updatedAt: now,
        updatedBy: admin.uid
      }

      await reference.update(updated)

      const auditOk = await writeAdminAuditLog({
        actor: admin,
        action:
          intent === 'approve'
            ? 'article.approved'
            : 'article.rejected',
        targetType: 'article',
        targetId: id,
        targetName: current.title,
        description:
          intent === 'approve'
            ? `Aprovou o artigo "${current.title}".`
            : `Solicitou ajustes no artigo "${current.title}".`,
        before: buildContentAuditSnapshot('article', current),
        after: buildContentAuditSnapshot('article', {
          ...current,
          ...updated
        }),
        metadata: { comment }
      })

      return NextResponse.json({
        success: true,
        status: nextStatus,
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

      const auditOk = await writeAdminAuditLog({
        actor: admin,
        action: 'article.published',
        targetType: 'article',
        targetId: id,
        targetName: current.title,
        description: `Publicou o artigo "${current.title}".`,
        before: buildContentAuditSnapshot('article', current),
        after: buildContentAuditSnapshot('article', {
          ...current,
          ...updated
        })
      })

      return NextResponse.json({
        success: true,
        status: updated.status,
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

      if (current.status !== 'published') {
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

      const auditOk = await writeAdminAuditLog({
        actor: admin,
        action: 'article.unpublished',
        targetType: 'article',
        targetId: id,
        targetName: current.title,
        description: `Retirou o artigo "${current.title}" do ar.`,
        before: buildContentAuditSnapshot('article', current),
        after: buildContentAuditSnapshot('article', {
          ...current,
          ...updated
        })
      })

      return NextResponse.json({
        success: true,
        status: updated.status,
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

    const article = document.data()!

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