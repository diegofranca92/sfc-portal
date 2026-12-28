'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MessageSquare,
  Send,
  ShieldCheck,
  Trash2,
  UserRound,
  UserRoundCheck,
  XCircle
} from 'lucide-react'

interface ReviewComment {
  id: string
  authorUid: string
  authorName: string
  body: string
  createdAt: string
}

interface ArticleData {
  id: string
  title: string
  status: string
  publishedAt?: string | null
  revisionStatus?: string | null
  pendingRevision?: Record<string, unknown> | null
  revisionReview?: {
    reviewerUid?: string
    reviewerName?: string
    decision?: string
    comment?: string
    reviewedAt?: string
  } | null
  review?: {
    reviewerUid?: string
    reviewerName?: string
    decision?: string
    comment?: string
    reviewedAt?: string
  } | null
}

interface Capabilities {
  currentUid: string
  isOwner: boolean
  isAuthor: boolean
  canReview: boolean
  canComment: boolean
  canPublish: boolean
  canUnpublish: boolean
  canDelete: boolean
  canDeleteAnyComment: boolean
}

interface AssignedReviewer {
  uid: string
  name: string
  assignedAt?: string
}

interface ArticleWorkflowPanelProps {
  articleId: string
}

function getErrorMessage(data: unknown, fallback: string) {
  if (
    data &&
    typeof data === 'object' &&
    'error' in data &&
    typeof data.error === 'string'
  ) {
    return data.error
  }

  return fallback
}

function formatDate(value?: string | null) {
  if (!value) return 'Data não informada'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Data não informada'

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    draft: 'Rascunho',
    in_review: 'Em revisão',
    changes_requested: 'Ajustes solicitados',
    approved: 'Aprovado',
    published: 'Publicado',
    archived: 'Arquivado'
  }

  return labels[status] ?? status
}

export default function ArticleWorkflowPanel({
  articleId
}: ArticleWorkflowPanelProps) {
  const [loading, setLoading] = useState(true)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [article, setArticle] = useState<ArticleData | null>(null)
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null)
  const [reviewState, setReviewState] = useState('draft')
  const [comments, setComments] = useState<ReviewComment[]>([])
  const [assignedReviewer, setAssignedReviewer] =
    useState<AssignedReviewer | null>(null)

  const [comment, setComment] = useState('')
  const [decisionComment, setDecisionComment] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`/api/admin/articles/${articleId}`, {
        cache: 'no-store'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Não foi possível carregar o fluxo editorial.')
        )
      }

      setArticle(data.article)
      setCapabilities(data.capabilities)
      setReviewState(data.reviewState ?? data.article?.status ?? 'draft')
      setComments(
        Array.isArray(data.reviewComments) ? data.reviewComments : []
      )
      setAssignedReviewer(data.assignedReviewer ?? null)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar o fluxo editorial.'
      )
    } finally {
      setLoading(false)
    }
  }, [articleId])

  useEffect(() => {
    void loadData()
  }, [loadData])

  async function runAction(
    intent: string,
    extra: Record<string, unknown> = {}
  ) {
    setWorking(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(`/api/admin/articles/${articleId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          intent,
          ...extra
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Não foi possível executar esta ação.')
        )
      }

      if (intent === 'comment') {
        setComment('')
        setSuccess('Comentário registrado.')
      } else if (intent === 'delete_comment') {
        setSuccess('Comentário removido.')
      } else if (intent === 'claim_review') {
        setSuccess('Você assumiu a revisão deste artigo.')
      } else if (intent === 'approve') {
        setDecisionComment('')
        setSuccess(
          article?.status === 'published'
            ? 'Nova versão aprovada. A versão pública continua no ar até a publicação da atualização.'
            : 'Artigo aprovado. Ele já pode ser publicado.'
        )
      } else if (intent === 'request_changes') {
        setDecisionComment('')
        setSuccess('Ajustes solicitados ao autor.')
      } else if (intent === 'publish') {
        setSuccess(
          'Publicação concluída. A versão aprovada agora está disponível no site.'
        )
      } else if (intent === 'unpublish') {
        setSuccess('O artigo foi retirado do ar.')
      }

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível executar esta ação.'
      )
    } finally {
      setWorking(false)
    }
  }

  if (loading) {
    return (
      <section className="mt-8 flex min-h-40 items-center justify-center rounded-2xl border border-base-300 bg-base-100">
        <LoaderCircle size={26} className="animate-spin text-primary" />
      </section>
    )
  }

  if (!article || !capabilities) {
    return (
      <section className="mt-8 rounded-2xl border border-base-300 bg-base-100 p-6">
        <p className="text-sm text-base-content/60">
          Não foi possível carregar as informações de revisão.
        </p>
      </section>
    )
  }

  const isPublished = article.status === 'published'
  const hasPendingRevision = Boolean(article.pendingRevision)
  const isPendingRevisionInReview =
    isPublished && hasPendingRevision && reviewState === 'in_review'

  const canClaimReview =
    capabilities.canReview &&
    reviewState === 'in_review' &&
    assignedReviewer?.uid !== capabilities.currentUid

  const canApprove =
    capabilities.canReview && reviewState === 'in_review'

  const canPublishNewVersion =
    capabilities.canPublish &&
    isPublished &&
    hasPendingRevision &&
    reviewState === 'approved'

  const canPublishFirstTime =
    capabilities.canPublish &&
    !isPublished &&
    article.status === 'approved'

  const canUnpublish =
    capabilities.canUnpublish && isPublished

  return (
    <section className="mt-8 space-y-5 rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-7">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck size={20} className="text-primary" />
            <h2 className="text-xl font-bold">Fluxo editorial</h2>
          </div>

          <p className="mt-1 text-sm text-base-content/55">
            Revisão, comentários, aprovação e publicação do artigo.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => void loadData()}
          disabled={working}
        >
          Atualizar informações
        </button>
      </header>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-base-300 bg-base-200/40 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-base-content/45">
            Situação editorial
          </p>

          <p className="mt-2 text-lg font-bold">
            {statusLabel(reviewState)}
          </p>

          <p className="mt-1 text-xs text-base-content/50">
            {isPublished
              ? 'A publicação atual permanece disponível no site.'
              : 'Situação da versão em edição.'}
          </p>
        </div>

        <div className="rounded-xl border border-base-300 bg-base-200/40 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-base-content/45">
            Responsável pela revisão
          </p>

          {assignedReviewer ? (
            <>
              <p className="mt-2 text-lg font-bold">
                {assignedReviewer.name}
              </p>

              <p className="mt-1 text-xs text-base-content/50">
                Assumiu em {formatDate(assignedReviewer.assignedAt)}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-base-content/60">
              Nenhum revisor assumiu esta avaliação.
            </p>
          )}
        </div>
      </div>

      {isPublished && (
        <div className="rounded-xl border border-success/30 bg-success/5 p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-success" />
            <p className="font-semibold">Versão pública preservada</p>
          </div>

          <p className="mt-2 text-sm leading-6 text-base-content/65">
            Este artigo já está publicado. As alterações do autor ficam em
            uma versão separada e não substituem o conteúdo público enquanto
            a revisão não for aprovada e publicada.
          </p>

          {hasPendingRevision && (
            <p className="mt-2 text-sm font-semibold">
              Situação da nova versão: {statusLabel(reviewState)}.
            </p>
          )}
        </div>
      )}

      {article.review && (
        <div className="rounded-xl border border-base-300 p-4">
          <p className="font-semibold">Última avaliação</p>

          <p className="mt-2 text-sm text-base-content/65">
            {article.review.reviewerName || 'Revisor não identificado'} —{' '}
            {article.review.decision === 'approved'
              ? 'Aprovou o artigo'
              : 'Solicitou ajustes'}
          </p>

          <p className="mt-1 text-xs text-base-content/50">
            {formatDate(article.review.reviewedAt)}
          </p>

          {article.review.comment && (
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6">
              {article.review.comment}
            </p>
          )}
        </div>
      )}

      {article.revisionReview && (
        <div className="rounded-xl border border-base-300 p-4">
          <p className="font-semibold">Avaliação da nova versão</p>

          <p className="mt-2 text-sm text-base-content/65">
            {article.revisionReview.reviewerName || 'Revisor não identificado'}{' '}
            —{' '}
            {article.revisionReview.decision === 'approved'
              ? 'Aprovou a nova versão'
              : 'Solicitou ajustes'}
          </p>

          <p className="mt-1 text-xs text-base-content/50">
            {formatDate(article.revisionReview.reviewedAt)}
          </p>

          {article.revisionReview.comment && (
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6">
              {article.revisionReview.comment}
            </p>
          )}
        </div>
      )}

      {capabilities.canReview && reviewState === 'in_review' && (
        <div className="space-y-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center gap-2">
            <Clock3 size={18} className="text-primary" />
            <h3 className="font-bold">Revisão aguardando decisão</h3>
          </div>

          {assignedReviewer?.uid === capabilities.currentUid ? (
            <p className="text-sm text-base-content/65">
              Você assumiu a revisão deste artigo. Registre sua avaliação
              abaixo.
            </p>
          ) : assignedReviewer ? (
            <p className="text-sm text-base-content/65">
              A revisão foi assumida por {assignedReviewer.name}. Você também
              pode avaliar o artigo se tiver permissão.
            </p>
          ) : (
            <p className="text-sm text-base-content/65">
              Este artigo ainda não tem um revisor responsável. Você pode
              assumir a revisão ou avaliá-lo diretamente.
            </p>
          )}

          {canClaimReview && (
            <button
              type="button"
              className="btn btn-outline btn-primary"
              onClick={() => void runAction('claim_review')}
              disabled={working}
            >
              {working ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <UserRoundCheck size={17} />
              )}
              Assumir revisão
            </button>
          )}

          <div>
            <label className="label" htmlFor="decision-comment">
              <span className="label-text font-semibold">
                Observação da revisão
              </span>
            </label>

            <textarea
              id="decision-comment"
              className="textarea textarea-bordered min-h-28 w-full"
              value={decisionComment}
              onChange={event => setDecisionComment(event.target.value)}
              placeholder="Registre a avaliação ou explique os ajustes necessários."
              disabled={working}
            />
          </div>

          {canApprove && (
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                className="btn btn-success flex-1"
                onClick={() =>
                  void runAction('approve', {
                    comment: decisionComment.trim()
                  })
                }
                disabled={working}
              >
                {working ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Check size={17} />
                )}
                Aprovar artigo
              </button>

              <button
                type="button"
                className="btn btn-warning btn-outline flex-1"
                onClick={() =>
                  void runAction('request_changes', {
                    comment: decisionComment.trim()
                  })
                }
                disabled={working || decisionComment.trim().length < 5}
              >
                <XCircle size={17} />
                Solicitar ajustes
              </button>
            </div>
          )}
        </div>
      )}

      {(canPublishFirstTime || canPublishNewVersion) && (
        <div className="rounded-xl border border-success/30 bg-success/5 p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={19} className="text-success" />
            <h3 className="font-bold">
              {canPublishNewVersion
                ? 'Nova versão aprovada'
                : 'Artigo aprovado para publicação'}
            </h3>
          </div>

          <p className="mt-2 text-sm text-base-content/65">
            {canPublishNewVersion
              ? 'A versão pública atual será substituída pela nova versão aprovada.'
              : 'O artigo está aprovado e pode ser publicado no portal.'}
          </p>

          <button
            type="button"
            className="btn btn-success mt-4 w-full sm:w-auto"
            onClick={() => void runAction('publish')}
            disabled={working}
          >
            {working ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <CheckCircle2 size={17} />
            )}
            {canPublishNewVersion
              ? 'Publicar nova versão'
              : 'Publicar artigo'}
          </button>
        </div>
      )}

      {canUnpublish && (
        <div className="rounded-xl border border-warning/30 bg-warning/5 p-4">
          <p className="font-semibold">Artigo atualmente publicado</p>

          <p className="mt-1 text-sm text-base-content/65">
            Retirar do ar não exclui o artigo. Ele poderá ser revisado e
            publicado novamente depois.
          </p>

          <button
            type="button"
            className="btn btn-outline btn-warning mt-3"
            onClick={() => {
              if (
                window.confirm(
                  'Deseja realmente retirar este artigo do ar?'
                )
              ) {
                void runAction('unpublish')
              }
            }}
            disabled={working}
          >
            Retirar do ar
          </button>
        </div>
      )}

      <div className="space-y-4 border-t border-base-300 pt-5">
        <div className="flex items-center gap-2">
          <MessageSquare size={19} className="text-primary" />
          <h3 className="text-lg font-bold">Comentários e observações</h3>
          <span className="badge badge-outline">{comments.length}</span>
        </div>

        {capabilities.canComment && (
          <div className="space-y-3">
            <textarea
              className="textarea textarea-bordered min-h-24 w-full"
              value={comment}
              onChange={event => setComment(event.target.value)}
              placeholder="Escreva uma observação para o autor ou para a equipe de revisão."
              disabled={working}
            />

            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                void runAction('comment', {
                  comment: comment.trim()
                })
              }
              disabled={working || comment.trim().length < 2}
            >
              {working ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Send size={17} />
              )}
              Registrar comentário
            </button>
          </div>
        )}

        {comments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-base-300 p-6 text-center">
            <MessageSquare
              size={25}
              className="mx-auto text-base-content/30"
            />
            <p className="mt-2 text-sm text-base-content/55">
              Nenhum comentário registrado neste artigo.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {comments.map(item => {
              const canDelete =
                capabilities.canDeleteAnyComment ||
                item.authorUid === capabilities.currentUid

              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-base-300 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-base-200">
                        <UserRound
                          size={17}
                          className="text-base-content/60"
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {item.authorName}
                        </p>

                        <p className="text-xs text-base-content/45">
                          {formatDate(item.createdAt)}
                        </p>
                      </div>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs text-error"
                        onClick={() => {
                          if (
                            window.confirm(
                              'Deseja realmente remover este comentário?'
                            )
                          ) {
                            void runAction('delete_comment', {
                              commentId: item.id
                            })
                          }
                        }}
                        disabled={working}
                        title="Remover comentário"
                      >
                        <Trash2 size={15} />
                        Remover
                      </button>
                    )}
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-base-content/75">
                    {item.body}
                  </p>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {capabilities.isOwner && (
        <p className="border-t border-base-300 pt-4 text-xs text-base-content/45">
          Acesso de proprietário: você pode revisar, aprovar, publicar,
          retirar do ar e remover comentários.
        </p>
      )}
    </section>
  )
}