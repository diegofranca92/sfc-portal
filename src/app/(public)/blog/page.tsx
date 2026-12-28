import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Newspaper
} from 'lucide-react'

import { getPublishedArticles } from '@/lib/blog/public-articles'
import type { Article } from '@/types/article'

export const instant = false

export const metadata: Metadata = {
  title: 'Histórias e cultura | São Francisco do Conde',
  description:
    'Explore histórias, cultura, memória, patrimônio e experiências de São Francisco do Conde, no Recôncavo Baiano.'
}

function formatDate(value?: string | null) {
  if (!value) return 'Publicação recente'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Publicação recente'

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(date)
}

function Cover({
  article,
  priority = false,
  className = ''
}: {
  article: Article
  priority?: boolean
  className?: string
}) {
  if (!article.coverImage?.url) {
    return (
      <div
        className={`flex items-center justify-center bg-[#e9e2d4] text-[#173f38] ${className}`}
      >
        <Newspaper size={42} strokeWidth={1.2} />
      </div>
    )
  }

  return (
    <Image
      src={article.coverImage.url}
      alt={article.coverImage.alt || article.title}
      fill
      priority={priority}
      unoptimized
      sizes="(max-width: 768px) 100vw, 50vw"
      className={`object-cover transition duration-700 group-hover:scale-[1.04] ${className}`}
    />
  )
}

function FeaturedArticle({ article }: { article: Article }) {
  return (
    <article className="group grid overflow-hidden rounded-[2rem] border border-[#e5dccb] bg-[#fffdf8] shadow-[0_18px_60px_rgba(23,63,56,0.08)] lg:grid-cols-[1.15fr_0.85fr]">
      <Link
        href={`/blog/${article.slug}`}
        className="relative block min-h-[280px] overflow-hidden bg-[#e9e2d4] sm:min-h-[420px]"
        aria-label={`Ler ${article.title}`}
      >
        <Cover article={article} priority />
        <span className="absolute left-5 top-5 rounded-full border border-white/40 bg-[#173f38]/90 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#e8d3a0] backdrop-blur">
          Em destaque
        </span>
      </Link>

      <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
        <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#a17c37]">
          <span className="h-px w-8 bg-[#c49a50]" />
          {article.category || 'Memória e cultura'}
        </div>

        <h2 className="mt-6 font-serif text-3xl font-semibold leading-[1.12] text-[#173f38] sm:text-4xl">
          <Link
            href={`/blog/${article.slug}`}
            className="transition-colors hover:text-[#9a7535]"
          >
            {article.title}
          </Link>
        </h2>

        <p className="mt-5 line-clamp-4 text-[15px] leading-8 text-[#62645b]">
          {article.excerpt}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#77766d]">
          <span className="inline-flex items-center gap-2">
            <CalendarDays size={14} />
            {formatDate(article.publishedAt)}
          </span>
          <span>{article.author?.name || 'Equipe SFC'}</span>
        </div>

        <Link
          href={`/blog/${article.slug}`}
          className="mt-9 inline-flex w-fit items-center gap-3 border-b border-[#c49a50] pb-2 text-sm font-bold text-[#173f38] transition-all hover:gap-5"
        >
          Ler história completa
          <ArrowRight size={17} />
        </Link>
      </div>
    </article>
  )
}

function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group min-w-0">
      <Link
        href={`/blog/${article.slug}`}
        className="relative block aspect-[5/4] overflow-hidden rounded-2xl bg-[#e9e2d4]"
        aria-label={`Ler ${article.title}`}
      >
        <Cover article={article} />
        <span className="absolute bottom-4 left-4 rounded-full bg-[#fffdf8]/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#173f38]">
          {article.category || 'SFC'}
        </span>
      </Link>

      <div className="pt-5">
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#89877d]">
          <span>{formatDate(article.publishedAt)}</span>
          <span className="h-1 w-1 rounded-full bg-[#c49a50]" />
          <span>{article.author?.name || 'Equipe SFC'}</span>
        </div>

        <h3 className="mt-3 font-serif text-[1.45rem] font-semibold leading-snug text-[#173f38]">
          <Link
            href={`/blog/${article.slug}`}
            className="transition-colors hover:text-[#9a7535]"
          >
            {article.title}
          </Link>
        </h3>

        <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#686960]">
          {article.excerpt}
        </p>

        <Link
          href={`/blog/${article.slug}`}
          className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#9a7535] transition-all hover:gap-4"
        >
          Continuar lendo
          <ChevronRight size={15} />
        </Link>
      </div>
    </article>
  )
}

export default async function BlogPage() {
  const articles = await getPublishedArticles()
  const [featuredArticle, ...remainingArticles] = articles

  return (
    <main className="min-h-screen bg-[#f9f6f0]">
      <section className="relative isolate overflow-hidden bg-[#173f38] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-48 h-[34rem] w-[34rem] rounded-full border border-[#d8b879]/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-28 h-[26rem] w-[26rem] rounded-full border border-[#d8b879]/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 left-[15%] h-[28rem] w-[28rem] rounded-full border border-white/10"
        />

        <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.25em] text-[#d8b879]">
              <span className="h-px w-9 bg-[#d8b879]" />
              Caderno de histórias do Recôncavo
            </div>

            <h1 className="mt-7 max-w-3xl font-serif text-4xl font-medium leading-[1.08] sm:text-6xl lg:text-7xl">
              Nossa terra tem histórias que merecem ser contadas.
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-white/70 sm:text-lg">
              Cultura, memória, patrimônio e pessoas. Um espaço para descobrir
              São Francisco do Conde por diferentes olhares e narrativas.
            </p>

            <div className="mt-9 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#d8b879]">
              <Newspaper size={17} />
              {articles.length} {articles.length === 1 ? 'história publicada' : 'histórias publicadas'}
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-[#d8b879] to-transparent opacity-70" />
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        {articles.length === 0 ? (
          <div className="rounded-[2rem] border border-[#e5dccb] bg-[#fffdf8] px-6 py-20 text-center">
            <Newspaper
              size={42}
              strokeWidth={1.2}
              className="mx-auto text-[#9a7535]"
            />
            <h2 className="mt-6 font-serif text-3xl text-[#173f38]">
              Novas histórias estão sendo preparadas
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#686960]">
              Em breve, este espaço receberá artigos sobre a história, a
              cultura, o patrimônio e as experiências de São Francisco do Conde.
            </p>
            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#173f38]"
            >
              Voltar ao portal
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            {featuredArticle && <FeaturedArticle article={featuredArticle} />}

            {remainingArticles.length > 0 && (
              <div className="mt-20">
                <div className="mb-9 flex flex-col gap-4 border-b border-[#e5dccb] pb-6 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#a17c37]">
                      Explore nossas publicações
                    </div>
                    <h2 className="mt-3 font-serif text-3xl font-semibold text-[#173f38] sm:text-4xl">
                      Outras histórias
                    </h2>
                  </div>
                  <p className="text-sm text-[#77766d]">
                    Mais conhecimento sobre a nossa terra.
                  </p>
                </div>

                <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {remainingArticles.map(article => (
                    <ArticleCard key={article.id} article={article} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <section className="border-t border-[#e5dccb] bg-[#f3ede1]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9a7535]">
              São Francisco do Conde
            </span>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#173f38]">
              A Joia do Recôncavo também se revela em suas histórias.
            </h2>
          </div>
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-3 rounded-full bg-[#173f38] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#244a42]"
          >
            Conhecer o portal
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  )
}