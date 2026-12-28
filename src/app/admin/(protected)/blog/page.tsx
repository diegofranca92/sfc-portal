'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Search,
  Plus,
  RefreshCw,
  FileText,
  Clock3,
  CheckCircle2,
  Send,
  Globe,
  AlertCircle,
  LoaderCircle,
  Pencil
} from 'lucide-react'

import type { Article, ArticleStatus } from '@/types/article'

type FilterStatus = 'all' | ArticleStatus

const STATUS_LABELS: Record<ArticleStatus, string> = {
  draft: 'Rascunho',
  in_review: 'Em revisão',
  changes_requested: 'Correções solicitadas',
  approved: 'Aprovado',
  published: 'Publicado',
  archived: 'Arquivado'
}

const STATUS_STYLES: Record<ArticleStatus, string> = {
  draft: 'badge-ghost',
  in_review: 'badge-info',
  changes_requested: 'badge-warning',
  approved: 'badge-success',
  published: 'badge-primary',
  archived: 'badge-ghost'
}

function formatDate(value?: string | null) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(date)
}

function getErrorMessage(data: unknown) {
  if (
    data &&
    typeof data === 'object' &&
    'error' in data &&
    typeof data.error === 'string'
  ) {
    return data.error
  }

  return 'Não foi possível carregar os artigos.'
}

export default function BlogAdminPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterStatus>('all')

  const loadArticles = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/admin/articles', {
        cache: 'no-store'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(getErrorMessage(data))
      }

      setArticles(Array.isArray(data.articles) ? data.articles : [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os artigos.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadArticles()
  }, [loadArticles])

  const counts = useMemo(() => {
    return {
      all: articles.length,
      draft: articles.filter(item => item.status === 'draft').length,
      in_review: articles.filter(item => item.status === 'in_review').length,
      changes_requested: articles.filter(
        item => item.status === 'changes_requested'
      ).length,
      approved: articles.filter(item => item.status === 'approved').length,
      published: articles.filter(item => item.status === 'published').length,
      archived: articles.filter(item => item.status === 'archived').length
    }
  }, [articles])

  const filteredArticles = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('pt-BR')

    return articles.filter(article => {
      const matchesStatus =
        filter === 'all' || article.status === filter

      const matchesSearch =
        !normalizedSearch ||
        article.title.toLocaleLowerCase('pt-BR').includes(normalizedSearch) ||
        article.slug.toLocaleLowerCase('pt-BR').includes(normalizedSearch) ||
        article.author?.name
          ?.toLocaleLowerCase('pt-BR')
          .includes(normalizedSearch) ||
        article.category
          ?.toLocaleLowerCase('pt-BR')
          .includes(normalizedSearch)

      return matchesStatus && matchesSearch
    })
  }, [articles, filter, search])

  const filters: { id: FilterStatus; label: string; count: number }[] = [
    { id: 'all', label: 'Todos', count: counts.all },
    { id: 'draft', label: 'Rascunhos', count: counts.draft },
    { id: 'in_review', label: 'Em revisão', count: counts.in_review },
    {
      id: 'changes_requested',
      label: 'Correções',
      count: counts.changes_requested
    },
    { id: 'approved', label: 'Aprovados', count: counts.approved },
    { id: 'published', label: 'Publicados', count: counts.published },
    { id: 'archived', label: 'Arquivados', count: counts.archived }
  ]

  return (
    <main className="mx-auto w-full max-w-7xl space-y-7 pb-12">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Gestão de conteúdo
          </span>
          <h1 className="mt-2 text-3xl font-bold">Blog e artigos</h1>
          <p className="mt-2 text-sm text-base-content/60">
            Gerencie a produção, revisão e publicação dos artigos do portal.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => void loadArticles()}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Atualizar
          </button>

          <Link href="/admin/blog/novo" className="btn btn-primary">
            <Plus size={17} />
            Novo artigo
          </Link>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-base-content/60">Total de artigos</span>
            <FileText size={19} className="text-primary" />
          </div>
          <p className="mt-3 text-3xl font-bold">{counts.all}</p>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-base-content/60">Em revisão</span>
            <Clock3 size={19} className="text-info" />
          </div>
          <p className="mt-3 text-3xl font-bold">{counts.in_review}</p>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-base-content/60">Aprovados</span>
            <CheckCircle2 size={19} className="text-success" />
          </div>
          <p className="mt-3 text-3xl font-bold">{counts.approved}</p>
        </div>

        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-base-content/60">Publicados</span>
            <Globe size={19} className="text-primary" />
          </div>
          <p className="mt-3 text-3xl font-bold">{counts.published}</p>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row">
          <label className="input input-bordered flex min-w-0 flex-1 items-center gap-2">
            <Search size={17} className="shrink-0 text-base-content/45" />
            <input
              type="search"
              className="min-w-0 grow"
              placeholder="Buscar por título, autor, categoria ou slug..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </label>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {filters.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`btn btn-sm shrink-0 ${
                filter === item.id ? 'btn-primary' : 'btn-ghost'
              }`}
            >
              {item.label}
              <span className="badge badge-sm">{item.count}</span>
            </button>
          ))}
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-56 items-center justify-center">
            <LoaderCircle size={30} className="animate-spin text-primary" />
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-base-300 px-5 py-16 text-center">
            <FileText size={32} className="mx-auto text-base-content/35" />
            <h2 className="mt-4 font-bold">Nenhum artigo encontrado</h2>
            <p className="mt-2 text-sm text-base-content/55">
              Ajuste a pesquisa ou selecione outro filtro.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table min-w-[760px]">
              <thead>
                <tr>
                  <th>Artigo</th>
                  <th>Autor</th>
                  <th>Status</th>
                  <th>Atualização</th>
                  <th className="text-right">Ação</th>
                </tr>
              </thead>

              <tbody>
                {filteredArticles.map(article => (
                  <tr key={article.id}>
                    <td>
                      <div className="flex min-w-0 items-center gap-3">
                        {article.coverImage?.url ? (
                          <img
                            src={article.coverImage.url}
                            alt=""
                            className="h-12 w-16 shrink-0 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-base-200">
                            <FileText size={18} className="text-base-content/35" />
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="max-w-[320px] truncate font-semibold">
                            {article.title}
                          </p>
                          <p className="mt-1 text-xs text-base-content/50">
                            {article.category || 'Sem categoria'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="text-sm">
                        {article.author?.name || '—'}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          STATUS_STYLES[article.status] ?? 'badge-ghost'
                        }`}
                      >
                        {STATUS_LABELS[article.status] ?? article.status}
                      </span>
                    </td>

                    <td className="text-sm text-base-content/60">
                      {formatDate(article.updatedAt)}
                    </td>

                    <td className="text-right">
                      <Link
                        href={`/admin/blog/${article.id}`}
                        className="btn btn-outline btn-sm"
                      >
                        <Pencil size={15} />
                        Abrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filteredArticles.length > 0 && (
          <p className="text-xs text-base-content/50">
            Exibindo {filteredArticles.length} de {articles.length} artigos.
          </p>
        )}
      </section>
    </main>
  )
}