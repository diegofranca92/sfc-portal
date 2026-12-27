
'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Eye,
  ImagePlus,
  LoaderCircle,
  Save,
  Send,
  X,
  UserRound
} from 'lucide-react'
import type { JSONContent } from '@tiptap/core'
import { generateHTML } from '@tiptap/html'
import StarterKit from '@tiptap/starter-kit'
import LinkExtension from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import sanitizeHtml from 'sanitize-html'

import ArticleEditor from '@/components/admin/blog/article-editor'
import type { Article, ArticleStatus } from '@/types/article'
import '@/app/(public)/blog/[slug]/article-content.css'

interface ArticleFormProps {
  articleId?: string
}

interface UploadedImage {
  url: string
  fileId: string
  alt?: string
  width?: number
  height?: number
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

function formatDate(value?: string | null) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(date)
}

function renderPreviewContent(content: JSONContent) {
  const generated = generateHTML(content, [
    StarterKit,
    Underline,
    LinkExtension.configure({
      openOnClick: false,
      HTMLAttributes: {
        rel: 'noopener noreferrer nofollow',
        target: '_blank'
      }
    }),
    TextAlign.configure({
      types: ['heading', 'paragraph']
    })
  ])

  return sanitizeHtml(generated, {
    allowedTags: [
      'p',
      'h1',
      'h2',
      'h3',
      'h4',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'ul',
      'ol',
      'li',
      'blockquote',
      'a',
      'br',
      'hr',
      'code',
      'pre',
      'img'
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'title'],
      p: ['style'],
      h1: ['style'],
      h2: ['style'],
      h3: ['style'],
      h4: ['style']
    },
    allowedStyles: {
      '*': {
        'text-align': [/^(left|right|center|justify)$/]
      }
    },
    allowedSchemes: ['http', 'https', 'mailto']
  })
}

export default function ArticleForm({ articleId }: ArticleFormProps) {
  const router = useRouter()
  const coverInputRef = useRef<HTMLInputElement>(null)

  const isEditing = Boolean(articleId)

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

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

  const [publishedAt, setPublishedAt] = useState<string | null>(null)

  const previewHtml = useMemo(() => {
    try {
      return renderPreviewContent(content)
    } catch {
      return '<p>Não foi possível gerar a pré-visualização do conteúdo.</p>'
    }
  }, [content])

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
      setReviewComment(article.reviewComment ?? '')
      setPublishedAt(article.publishedAt ?? null)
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

  useEffect(() => {
    if (!previewOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setPreviewOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [previewOpen])

  function buildPayload() {
    return {
      title: title.trim(),
      slug: slug.trim(),
      excerpt: excerpt.trim(),
      category: category.trim(),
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
              alt: coverAlt.trim() || title.trim()
            }
          : null,
      seo: {
        title: seoTitle.trim() || title.trim(),
        description: seoDescription.trim() || excerpt.trim()
      }
    }
  }

  async function uploadCover(file: File): Promise<UploadedImage> {
    if (!file.type.startsWith('image/')) {
      throw new Error('Selecione um arquivo de imagem válido.')
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new Error('A imagem deve ter no máximo 10 MB.')
    }

    const formData = new FormData()
    formData.append('file', file)

    setUploadingCover(true)

    try {
      const response = await fetch('/api/admin/banners/upload', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (!response.ok || !data.image?.url || !data.image?.fileId) {
        throw new Error(
          getErrorMessage(data, 'Não foi possível enviar a imagem.')
        )
      }

      return data.image as UploadedImage
    } finally {
      setUploadingCover(false)
    }
  }

  async function handleCoverChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]

    if (!file) return

    setError('')
    setSuccess('')

    try {
      const image = await uploadCover(file)

      setCoverUrl(image.url)
      setCoverFileId(image.fileId)
      setCoverAlt(file.name)

      setSuccess('Imagem de capa enviada com sucesso.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível enviar a imagem.'
      )
    } finally {
      event.target.value = ''
    }
  }

  async function cleanupUnusedUpload(fileId: string) {
    try {
      await fetch('/api/admin/banners/upload', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fileId })
      })
    } catch (err) {
      console.error('Não foi possível limpar o upload temporário:', err)
    }
  }

  async function saveArticle(intent: 'save' | 'submit') {
    if (!title.trim()) {
      setError('Informe o título do artigo.')
      return
    }

    if (!slug.trim()) {
      setError('Informe o endereço (slug) do artigo.')
      return
    }

    if (!excerpt.trim()) {
      setError('Informe um resumo para o artigo.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    const payload = buildPayload()
    const isNewArticle = !isEditing

    try {
      const response = await fetch(
        isEditing ? `/api/admin/articles/${articleId}` : '/api/admin/articles',
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...payload,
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

      if (isNewArticle && data.article?.id) {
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
        setSuccess('Artigo salvo e enviado para revisão.')
      } else {
        setSuccess('Artigo salvo com sucesso.')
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

      if (intent === 'publish') {
        setPublishedAt(new Date().toISOString())
      }

      if (intent === 'unpublish') {
        setPublishedAt(null)
      }

      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível executar a ação.'
      )
    } finally {
      setSaving(false)
    }
  }

  function removeCover() {
    setCoverUrl('')
    setCoverFileId('')
    setCoverAlt('')
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle className="animate-spin text-primary" size={30} />
      </div>
    )
  }

  return (
    <>
      <main className="mx-auto w-full max-w-7xl space-y-7 pb-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <Link
              href="/admin/blog"
              className="mb-4 inline-flex items-center gap-2 text-sm text-base-content/60 hover:text-primary"
            >
              <ArrowLeft size={16} />
              Voltar aos artigos
            </Link>

            <h1 className="text-3xl font-bold">
              {isEditing ? 'Editar artigo' : 'Novo artigo'}
            </h1>

            <p className="mt-2 text-sm text-base-content/60">
              Produza conteúdo para o portal de São Francisco do Conde.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isEditing && (
              <span className="badge badge-outline badge-lg">
                {status.replace('_', ' ')}
              </span>
            )}

            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setPreviewOpen(true)}
              disabled={saving || uploadingCover}
            >
              <Eye size={16} />
              Pré-visualizar
            </button>
          </div>
        </header>

        {error && (
          <div className="alert alert-error">
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <Check size={18} />
            <span>{success}</span>
          </div>
        )}

        {isEditing && authorName && (
          <p className="text-sm text-base-content/55">
            Artigo criado por <strong>{authorName}</strong>
          </p>
        )}

        <div className="grid min-w-0 gap-7 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-6">
            <section className="space-y-5 rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-7">
              <div>
                <label className="label" htmlFor="article-title">
                  <span className="label-text font-semibold">
                    Título do artigo
                  </span>
                </label>

                <input
                  id="article-title"
                  className="input input-bordered w-full"
                  value={title}
                  onChange={event => setTitle(event.target.value)}
                  placeholder="Ex.: A história e a memória de São Francisco do Conde"
                />
              </div>

              <div>
                <label className="label" htmlFor="article-slug">
                  <span className="label-text font-semibold">
                    Endereço (slug)
                  </span>
                </label>

                <input
                  id="article-slug"
                  className="input input-bordered w-full"
                  value={slug}
                  onChange={event => setSlug(event.target.value)}
                  placeholder="historia-sao-francisco-do-conde"
                />

                <p className="mt-1 text-xs text-base-content/50">
                  Será utilizado no endereço público do artigo.
                </p>
              </div>

              <div>
                <label className="label" htmlFor="article-excerpt">
                  <span className="label-text font-semibold">Resumo</span>
                </label>

                <textarea
                  id="article-excerpt"
                  className="textarea textarea-bordered min-h-28 w-full"
                  value={excerpt}
                  onChange={event => setExcerpt(event.target.value)}
                  placeholder="Escreva uma apresentação curta do artigo."
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="article-category">
                    <span className="label-text font-semibold">Categoria</span>
                  </label>

                  <input
                    id="article-category"
                    className="input input-bordered w-full"
                    value={category}
                    onChange={event => setCategory(event.target.value)}
                    placeholder="História, Cultura, Turismo..."
                  />
                </div>

                <div>
                  <label className="label" htmlFor="article-tags">
                    <span className="label-text font-semibold">Tags</span>
                  </label>

                  <input
                    id="article-tags"
                    className="input input-bordered w-full"
                    value={tagsInput}
                    onChange={event => setTagsInput(event.target.value)}
                    placeholder="Recôncavo, patrimônio, cultura"
                  />
                </div>
              </div>
            </section>

            <section className="min-w-0 space-y-4">
              <div>
                <h2 className="text-xl font-bold">Conteúdo do artigo</h2>
                <p className="mt-1 text-sm text-base-content/55">
                  Organize o texto com títulos, subtítulos, citações, listas e links.
                </p>
              </div>

              <ArticleEditor content={content} onChange={setContent} />
            </section>
          </div>

          <aside className="min-w-0 space-y-5">
            <section className="space-y-4 rounded-2xl border border-base-300 bg-base-100 p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold">Imagem de capa</h2>

                {coverUrl && (
                  <button
                    type="button"
                    onClick={removeCover}
                    className="btn btn-ghost btn-xs text-error"
                    disabled={uploadingCover}
                  >
                    Remover
                  </button>
                )}
              </div>

              {coverUrl ? (
                <div className="space-y-3">
                  <img
                    src={coverUrl}
                    alt={coverAlt || title || 'Imagem de capa'}
                    className="aspect-video w-full rounded-xl bg-base-200 object-cover"
                  />

                  <p className="break-all text-xs text-base-content/45">
                    Imagem carregada no ImageKit.
                  </p>
                </div>
              ) : (
                <div className="flex aspect-video flex-col items-center justify-center rounded-xl border border-dashed border-base-300 bg-base-200/50 p-4 text-center">
                  <ImagePlus size={28} className="text-base-content/40" />
                  <p className="mt-2 text-sm font-medium">
                    Nenhuma capa selecionada
                  </p>
                  <p className="mt-1 text-xs text-base-content/50">
                    Recomendado: imagem horizontal.
                  </p>
                </div>
              )}

              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleCoverChange}
              />

              <button
                type="button"
                className="btn btn-outline w-full"
                onClick={() => coverInputRef.current?.click()}
                disabled={uploadingCover || saving}
              >
                {uploadingCover ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <ImagePlus size={17} />
                )}
                {coverUrl ? 'Trocar imagem' : 'Enviar imagem'}
              </button>

              <div>
                <label className="label" htmlFor="cover-alt">
                  <span className="label-text">Texto alternativo</span>
                </label>

                <input
                  id="cover-alt"
                  className="input input-bordered w-full"
                  value={coverAlt}
                  onChange={event => setCoverAlt(event.target.value)}
                  placeholder="Descreva a imagem"
                />
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-base-300 bg-base-100 p-5">
              <h2 className="font-bold">SEO</h2>

              <div>
                <label className="label" htmlFor="seo-title">
                  <span className="label-text">Título para buscadores</span>
                </label>

                <input
                  id="seo-title"
                  className="input input-bordered w-full"
                  value={seoTitle}
                  onChange={event => setSeoTitle(event.target.value)}
                  placeholder="Título SEO"
                />
              </div>

              <div>
                <label className="label" htmlFor="seo-description">
                  <span className="label-text">Descrição SEO</span>
                </label>

                <textarea
                  id="seo-description"
                  className="textarea textarea-bordered min-h-24 w-full"
                  value={seoDescription}
                  onChange={event => setSeoDescription(event.target.value)}
                  placeholder="Descrição para o Google"
                />
              </div>
            </section>

            <section className="space-y-3 rounded-2xl border border-base-300 bg-base-100 p-5">
              <h2 className="font-bold">Ações editoriais</h2>

              <button
                type="button"
                className="btn btn-primary w-full"
                onClick={() => void saveArticle('save')}
                disabled={saving || uploadingCover}
              >
                {saving ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                Salvar rascunho
              </button>

              {isEditing && ['draft', 'changes_requested'].includes(status) && (
                <button
                  type="button"
                  className="btn btn-outline w-full"
                  onClick={() => void saveArticle('submit')}
                  disabled={saving || uploadingCover}
                >
                  <Send size={17} />
                  Enviar para revisão
                </button>
              )}

              {isEditing && status === 'in_review' && (
                <>
                  <textarea
                    className="textarea textarea-bordered w-full"
                    value={reviewComment}
                    onChange={event => setReviewComment(event.target.value)}
                    placeholder="Comentário da avaliação ou ajustes necessários"
                  />

                  <button
                    type="button"
                    className="btn btn-outline btn-success w-full"
                    onClick={() => void runAction('approve')}
                    disabled={saving}
                  >
                    <Check size={17} />
                    Aprovar artigo
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline btn-warning w-full"
                    onClick={() => void runAction('request_changes')}
                    disabled={saving || reviewComment.trim().length < 5}
                  >
                    Solicitar ajustes
                  </button>
                </>
              )}

              {isEditing && status === 'approved' && (
                <button
                  type="button"
                  className="btn btn-success w-full"
                  onClick={() => void runAction('publish')}
                  disabled={saving}
                >
                  Publicar artigo
                </button>
              )}

              {isEditing && status === 'published' && (
                <button
                  type="button"
                  className="btn btn-outline btn-warning w-full"
                  onClick={() => void runAction('unpublish')}
                  disabled={saving}
                >
                  Retirar do ar
                </button>
              )}
            </section>
          </aside>
        </div>
      </main>

      {previewOpen && (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-base-100"
          role="dialog"
          aria-modal="true"
          aria-label="Pré-visualização do artigo"
        >
          <header className="sticky top-0 z-10 flex shrink-0 items-center justify-between gap-4 border-b border-base-300 bg-base-100 px-4 py-3 sm:px-8">
            <div className="min-w-0">
              <p className="text-sm font-bold">Pré-visualização do artigo</p>
              <p className="text-xs text-base-content/50">
                Visualização das alterações atuais, inclusive as não salvas.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-square btn-ghost"
              onClick={() => setPreviewOpen(false)}
              aria-label="Fechar pré-visualização"
            >
              <X size={21} />
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto bg-base-100">
            <div className="mx-auto max-w-5xl px-5 pb-20 pt-10 sm:px-8">
              <div className="mx-auto max-w-3xl text-center">
                {category && (
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                    {category}
                  </span>
                )}

                <h1 className="mt-5 font-serif text-4xl font-bold leading-tight sm:text-5xl">
                  {title || 'Título do artigo'}
                </h1>

                <p className="mt-6 text-lg leading-8 text-base-content/65">
                  {excerpt || 'O resumo do artigo aparecerá aqui.'}
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-base-content/50">
                  <span className="inline-flex items-center gap-2">
                    <UserRound size={16} />
                    {authorName || 'Equipe SFC'}
                  </span>

                  <span className="inline-flex items-center gap-2">
                    <CalendarDays size={16} />
                    {publishedAt
                      ? formatDate(publishedAt)
                      : 'Data de publicação após aprovação'}
                  </span>
                </div>
              </div>

              {coverUrl && (
                <figure className="relative mt-12 overflow-hidden rounded-3xl bg-base-200">
                  <img
                    src={coverUrl}
                    alt={coverAlt || title || 'Imagem de capa'}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </figure>
              )}

              <div className="mx-auto mt-14 max-w-3xl">
                <div
                  className="article-content"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />

                {tagsInput.trim() && (
                  <div className="mt-12 flex flex-wrap gap-2 border-t border-base-300 pt-6">
                    {tagsInput
                      .split(',')
                      .map(tag => tag.trim())
                      .filter(Boolean)
                      .map(tag => (
                        <span
                          key={tag}
                          className="rounded-full bg-base-200 px-3 py-1.5 text-xs font-medium text-base-content/65"
                        >
                          #{tag}
                        </span>
                      ))}
                  </div>
                )}

                <div className="mt-12 rounded-2xl bg-[#173F38] p-7 text-white sm:p-9">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B879]">
                    São Francisco do Conde
                  </span>

                  <h2 className="mt-3 font-serif text-2xl font-bold">
                    Conheça outras histórias da nossa terra.
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-white/70">
                    Continue explorando a cultura, a memória e as riquezas do
                    Recôncavo Baiano.
                  </p>

                  <span className="mt-6 inline-flex items-center gap-2 font-semibold text-[#D8B879]">
                    Mais artigos
                  </span>
                </div>
              </div>
            </div>
          </div>

          <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-base-300 bg-base-100 px-4 py-3 sm:px-8">
            <p className="hidden text-xs text-base-content/50 sm:block">
              Esta prévia não publica nem salva o artigo.
            </p>

            <button
              type="button"
              className="btn btn-primary ml-auto"
              onClick={() => setPreviewOpen(false)}
            >
              Voltar ao editor
            </button>
          </footer>
        </div>
      )}
    </>
  )
}
