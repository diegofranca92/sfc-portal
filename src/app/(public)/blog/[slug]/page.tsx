
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, CalendarDays, UserRound } from 'lucide-react'
import { generateHTML } from '@tiptap/html'
import StarterKit from '@tiptap/starter-kit'
import LinkExtension from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import sanitizeHtml from 'sanitize-html'

import { getPublishedArticleBySlug } from '@/lib/blog/public-articles'

import './article-content.css'

// Permite que esta rota aguarde os dados do artigo.
export const instant = false

interface PageProps {
  params: Promise<{ slug: string }>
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

function renderArticleContent(content: Parameters<typeof generateHTML>[0]) {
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
      'pre'
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      p: ['style'],
      h1: ['style'],
      h2: ['style'],
      h3: ['style']
    },
    allowedStyles: {
      '*': {
        'text-align': [/^(left|right|center|justify)$/]
      }
    },
    allowedSchemes: ['http', 'https', 'mailto']
  })
}

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const { slug } = await params
  const article = await getPublishedArticleBySlug(slug)

  if (!article) {
    return {
      title: 'Artigo não encontrado | SFC'
    }
  }

  return {
    title: article.seo?.title || article.title,
    description: article.seo?.description || article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      publishedTime: article.publishedAt ?? undefined,
      images: article.coverImage?.url
        ? [article.coverImage.url]
        : undefined
    }
  }
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params
  const article = await getPublishedArticleBySlug(slug)

  if (!article) {
    notFound()
  }

  const html = renderArticleContent(article.content)

  return (
    <main className="min-h-screen bg-base-100">
      <div className="mx-auto max-w-5xl px-5 pb-20 pt-10 sm:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:gap-3"
        >
          <ArrowLeft size={17} />
          Voltar ao blog
        </Link>

        <article className="mt-10">
          <header className="mx-auto max-w-3xl text-center">
            {article.category && (
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                {article.category}
              </span>
            )}

            <h1 className="mt-5 font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              {article.title}
            </h1>

            <p className="mt-6 text-lg leading-8 text-base-content/65">
              {article.excerpt}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-base-content/50">
              <span className="inline-flex items-center gap-2">
                <UserRound size={16} />
                {article.author.name}
              </span>

              {article.publishedAt && (
                <span className="inline-flex items-center gap-2">
                  <CalendarDays size={16} />
                  {formatDate(article.publishedAt)}
                </span>
              )}
            </div>
          </header>

          {article.coverImage?.url && (
            <figure className="relative mt-12 aspect-[16/9] overflow-hidden rounded-3xl bg-base-200">
              <Image
                src={article.coverImage.url}
                alt={article.coverImage.alt || article.title}
                fill
                priority
                unoptimized
                sizes="100vw"
                className="object-cover"
              />
            </figure>
          )}

          <div className="mx-auto mt-14 max-w-3xl">
            <div
              className="article-content"
              dangerouslySetInnerHTML={{ __html: html }}
            />

            {article.tags?.length > 0 && (
              <div className="mt-12 flex flex-wrap gap-2 border-t border-base-300 pt-6">
                {article.tags.map(tag => (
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

              <Link
                href="/blog"
                className="mt-6 inline-flex items-center gap-2 font-semibold text-[#D8B879] transition hover:gap-4"
              >
                Mais artigos
                <ArrowLeft size={16} className="rotate-180" />
              </Link>
            </div>
          </div>
        </article>
      </div>
    </main>
  )
}
