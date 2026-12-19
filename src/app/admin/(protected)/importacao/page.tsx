'use client'

import { useState } from 'react'

type ImportCollection = 'attractions' | 'cultural-groups'

interface ImportRecord {
  title?: string
  slug?: string
  [key: string]: unknown
}

interface ImportPayload {
  metadata?: Record<string, unknown>
  attractions: ImportRecord[]
  culturalGroups: ImportRecord[]
}

interface ImportItem {
  collection: ImportCollection
  title: string
  slug: string
  status: 'ready' | 'duplicate' | 'invalid'
  reason?: string
}

interface ImportSummary {
  total: number
  ready: number
  duplicates: number
  invalid: number
  attractions: number
  culturalGroups: number
}

interface PreviewResponse {
  success: boolean
  summary: ImportSummary
  items: ImportItem[]
}

export default function ImportacaoPage() {
  const [fileName, setFileName] = useState('')
  const [payload, setPayload] = useState<ImportPayload | null>(null)
  const [preview, setPreview] = useState<PreviewResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [imported, setImported] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    setError('')
    setSuccess('')
    setPreview(null)
    setImported(null)
    setPayload(null)
    setFileName('')

    if (!file) return

    if (!file.name.toLowerCase().endsWith('.json')) {
      setError('Selecione um arquivo com extensão .json.')
      event.target.value = ''
      return
    }

    try {
      const content = await file.text()
      const parsed = JSON.parse(content) as Partial<ImportPayload>

      if (
        !Array.isArray(parsed.attractions) ||
        !Array.isArray(parsed.culturalGroups)
      ) {
        throw new Error(
          'O arquivo precisa conter os arrays attractions e culturalGroups.'
        )
      }

      setPayload({
        metadata: parsed.metadata,
        attractions: parsed.attractions,
        culturalGroups: parsed.culturalGroups
      })

      setFileName(file.name)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível ler o arquivo JSON.'
      )
      event.target.value = ''
    }
  }

  async function analyzeImport() {
    if (!payload) return

    setLoading(true)
    setError('')
    setSuccess('')
    setPreview(null)
    setImported(null)

    try {
      const response = await fetch('/api/admin/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'preview',
          payload
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Falha ao analisar o arquivo.')
      }

      setPreview(data as PreviewResponse)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao analisar o arquivo.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function confirmImport() {
    if (!payload || !preview || preview.summary.ready === 0) return

    const confirmed = window.confirm(
      `Confirma a importação de ${preview.summary.ready} registros? Os registros existentes serão preservados e não serão sobrescritos.`
    )

    if (!confirmed) return

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/admin/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'import',
          payload
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Falha ao importar os registros.')
      }

      setImported(data.imported)
      setSuccess(data.message)
      setPreview(null)
      setPayload(null)
      setFileName('')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro durante a importação.'
      )
    } finally {
      setLoading(false)
    }
  }

  function getStatusBadge(status: ImportItem['status']) {
    const styles = {
      ready: 'badge-success',
      duplicate: 'badge-warning',
      invalid: 'badge-error'
    }

    const labels = {
      ready: 'Pronto',
      duplicate: 'Duplicado',
      invalid: 'Inválido'
    }

    return (
      <span className={`badge ${styles[status]} badge-outline`}>
        {labels[status]}
      </span>
    )
  }

  return (
    <main className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold'>Importação do inventário</h1>
        <p className='mt-1 text-sm text-base-content/70'>
          Importe atrações turísticas e grupos culturais em lote para o
          Firestore.
        </p>
      </div>

      <section className='card border border-base-300 bg-base-100'>
        <div className='card-body gap-4'>
          <div>
            <h2 className='card-title text-lg'>Arquivo JSON</h2>
            <p className='text-sm text-base-content/70'>
              Selecione o arquivo do inventário para começar.
            </p>
          </div>

          <input
            type='file'
            accept='.json,application/json'
            className='file-input file-input-bordered w-full max-w-xl'
            onChange={handleFileChange}
            disabled={loading}
          />

          {fileName && (
            <div className='flex flex-wrap items-center gap-2 text-sm'>
              <span className='font-medium'>Arquivo selecionado:</span>
              <span>{fileName}</span>
            </div>
          )}

          {payload && (
            <div className='flex flex-wrap gap-3 text-sm'>
              <span className='badge badge-outline'>
                {payload.attractions.length} atrações
              </span>
              <span className='badge badge-outline'>
                {payload.culturalGroups.length} grupos culturais
              </span>
            </div>
          )}

          <div className='card-actions'>
            <button
              type='button'
              className='btn btn-primary'
              onClick={analyzeImport}
              disabled={!payload || loading}>
              {loading ? (
                <>
                  <span className='loading loading-spinner loading-sm' />
                  Analisando...
                </>
              ) : (
                'Analisar arquivo'
              )}
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className='alert alert-error'>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className='alert alert-success'>
          <span>{success}</span>
        </div>
      )}

      {imported !== null && (
        <section className='card border border-base-300 bg-base-100'>
          <div className='card-body'>
            <h2 className='card-title'>Importação concluída</h2>
            <p>
              Foram adicionados <strong>{imported}</strong> registros ao
              Firestore.
            </p>
            <p className='text-sm text-base-content/70'>
              Todos foram salvos como rascunhos. Nenhum conteúdo foi publicado
              automaticamente.
            </p>
          </div>
        </section>
      )}

      {preview && (
        <>
          <section className='card border border-base-300 bg-base-100'>
            <div className='card-body gap-4'>
              <div>
                <h2 className='card-title'>Resultado da análise</h2>
                <p className='text-sm text-base-content/70'>
                  Confira os registros antes de confirmar a operação.
                </p>
              </div>

              <div className='grid grid-cols-2 gap-3 md:grid-cols-5'>
                <div className='stat rounded-box bg-base-200 p-3'>
                  <div className='stat-title'>Total</div>
                  <div className='stat-value text-2xl'>
                    {preview.summary.total}
                  </div>
                </div>

                <div className='stat rounded-box bg-base-200 p-3'>
                  <div className='stat-title'>Prontos</div>
                  <div className='stat-value text-2xl text-success'>
                    {preview.summary.ready}
                  </div>
                </div>

                <div className='stat rounded-box bg-base-200 p-3'>
                  <div className='stat-title'>Duplicados</div>
                  <div className='stat-value text-2xl text-warning'>
                    {preview.summary.duplicates}
                  </div>
                </div>

                <div className='stat rounded-box bg-base-200 p-3'>
                  <div className='stat-title'>Inválidos</div>
                  <div className='stat-value text-2xl text-error'>
                    {preview.summary.invalid}
                  </div>
                </div>

                <div className='stat rounded-box bg-base-200 p-3'>
                  <div className='stat-title'>Atrações</div>
                  <div className='stat-value text-2xl'>
                    {preview.summary.attractions}
                  </div>
                </div>
              </div>

              <div className='flex flex-wrap gap-2 text-sm'>
                <span className='badge badge-outline'>
                  {preview.summary.attractions} atrações prontas
                </span>
                <span className='badge badge-outline'>
                  {preview.summary.culturalGroups} grupos prontos
                </span>
              </div>
            </div>
          </section>

          <section className='card border border-base-300 bg-base-100'>
            <div className='card-body gap-4'>
              <h2 className='card-title'>Registros identificados</h2>

              <div className='max-h-[520px] overflow-auto'>
                <table className='table table-zebra table-sm'>
                  <thead className='sticky top-0 z-10 bg-base-200'>
                    <tr>
                      <th>Nome</th>
                      <th>Tipo</th>
                      <th>Slug</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {preview.items.map((item, index) => (
                      <tr key={`${item.collection}-${item.slug}-${index}`}>
                        <td>
                          <div className='font-medium'>{item.title}</div>
                          {item.reason && (
                            <div className='text-xs text-base-content/60'>
                              {item.reason}
                            </div>
                          )}
                        </td>
                        <td>
                          {item.collection === 'attractions'
                            ? 'Atração'
                            : 'Grupo cultural'}
                        </td>
                        <td className='max-w-40 break-all text-xs'>
                          {item.slug || '—'}
                        </td>
                        <td>{getStatusBadge(item.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className='card-actions justify-end'>
                <button
                  type='button'
                  className='btn btn-ghost'
                  onClick={() => setPreview(null)}
                  disabled={loading}>
                  Cancelar
                </button>

                <button
                  type='button'
                  className='btn btn-primary'
                  onClick={confirmImport}
                  disabled={loading || preview.summary.ready === 0}>
                  {loading ? (
                    <>
                      <span className='loading loading-spinner loading-sm' />
                      Importando...
                    </>
                  ) : (
                    `Confirmar importação (${preview.summary.ready})`
                  )}
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </main>
  )
}
