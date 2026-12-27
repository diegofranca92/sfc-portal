'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  FileText,
  LoaderCircle,
  Plus,
  RefreshCw
} from 'lucide-react'

import type { Article, ArticleStatus } from '@/types/article'

const STATUS_LABELS: Record<ArticleStatus, string> = {
  draft: 'Rascunho',
  in_review: 'Em revisão',
  changes_requested: 'Ajustes solicitados',
  approved: 'Aprovado',
  published: 'Publicado',
  archived: 'Arquivado'
}

const STATUS_BADGES: Record<ArticleStatus, string> = {
  draft: 'badge-ghost',
  in_review: 'badge-info',
  changes_requested: 'badge-warning',
  approved: 'badge-success',
  published: 'badge-primary',
  archived: 'badge-neutral'
}

export default function AdminBlogPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  const loadArticles = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/admin/articles', {
        cache: 'no-store'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível carregar os artigos.')
      }

      setArticles(data.articles ?? [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar artigos.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadArticles()
  }, [loadArticles])

  const filteredArticles =
    filter === 'all'
      ? articles
      : articles.filter(article => article.status === filter)

  const statistics = {
    total: articles.length,
    drafts: articles.filter(article => article.status === 'draft').length,
    review: articles.filter(article => article.status === 'in_review').length,
    published: articles.filter(article => article.status === 'published').length
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-7 pb-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-base-content/55">
            Conteúdo editorial
          </p>
          <h1 className="mt-1 text-3xl font-bold">Blog e artigos</h1>
          <p className="mt-2 text-sm text-base-content/60">
            Gerencie textos, revisões e publicações do portal.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => void loadArticles()}
            disabled={loading}>
            <RefreshCw size={16} />
            Atualizar
          </button>

          <Link href="/admin/blog/novo" className="btn btn-primary btn-sm">
            <Plus size={17} />
            Novo artigo
          </Link>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total de artigos', value: statistics.total },
          { label: 'Rascunhos', value: statistics.drafts },
          { label: 'Em revisão', value: statistics.review },
          { label: 'Publicados', value: statistics.published }
        ].map(item => (
          <div
            key={item.label}
            className="rounded-2xl border border-base-300 bg-base-100 p-5">
            <p className="text-sm text-base-content/55">{item.label}</p>
            <p className="mt-2 text-3xl font-bold tabular-nums">
              {item.value}
            </p>
          </div>
        ))}
      </section>

      <section className="space-y-5 rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Artigos cadastrados</h2>

          <select
            className="select select-bordered select-sm"
            value={filter}
            onChange={event => setFilter(event.target.value)}>
            <option value="all">Todos os status</option>
            <option value="draft">Rascunhos</option>
            <option value="in_review">Em revisão</option>
            <option value="changes_requested">Ajustes solicitados</option>
            <option value="approved">Aprovados</option>
            <option value="published">Publicados</option>
            <option value="archived">Arquivados</option>
          </select>
        </div>

        {error && (
          <div className="alert alert-error">
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle className="animate-spin text-primary" size={28} />
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="py-16 text-center">
            <FileText
              size={38}
              className="mx-auto text-base-content/30"
            />
            <h3 className="mt-4 text-lg font-semibold">
              Nenhum artigo encontrado
            </h3>
            <p className="mt-2 text-sm text-base-content/55">
              Crie o primeiro artigo para começar a alimentar o blog.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-base-300">
            {filteredArticles.map(article => (
              <article
                key={article.id}
                className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{article.title}</h3>
                    <span
                      className={`badge badge-sm ${STATUS_BADGES[article.status]}`}>
                      {STATUS_LABELS[article.status]}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm text-base-content/60">
                    {article.excerpt}
                  </p>

                  <p className="mt-2 text-xs text-base-content/45">
                    Autor: {article.author?.name || 'Não informado'}
                    {article.category ? ` · ${article.category}` : ''}
                  </p>
                </div>

                <Link
                  href={`/admin/blog/${article.id}`}
                  className="btn btn-outline btn-sm shrink-0">
                  Abrir artigo
                  <ArrowRight size={15} />
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}