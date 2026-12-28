import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Node } from '@tiptap/core'
import { generateHTML } from '@tiptap/html'
import StarterKit from '@tiptap/starter-kit'
import LinkExtension from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import sanitizeHtml from 'sanitize-html'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  UserRound
} from 'lucide-react'

import { getPublishedArticleBySlug } from '@/lib/blog/public-articles'
import type { Article } from '@/types/article'

import './article-content.css'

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

function estimateReadingTime(article: Article) {
  const text = JSON.stringify(article.content ?? {})
    .replace(/<[^>]*>/g, ' ')
    .replace(/[{}[\]":,]/g, ' ')

  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

const ArticleImageNode = Node.create({
  name: 'articleImage',
  group: 'block',
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: '' },
      title: { default: null },
      fileId: { default: null },
      width: { default: null },
      height: { default: null }
    }
  },

  parseHTML() {
    return [
      {
        tag: 'img[src]',
        getAttrs: element => {
          const image = element as HTMLImageElement

          return {
            src: image.getAttribute('src'),
            alt: image.getAttribute('alt') ?? '',
            title: image.getAttribute('title'),
            fileId: image.getAttribute('data-file-id'),
            width: image.getAttribute('width'),
            height: image.getAttribute('height')
          }
        }
      }
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'img',
      {
        src: HTMLAttributes.src,
        alt: HTMLAttributes.alt ?? '',
        title: HTMLAttributes.title ?? undefined,
        'data-file-id': HTMLAttributes.fileId ?? undefined,
        width: HTMLAttributes.width ?? undefined,
        height: HTMLAttributes.height ?? undefined,
        loading: 'lazy'
      }
    ]
  }
})

function renderArticleContent(content: Article['content']) {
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
    }),
    ArticleImageNode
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
      img: [
        'src',
        'alt',
        'title',
        'width',
        'height',
        'loading',
        'data-file-id'
      ],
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
    alternates: {
      canonical: `/blog/${article.slug}`
    },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      publishedTime: article.publishedAt ?? undefined,
      authors: article.author?.name ? [article.author.name] : undefined,
      images: article.coverImage?.url
        ? [
            {
              url: article.coverImage.url,
              alt: article.coverImage.alt || article.title
            }
          ]
        : undefined
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      images: article.coverImage?.url ? [article.coverImage.url] : undefined
    }
  }
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params
  const article = await getPublishedArticleBySlug(slug)

  if (!article) notFound()

  const html = renderArticleContent(article.content)
  const readingTime = estimateReadingTime(article)

  return (
    <main className="min-h-screen bg-[#f9f6f0]">
      <div className="border-b border-[#e5dccb] bg-[#f3ede1]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-[#173f38] transition hover:gap-3"
          >
            <ArrowLeft size={16} />
            Voltar às histórias
          </Link>

          <span className="hidden text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a7535] sm:block">
            SFC · A Joia do Recôncavo
          </span>
        </div>
      </div>

      <article>
        <header className="mx-auto max-w-5xl px-5 pb-12 pt-14 text-center sm:px-8 sm:pt-20">
          {article.category && (
            <div className="flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#a17c37]">
              <span className="h-px w-7 bg-[#c49a50]" />
              {article.category}
              <span className="h-px w-7 bg-[#c49a50]" />
            </div>
          )}

          <h1 className="mx-auto mt-7 max-w-4xl font-serif text-4xl font-medium leading-[1.1] text-[#173f38] sm:text-5xl lg:text-6xl">
            {article.title}
          </h1>

          <p className="mx-auto mt-7 max-w-3xl text-base leading-8 text-[#686960] sm:text-lg sm:leading-9">
            {article.excerpt}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-[#77766d]">
            {article.author?.name && (
              <span className="inline-flex items-center gap-2">
                <UserRound size={15} className="text-[#a17c37]" />
                {article.author.name}
              </span>
            )}

            {article.publishedAt && (
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={15} className="text-[#a17c37]" />
                {formatDate(article.publishedAt)}
              </span>
            )}

            <span className="inline-flex items-center gap-2">
              <Clock3 size={15} className="text-[#a17c37]" />
              {readingTime} min de leitura
            </span>
          </div>
        </header>

        {article.coverImage?.url && (
          <figure className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="relative aspect-[16/9] max-h-[680px] overflow-hidden rounded-[1.5rem] bg-[#e9e2d4] sm:rounded-[2rem]">
              <Image
                src={article.coverImage.url}
                alt={article.coverImage.alt || article.title}
                fill
                priority
                unoptimized
                sizes="100vw"
                className="object-cover"
              />
            </div>
            {article.coverImage.alt && (
              <figcaption className="mt-3 text-center text-[11px] text-[#89877d]">
                {article.coverImage.alt}
              </figcaption>
            )}
          </figure>
        )}

        <div className="mx-auto max-w-4xl px-5 pb-20 pt-12 sm:px-8 sm:pt-16">
          <div
            className="article-content"
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {article.tags?.length > 0 && (
            <div className="mt-14 border-t border-[#e5dccb] pt-7">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a7535]">
                Temas relacionados
              </p>
              <div className="flex flex-wrap gap-2">
                {article.tags.map(tag => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#ded4c1] bg-[#f3ede1] px-4 py-2 text-xs font-medium text-[#536057]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <section className="relative mt-16 overflow-hidden rounded-[1.75rem] bg-[#173f38] px-7 py-9 text-white sm:px-10 sm:py-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-[#d8b879]/20"
            />
            <div className="relative">
              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#d8b879]">
                São Francisco do Conde · Bahia
              </span>

              <h2 className="mt-4 max-w-xl font-serif text-3xl font-medium leading-tight sm:text-4xl">
                Cada canto da nossa terra guarda uma história.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/70">
                Continue descobrindo a cultura, a memória e as riquezas do
                Recôncavo Baiano.
              </p>

              <Link
                href="/blog"
                className="mt-8 inline-flex items-center gap-3 rounded-full border border-[#d8b879]/60 px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#e8d3a0] transition hover:bg-white/10"
              >
                Explorar outras histórias
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        </div>
      </article>
    </main>
  )
}