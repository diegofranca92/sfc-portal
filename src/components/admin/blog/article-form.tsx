'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Check, Eye, LoaderCircle, Save, Send } from 'lucide-react'
import type { JSONContent } from '@tiptap/core'

import ArticleEditor from '@/components/admin/blog/article-editor'
import type { Article, ArticleStatus } from '@/types/article'

interface ArticleFormProps {
  articleId?: string
}

const EMPTY_CONTENT: JSONContent = {
  type: 'doc',
  content: [{ type: 'paragraph' }]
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

export default function ArticleForm({ articleId }: ArticleFormProps) {
  const router = useRouter()
  const isEditing = Boolean(articleId)

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [status, setStatus] = useState<ArticleStatus>('draft')

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [category, setCategory] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [coverFileId, setCoverFileId] = useState('')
  const [coverAlt, setCoverAlt] = useState('')
  const [seoTitle, setSeoTitle] = useState('')
  const [seoDescription, setSeoDescription] = useState('')
  const [content, setContent] = useState<JSONContent>(EMPTY_CONTENT)
  const [authorName, setAuthorName] = useState('')
  const [reviewComment, setReviewComment] = useState('')

  const loadArticle = useCallback(async () => {
    if (!articleId) return

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`/api/admin/articles/${articleId}`, {
        cache: 'no-store'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Não foi possível carregar o artigo.')
        )
      }

      const article = data.article as Article

      setTitle(article.title ?? '')
      setSlug(article.slug ?? '')
      setExcerpt(article.excerpt ?? '')
      setCategory(article.category ?? '')
      setTagsInput((article.tags ?? []).join(', '))
      setCoverUrl(article.coverImage?.url ?? '')
      setCoverFileId(article.coverImage?.fileId ?? '')
      setCoverAlt(article.coverImage?.alt ?? '')
      setSeoTitle(article.seo?.title ?? '')
      setSeoDescription(article.seo?.description ?? '')
      setContent(article.content ?? EMPTY_CONTENT)
      setStatus(article.status)
      setAuthorName(article.author?.name ?? '')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao carregar o artigo.'
      )
    } finally {
      setLoading(false)
    }
  }, [articleId])

  useEffect(() => {
    void loadArticle()
  }, [loadArticle])

  function buildPayload() {
    return {
      title,
      slug,
      excerpt,
      category,
      tags: tagsInput
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean),
      content,
      coverImage:
        coverUrl.trim() && coverFileId.trim()
          ? {
              url: coverUrl.trim(),
              fileId: coverFileId.trim(),
              alt: coverAlt.trim() || title
            }
          : null,
      seo: {
        title: seoTitle.trim() || title,
        description: seoDescription.trim() || excerpt
      }
    }
  }

  async function saveArticle(intent: 'save' | 'submit') {
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        isEditing ? `/api/admin/articles/${articleId}` : '/api/admin/articles',
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...buildPayload(),
            ...(isEditing ? { intent: 'save' } : {})
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Não foi possível salvar o artigo.')
        )
      }

      if (!isEditing && data.article?.id) {
        router.replace(`/admin/blog/${data.article.id}`)
        router.refresh()
        return
      }

      if (intent === 'submit') {
        const submitResponse = await fetch(`/api/admin/articles/${articleId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ intent: 'submit' })
        })

        const submitData = await submitResponse.json()

        if (!submitResponse.ok) {
          throw new Error(
            getErrorMessage(
              submitData,
              'O artigo foi salvo, mas não foi enviado para revisão.'
            )
          )
        }

        setStatus('in_review')
        setSuccess('Artigo enviado para revisão.')
      } else {
        setSuccess('Rascunho salvo com sucesso.')
      }

      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível salvar o artigo.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function runAction(intent: string) {
    if (!articleId) return

    setSaving(true)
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
          comment: reviewComment
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, 'Não foi possível executar a ação.')
        )
      }

      setStatus(data.status)
      setReviewComment('')
      setSuccess('Ação realizada com sucesso.')
      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível executar a ação.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className='flex min-h-[400px] items-center justify-center'>
        <LoaderCircle className='animate-spin text-primary' size={30} />
      </div>
    )
  }

  return (
    <main className='mx-auto w-full max-w-7xl space-y-7 pb-10'>
      <header className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='min-w-0'>
          <Link
            href='/admin/blog'
            className='mb-4 inline-flex items-center gap-2 text-sm text-base-content/60 hover:text-primary'>
            <ArrowLeft size={16} />
            Voltar aos artigos
          </Link>

          <h1 className='text-3xl font-bold'>
            {isEditing ? 'Editar artigo' : 'Novo artigo'}
          </h1>

          <p className='mt-2 text-sm text-base-content/60'>
            Produza conteúdo para o portal de São Francisco do Conde.
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          {isEditing && (
            <span className='badge badge-outline badge-lg'>
              {status.replace('_', ' ')}
            </span>
          )}

          <button
            type='button'
            className='btn btn-outline btn-sm'
            onClick={() => router.push('/blog')}
            disabled={saving}>
            <Eye size={16} />
            Ver blog
          </button>
        </div>
      </header>

      {error && (
        <div className='alert alert-error'>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className='alert alert-success'>
          <Check size={18} />
          <span>{success}</span>
        </div>
      )}

      {isEditing && authorName && (
        <p className='text-sm text-base-content/55'>
          Artigo criado por <strong>{authorName}</strong>
        </p>
      )}

      <div className='grid min-w-0 gap-7 xl:grid-cols-[minmax(0,1fr)_320px]'>
        <div className='min-w-0 space-y-6'>
          <section className='space-y-5 rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-7'>
            <div>
              <label className='label' htmlFor='article-title'>
                <span className='label-text font-semibold'>
                  Título do artigo
                </span>
              </label>
              <input
                id='article-title'
                className='input input-bordered w-full'
                value={title}
                onChange={event => setTitle(event.target.value)}
                placeholder='Ex.: A história e a memória de São Francisco do Conde'
              />
            </div>

            <div>
              <label className='label' htmlFor='article-slug'>
                <span className='label-text font-semibold'>
                  Endereço (slug)
                </span>
              </label>
              <input
                id='article-slug'
                className='input input-bordered w-full'
                value={slug}
                onChange={event => setSlug(event.target.value)}
                placeholder='historia-sao-francisco-do-conde'
              />
              <p className='mt-1 text-xs text-base-content/50'>
                Será utilizado no endereço público do artigo.
              </p>
            </div>

            <div>
              <label className='label' htmlFor='article-excerpt'>
                <span className='label-text font-semibold'>Resumo</span>
              </label>
              <textarea
                id='article-excerpt'
                className='textarea textarea-bordered min-h-28 w-full'
                value={excerpt}
                onChange={event => setExcerpt(event.target.value)}
                placeholder='Escreva uma apresentação curta do artigo.'
              />
            </div>

            <div className='grid gap-5 sm:grid-cols-2'>
              <div>
                <label className='label' htmlFor='article-category'>
                  <span className='label-text font-semibold'>Categoria</span>
                </label>
                <input
                  id='article-category'
                  className='input input-bordered w-full'
                  value={category}
                  onChange={event => setCategory(event.target.value)}
                  placeholder='História, Cultura, Turismo...'
                />
              </div>

              <div>
                <label className='label' htmlFor='article-tags'>
                  <span className='label-text font-semibold'>Tags</span>
                </label>
                <input
                  id='article-tags'
                  className='input input-bordered w-full'
                  value={tagsInput}
                  onChange={event => setTagsInput(event.target.value)}
                  placeholder='Recôncavo, patrimônio, cultura'
                />
              </div>
            </div>
          </section>

          <section className='min-w-0 space-y-4'>
            <div>
              <h2 className='text-xl font-bold'>Conteúdo do artigo</h2>
              <p className='mt-1 text-sm text-base-content/55'>
                Organize o texto com títulos, subtítulos, citações, listas e
                links.
              </p>
            </div>

            <ArticleEditor content={content} onChange={setContent} />
          </section>
        </div>

        <aside className='min-w-0 space-y-5'>
          <section className='space-y-4 rounded-2xl border border-base-300 bg-base-100 p-5'>
            <h2 className='font-bold'>Imagem de capa</h2>

            <div>
              <label className='label' htmlFor='cover-url'>
                <span className='label-text'>URL da imagem</span>
              </label>
              <input
                id='cover-url'
                className='input input-bordered w-full'
                value={coverUrl}
                onChange={event => setCoverUrl(event.target.value)}
                placeholder='https://...'
              />
            </div>

            <div>
              <label className='label' htmlFor='cover-file-id'>
                <span className='label-text'>ID do arquivo ImageKit</span>
              </label>
              <input
                id='cover-file-id'
                className='input input-bordered w-full'
                value={coverFileId}
                onChange={event => setCoverFileId(event.target.value)}
                placeholder='fileId'
              />
            </div>

            <div>
              <label className='label' htmlFor='cover-alt'>
                <span className='label-text'>Texto alternativo</span>
              </label>
              <input
                id='cover-alt'
                className='input input-bordered w-full'
                value={coverAlt}
                onChange={event => setCoverAlt(event.target.value)}
                placeholder='Descreva a imagem'
              />
            </div>
          </section>

          <section className='space-y-4 rounded-2xl border border-base-300 bg-base-100 p-5'>
            <h2 className='font-bold'>SEO</h2>

            <div>
              <label className='label' htmlFor='seo-title'>
                <span className='label-text'>Título para buscadores</span>
              </label>
              <input
                id='seo-title'
                className='input input-bordered w-full'
                value={seoTitle}
                onChange={event => setSeoTitle(event.target.value)}
                placeholder='Título SEO'
              />
            </div>

            <div>
              <label className='label' htmlFor='seo-description'>
                <span className='label-text'>Descrição SEO</span>
              </label>
              <textarea
                id='seo-description'
                className='textarea textarea-bordered min-h-24 w-full'
                value={seoDescription}
                onChange={event => setSeoDescription(event.target.value)}
                placeholder='Descrição para o Google'
              />
            </div>
          </section>

          <section className='space-y-3 rounded-2xl border border-base-300 bg-base-100 p-5'>
            <h2 className='font-bold'>Ações editoriais</h2>

            <button
              type='button'
              className='btn btn-primary w-full'
              onClick={() => void saveArticle('save')}
              disabled={saving}>
              {saving ? (
                <LoaderCircle size={17} className='animate-spin' />
              ) : (
                <Save size={17} />
              )}
              Salvar rascunho
            </button>

            {isEditing && ['draft', 'changes_requested'].includes(status) && (
              <button
                type='button'
                className='btn btn-outline w-full'
                onClick={() => void saveArticle('submit')}
                disabled={saving}>
                <Send size={17} />
                Enviar para revisão
              </button>
            )}

            {isEditing && status === 'in_review' && (
              <>
                <textarea
                  className='textarea textarea-bordered w-full'
                  value={reviewComment}
                  onChange={event => setReviewComment(event.target.value)}
                  placeholder='Comentário da avaliação ou ajustes necessários'
                />

                <button
                  type='button'
                  className='btn btn-outline btn-success w-full'
                  onClick={() => void runAction('approve')}
                  disabled={saving}>
                  <Check size={17} />
                  Aprovar artigo
                </button>

                <button
                  type='button'
                  className='btn btn-outline btn-warning w-full'
                  onClick={() => void runAction('request_changes')}
                  disabled={saving || reviewComment.trim().length < 5}>
                  Solicitar ajustes
                </button>
              </>
            )}

            {isEditing && status === 'approved' && (
              <button
                type='button'
                className='btn btn-success w-full'
                onClick={() => void runAction('publish')}
                disabled={saving}>
                Publicar artigo
              </button>
            )}

            {isEditing && status === 'published' && (
              <button
                type='button'
                className='btn btn-outline btn-warning w-full'
                onClick={() => void runAction('unpublish')}
                disabled={saving}>
                Retirar do ar
              </button>
            )}
          </section>
        </aside>
      </div>
    </main>
  )
}
