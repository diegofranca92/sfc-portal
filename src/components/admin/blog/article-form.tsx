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
  UserRound,
  X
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

interface ArticleCapabilities {
  isOwner: boolean
  isAuthor: boolean
  canEdit: boolean
  canSubmit: boolean
}

interface ArticleEditorData extends Partial<Article> {
  revisionStatus?: string | null
  pendingRevision?: Record<string, unknown> | null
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
  const [reviewState, setReviewState] = useState('draft')

  const [capabilities, setCapabilities] = useState<ArticleCapabilities>({
    isOwner: false,
    isAuthor: true,
    canEdit: true,
    canSubmit: true
  })

  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [publishedAt, setPublishedAt] = useState<string | null>(null)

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

  const canEditNow =
    capabilities.canEdit &&
    reviewState !== 'in_review' &&
    reviewState !== 'approved'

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

      const article = (data.editorArticle ?? data.article) as ArticleEditorData
      const rootArticle = data.article as ArticleEditorData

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
      setStatus((rootArticle.status ?? 'draft') as ArticleStatus)
      setReviewState(String(data.reviewState ?? rootArticle.status ?? 'draft'))

      setAuthorName(rootArticle.author?.name ?? '')
      setPublishedAt(rootArticle.publishedAt ?? null)

      setUpdatedAt(
        typeof rootArticle.updatedAt === 'string'
          ? rootArticle.updatedAt
          : null
      )

      setCapabilities({
        isOwner: Boolean(data.capabilities?.isOwner),
        isAuthor: Boolean(data.capabilities?.isAuthor),
        canEdit: Boolean(data.capabilities?.canEdit),
        canSubmit: Boolean(data.capabilities?.canSubmit)
      })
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

  async function uploadImage(
    file: File,
    endpoint: string
  ): Promise<UploadedImage> {
    if (!file.type.startsWith('image/')) {
      throw new Error('Selecione um arquivo de imagem válido.')
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new Error('A imagem deve ter no máximo 10 MB.')
    }

    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(
        getErrorMessage(data, 'Não foi possível enviar a imagem.')
      )
    }

    const image = data.image ?? data

    if (!image.url || !image.fileId) {
      throw new Error(
        'O servidor não retornou a URL e o identificador da imagem.'
      )
    }

    return {
      url: image.url,
      fileId: image.fileId,
      alt: image.alt,
      width: image.width,
      height: image.height
    }
  }

  /**
   * Upload de imagem inserida no corpo do artigo.
   * O ArticleEditor recebe esta função pela propriedade onUploadImage.
   */
  const handleBodyImageUpload = useCallback(
    async (file: File): Promise<UploadedImage> => {
      return uploadImage(file, '/api/admin/articles/images')
    },
    []
  )

  async function handleCoverChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]

    if (!file) return

    setError('')
    setSuccess('')
    setUploadingCover(true)

    try {
      const image = await uploadImage(file, '/api/admin/banners/upload')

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
      setUploadingCover(false)
      event.target.value = ''
    }
  }

  async function saveArticle(intent: 'save' | 'submit') {
    if (!canEditNow) {
      setError('Somente o autor pode editar o conteúdo deste artigo.')
      return
    }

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

    try {
      const payload = buildPayload()
      const isNewArticle = !isEditing

      const response = await fetch(
        isEditing ? `/api/admin/articles/${articleId}` : '/api/admin/articles',
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...payload,
            ...(isEditing
              ? {
                  intent: 'save',
                  ...(updatedAt ? { expectedUpdatedAt: updatedAt } : {})
                }
              : {})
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

      if (typeof data.updatedAt === 'string') {
        setUpdatedAt(data.updatedAt)
      }

      if (intent === 'submit') {
        const submitResponse = await fetch(`/api/admin/articles/${articleId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            intent: 'submit'
          })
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

        setReviewState('in_review')
        setSuccess('Artigo salvo e enviado para revisão.')
      } else {
        setSuccess('Alterações salvas com sucesso.')
      }

      await loadArticle()
      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível salvar o artigo.'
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

  const statusLabel: Record<string, string> = {
    draft: 'Rascunho',
    in_review: 'Em revisão',
    changes_requested: 'Ajustes solicitados',
    approved: 'Aprovado',
    published: 'Publicado',
    archived: 'Arquivado'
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
              {isEditing ? 'Artigo' : 'Novo artigo'}
            </h1>

            <p className="mt-2 text-sm text-base-content/60">
              Produção editorial do portal de São Francisco do Conde.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isEditing && (
              <span className="badge badge-outline badge-lg">
                {statusLabel[reviewState] ?? reviewState}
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

        {isEditing && (
          <div className="rounded-xl border border-base-300 bg-base-200/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">
                  Artigo de {authorName || 'autor não identificado'}
                </p>

                <p className="mt-1 text-xs text-base-content/60">
                  {status === 'published'
                    ? `Versão pública desde ${formatDate(publishedAt) || 'data não informada'}.`
                    : 'Acompanhe abaixo a situação editorial deste conteúdo.'}
                </p>
              </div>

              {canEditNow ? (
                <span className="badge badge-success badge-outline">
                  Edição liberada para o autor
                </span>
              ) : (
                <span className="badge badge-neutral badge-outline">
                  Modo de leitura
                </span>
              )}
            </div>

            {!capabilities.canEdit && (
              <p className="mt-3 text-sm leading-6 text-base-content/65">
                O conteúdo é editado pelo autor responsável. Você pode
                acompanhar a revisão, registrar comentários, aprovar e
                publicar conforme suas permissões.
              </p>
            )}

            {capabilities.canEdit && !canEditNow && (
              <p className="mt-3 text-sm leading-6 text-base-content/65">
                O artigo está aguardando revisão ou já foi aprovado. A edição
                ficará disponível novamente se forem solicitados ajustes.
              </p>
            )}
          </div>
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
                  disabled={!canEditNow || saving}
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
                  disabled={!canEditNow || saving}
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
                  disabled={!canEditNow || saving}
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
                    disabled={!canEditNow || saving}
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
                    disabled={!canEditNow || saving}
                    placeholder="Recôncavo, patrimônio, cultura"
                  />
                </div>
              </div>
            </section>

            <section className="min-w-0 space-y-4">
              <div>
                <h2 className="text-xl font-bold">Conteúdo do artigo</h2>
                <p className="mt-1 text-sm text-base-content/55">
                  Organize o texto com títulos, subtítulos, citações, listas e
                  links.
                </p>
              </div>

              <ArticleEditor
                content={content}
                onChange={setContent}
                onUploadImage={handleBodyImageUpload}
                editable={canEditNow && !saving}
              />
            </section>
          </div>

          <aside className="min-w-0 space-y-5">
            <section className="space-y-4 rounded-2xl border border-base-300 bg-base-100 p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold">Imagem de capa</h2>

                {coverUrl && canEditNow && (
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
                </div>
              )}

              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleCoverChange}
                disabled={!canEditNow}
              />

              {canEditNow && (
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
              )}

              <div>
                <label className="label" htmlFor="cover-alt">
                  <span className="label-text">Texto alternativo</span>
                </label>

                <input
                  id="cover-alt"
                  className="input input-bordered w-full"
                  value={coverAlt}
                  onChange={event => setCoverAlt(event.target.value)}
                  disabled={!canEditNow || saving}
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
                  disabled={!canEditNow || saving}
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
                  disabled={!canEditNow || saving}
                  placeholder="Descrição para o Google"
                />
              </div>
            </section>

            {canEditNow && (
              <section className="space-y-3 rounded-2xl border border-base-300 bg-base-100 p-5">
                <h2 className="font-bold">Ações do autor</h2>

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
                  Salvar alterações
                </button>

                {capabilities.canSubmit && (
                  <button
                    type="button"
                    className="btn btn-outline w-full"
                    onClick={() => void saveArticle('submit')}
                    disabled={saving || uploadingCover}
                  >
                    <Send size={17} />
                    Salvar e enviar para revisão
                  </button>
                )}
              </section>
            )}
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
              <p className="text-sm font-bold">
                Pré-visualização do artigo
              </p>
              <p className="text-xs text-base-content/50">
                Visualização do conteúdo carregado no formulário.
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
              Voltar ao artigo
            </button>
          </footer>
        </div>
      )}
    </>
  )
}