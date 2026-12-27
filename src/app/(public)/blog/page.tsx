
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Newspaper
} from 'lucide-react'

import { getPublishedArticles } from '@/lib/blog/public-articles'

import type { Article } from '@/types/article'

export const metadata: Metadata = {
  title: 'Blog e notícias | São Francisco do Conde',
  description:
    'Histórias, cultura, memória, turismo e notícias de São Francisco do Conde, Bahia.'
}

function formatDate(value?: string | null) {
  if (!value) return 'Data não informada'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Data não informada'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(date)
}

function ArticlesLoading() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-base-300"
        >
          <div className="aspect-[16/10] animate-pulse bg-base-200" />
          <div className="space-y-3 p-6">
            <div className="h-3 w-24 animate-pulse rounded bg-base-200" />
            <div className="h-6 w-full animate-pulse rounded bg-base-200" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-base-200" />
          </div>
        </div>
      ))}
    </div>
  )
}

async function PublishedArticles() {
  const articles = await getPublishedArticles()

  const [featuredArticle, ...remainingArticles] = articles

  return (
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
      {articles.length === 0 ? (
        <div className="rounded-3xl border border-base-300 bg-base-200/50 px-6 py-20 text-center">
          <Newspaper
            size={38}
            className="mx-auto text-base-content/35"
          />

          <h2 className="mt-5 text-2xl font-bold">
            Em breve, novas histórias
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-base-content/60">
            Estamos preparando conteúdos sobre a história, a cultura e
            as riquezas de São Francisco do Conde.
          </p>
        </div>
      ) : (
        <>
          {featuredArticle && (
            <FeaturedArticle article={featuredArticle} />
          )}

          {remainingArticles.length > 0 && (
            <div className="mt-16">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                    Publicações
                  </span>

                  <h2 className="mt-2 font-serif text-3xl font-bold">
                    Mais histórias para descobrir
                  </h2>
                </div>

                <span className="text-sm text-base-content/50">
                  {articles.length} artigos publicados
                </span>
              </div>

              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {remainingArticles.map(article => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  )
}

function FeaturedArticle({ article }: { article: Article }) {
  return (
    <article className="grid overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-sm lg:grid-cols-2">
      <Link
        href={`/blog/${article.slug}`}
        className="group relative min-h-[280px] bg-base-200 lg:min-h-[440px]"
      >
        {article.coverImage?.url ? (
          <Image
            src={article.coverImage.url}
            alt={article.coverImage.alt || article.title}
            fill
            priority
            unoptimized
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full min-h-[280px] items-center justify-center text-base-content/30">
            <Newspaper size={52} />
          </div>
        )}
      </Link>

      <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
          Destaque
          {article.category ? ` · ${article.category}` : ''}
        </span>

        <h2 className="mt-5 font-serif text-3xl font-bold leading-tight sm:text-4xl">
          <Link
            href={`/blog/${article.slug}`}
            className="transition hover:text-primary"
          >
            {article.title}
          </Link>
        </h2>

        <p className="mt-5 leading-8 text-base-content/65">
          {article.excerpt}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4 text-sm text-base-content/50">
          <span className="inline-flex items-center gap-2">
            <CalendarDays size={15} />
            {formatDate(article.publishedAt)}
          </span>

          <span>{article.author.name}</span>
        </div>

        <Link
          href={`/blog/${article.slug}`}
          className="mt-9 inline-flex w-fit items-center gap-3 font-semibold text-primary transition hover:gap-5"
        >
          Ler artigo
          <ArrowRight size={18} />
        </Link>
      </div>
    </article>
  )
}

function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-base-300 bg-base-100 transition hover:-translate-y-1 hover:shadow-lg">
      <Link
        href={`/blog/${article.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-base-200"
      >
        {article.coverImage?.url ? (
          <Image
            src={article.coverImage.url}
            alt={article.coverImage.alt || article.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-base-content/30">
            <Newspaper size={36} />
          </div>
        )}
      </Link>

      <div className="p-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary">
          {article.category || 'SFC'}
        </span>

        <h3 className="mt-3 text-xl font-bold leading-snug">
          <Link
            href={`/blog/${article.slug}`}
            className="transition hover:text-primary"
          >
            {article.title}
          </Link>
        </h3>

        <p className="mt-3 line-clamp-3 text-sm leading-7 text-base-content/60">
          {article.excerpt}
        </p>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-base-300 pt-4 text-xs text-base-content/50">
          <span>{formatDate(article.publishedAt)}</span>
          <span>{article.author.name}</span>
        </div>
      </div>
    </article>
  )
}

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-base-100">
      <section className="relative overflow-hidden bg-[#173F38] text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full border-[1px] border-white" />
          <div className="absolute -right-8 -top-20 h-72 w-72 rounded-full border-[1px] border-white" />
        </div>

        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#D8B879]">
            <Newspaper size={17} />
            Conhecimento e memória
          </span>

          <h1 className="mt-5 max-w-3xl font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Histórias que revelam a riqueza da nossa terra.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Um espaço dedicado à cultura, à história, às pessoas e às
            experiências que fazem de São Francisco do Conde um lugar único.
          </p>
        </div>
      </section>

      <Suspense fallback={
        <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
          <ArticlesLoading />
        </section>
      }>
        <PublishedArticles />
      </Suspense>
    </main>
  )
}
