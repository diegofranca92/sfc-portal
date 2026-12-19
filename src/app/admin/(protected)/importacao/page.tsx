'use client'

import { ChangeEvent, useMemo, useState } from 'react'

type ImportCollection = 'attractions' | 'cultural-groups' | 'events'
type ImportAction = 'preview' | 'import'

type ImportStatus = 'ready' | 'duplicate' | 'invalid'

interface ImportRecord {
  title?: string
  slug?: string
  [key: string]: unknown
}

interface ImportItem {
  collection: ImportCollection
  title: string
  slug: string
  status: ImportStatus
  reason?: string
}

interface ImportSummary {
  total: number
  ready: number
  duplicates: number
  invalid: number
}

interface ImportResponse {
  success?: boolean
  collection?: ImportCollection
  summary?: ImportSummary
  items?: ImportItem[]
  imported?: number
  skipped?: number
  message?: string
  error?: string
}

const COLLECTION_OPTIONS: {
  value: ImportCollection
  label: string
  description: string
}[] = [
  {
    value: 'attractions',
    label: 'Atrativos turísticos',
    description: 'Importe os registros da coleção de atrações turísticas.'
  },
  {
    value: 'cultural-groups',
    label: 'Grupos culturais',
    description: 'Importe os registros de grupos e manifestações culturais.'
  },
  {
    value: 'events',
    label: 'Eventos',
    description: 'Importe festas populares, eventos culturais e religiosos.'
  }
]

const STATUS_LABELS: Record<ImportStatus, string> = {
  ready: 'Pronto para importar',
  duplicate: 'Duplicado',
  invalid: 'Inválido'
}

const STATUS_CLASSES: Record<ImportStatus, string> = {
  ready: 'badge-success',
  duplicate: 'badge-warning',
  invalid: 'badge-error'
}

export default function ImportacaoPage() {
  const [collection, setCollection] = useState<ImportCollection>('events')

  const [records, setRecords] = useState<ImportRecord[]>([])
  const [fileName, setFileName] = useState('')
  const [summary, setSummary] = useState<ImportSummary | null>(null)
  const [items, setItems] = useState<ImportItem[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [completed, setCompleted] = useState(false)

  const selectedOption = useMemo(
    () => COLLECTION_OPTIONS.find(option => option.value === collection),
    [collection]
  )

  const canImport = Boolean(
    records.length > 0 && summary && summary.ready > 0 && !loading && !completed
  )

  function resetResults() {
    setSummary(null)
    setItems([])
    setMessage('')
    setError('')
    setCompleted(false)
  }

  function handleCollectionChange(value: ImportCollection) {
    setCollection(value)
    setRecords([])
    setFileName('')
    resetResults()
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) return

    resetResults()
    setRecords([])
    setFileName(file.name)

    try {
      const content = await file.text()
      const parsed: unknown = JSON.parse(content)

      if (!Array.isArray(parsed)) {
        throw new Error(
          'O JSON precisa ser um array de registros, começando com [ e terminando com ].'
        )
      }

      if (parsed.length === 0) {
        throw new Error('O arquivo JSON está vazio.')
      }

      if (
        !parsed.every(
          item =>
            item !== null && typeof item === 'object' && !Array.isArray(item)
        )
      ) {
        throw new Error('Todos os itens do array precisam ser objetos JSON.')
      }

      setRecords(parsed as ImportRecord[])
      setMessage(
        `${parsed.length} registros carregados. Faça a prévia antes de importar.`
      )
    } catch (fileError) {
      setFileName('')
      setError(
        fileError instanceof Error
          ? fileError.message
          : 'Não foi possível ler o arquivo JSON.'
      )
    }

    event.target.value = ''
  }

  async function executeImport(action: ImportAction) {
    if (records.length === 0) {
      setError('Selecione um arquivo JSON antes de continuar.')
      return
    }

    setLoading(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch('/api/admin/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action,
          collection,
          records
        })
      })

      const result = (await response.json()) as ImportResponse

      if (!response.ok || !result.success) {
        setSummary(result.summary ?? null)
        setItems(result.items ?? [])
        throw new Error(result.error ?? 'Não foi possível concluir a operação.')
      }

      if (action === 'preview') {
        setSummary(result.summary ?? null)
        setItems(result.items ?? [])
        setCompleted(false)

        setMessage(
          'Prévia concluída. Confira os registros e importe somente os válidos.'
        )

        return
      }

      setSummary(result.summary ?? null)
      setItems(result.items ?? [])
      setCompleted(true)

      setMessage(
        result.message ??
          `${result.imported ?? 0} registros importados com sucesso.`
      )
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Ocorreu um erro durante a importação.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className='space-y-6 p-4 md:p-6'>
      <div className='space-y-2'>
        <div className='flex flex-wrap items-center gap-2'>
          <h1 className='text-2xl font-bold text-base-content'>
            Importação de conteúdo
          </h1>

          <span className='badge badge-neutral'>Administração</span>
        </div>

        <p className='max-w-3xl text-sm text-base-content/70'>
          Importe dados em lote para o portal. Cada operação trabalha com apenas
          um tipo de conteúdo, permitindo importar atrações, grupos culturais e
          eventos separadamente.
        </p>
      </div>

      <div className='grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.7fr)]'>
        <section className='card border border-base-300 bg-base-100 shadow-sm'>
          <div className='card-body gap-5'>
            <div>
              <h2 className='card-title text-lg'>1. Tipo de conteúdo</h2>
              <p className='mt-1 text-sm text-base-content/60'>
                Escolha qual coleção receberá os registros deste arquivo.
              </p>
            </div>

            <div className='grid gap-3'>
              {COLLECTION_OPTIONS.map(option => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    collection === option.value
                      ? 'border-primary bg-primary/5'
                      : 'border-base-300 hover:bg-base-200/50'
                  }`}>
                  <input
                    type='radio'
                    name='import-collection'
                    className='radio radio-primary mt-1'
                    value={option.value}
                    checked={collection === option.value}
                    onChange={() => handleCollectionChange(option.value)}
                    disabled={loading}
                  />

                  <span className='min-w-0'>
                    <span className='block font-semibold'>{option.label}</span>

                    <span className='mt-1 block text-sm text-base-content/60'>
                      {option.description}
                    </span>
                  </span>
                </label>
              ))}
            </div>

            <div className='divider my-0' />

            <div className='space-y-3'>
              <div>
                <h2 className='card-title text-lg'>2. Arquivo JSON</h2>
                <p className='mt-1 text-sm text-base-content/60'>
                  Selecione um arquivo contendo um array de registros.
                </p>
              </div>

              <label
                htmlFor='import-json'
                className='flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-base-300 bg-base-200/30 p-5 text-center transition-colors hover:border-primary hover:bg-primary/5'>
                <span className='text-3xl' aria-hidden='true'>
                  📄
                </span>

                <span className='mt-2 font-semibold'>
                  Selecionar arquivo JSON
                </span>

                <span className='mt-1 text-xs text-base-content/60'>
                  Formato .json
                </span>

                <input
                  id='import-json'
                  type='file'
                  accept='.json,application/json'
                  className='hidden'
                  onChange={handleFileChange}
                  disabled={loading}
                />
              </label>

              {fileName && (
                <div className='flex flex-wrap items-center justify-between gap-2 rounded-lg bg-base-200 p-3'>
                  <div className='min-w-0'>
                    <p className='truncate text-sm font-medium'>{fileName}</p>
                    <p className='text-xs text-base-content/60'>
                      {records.length} registros carregados
                    </p>
                  </div>

                  <button
                    type='button'
                    className='btn btn-ghost btn-sm'
                    onClick={() => {
                      setRecords([])
                      setFileName('')
                      resetResults()
                    }}
                    disabled={loading}>
                    Remover
                  </button>
                </div>
              )}
            </div>

            <div className='divider my-0' />

            <div>
              <h2 className='card-title text-lg'>3. Processamento</h2>
              <p className='mt-1 text-sm text-base-content/60'>
                Primeiro confira a prévia. A importação só grava os registros
                válidos e não duplicados.
              </p>

              <div className='mt-4 flex flex-wrap gap-2'>
                <button
                  type='button'
                  className='btn btn-outline btn-primary'
                  onClick={() => executeImport('preview')}
                  disabled={records.length === 0 || loading}>
                  {loading ? (
                    <span className='loading loading-spinner loading-sm' />
                  ) : null}
                  Gerar prévia
                </button>

                <button
                  type='button'
                  className='btn btn-primary'
                  onClick={() => executeImport('import')}
                  disabled={!canImport}>
                  {loading ? (
                    <span className='loading loading-spinner loading-sm' />
                  ) : null}
                  Importar registros válidos
                </button>
              </div>

              {!summary && records.length > 0 && (
                <p className='mt-3 text-xs text-warning'>
                  Gere a prévia para verificar duplicidades e registros
                  inválidos antes de importar.
                </p>
              )}

              {completed && (
                <p className='mt-3 text-xs text-success'>
                  Esta operação já foi concluída. Para importar outro arquivo,
                  selecione um novo JSON.
                </p>
              )}
            </div>
          </div>
        </section>

        <aside className='space-y-4'>
          <section className='card border border-base-300 bg-base-100 shadow-sm'>
            <div className='card-body'>
              <h2 className='card-title text-lg'>Resumo da operação</h2>

              <p className='text-sm text-base-content/60'>
                {selectedOption?.label}
              </p>

              {summary ? (
                <div className='mt-2 grid grid-cols-2 gap-3'>
                  <SummaryCard label='Total' value={summary.total} />
                  <SummaryCard
                    label='Prontos'
                    value={summary.ready}
                    color='text-success'
                  />
                  <SummaryCard
                    label='Duplicados'
                    value={summary.duplicates}
                    color='text-warning'
                  />
                  <SummaryCard
                    label='Inválidos'
                    value={summary.invalid}
                    color='text-error'
                  />
                </div>
              ) : (
                <div className='rounded-lg bg-base-200/60 p-4 text-sm text-base-content/60'>
                  Carregue um arquivo e gere a prévia para visualizar o
                  resultado da validação.
                </div>
              )}
            </div>
          </section>

          <section className='card border border-base-300 bg-base-100 shadow-sm'>
            <div className='card-body gap-3'>
              <h2 className='card-title text-lg'>Regras da importação</h2>

              <ul className='list-disc space-y-2 pl-5 text-sm text-base-content/70'>
                <li>Os registros são criados como rascunho.</li>
                <li>Slugs já existentes não são importados novamente.</li>
                <li>Registros inválidos são ignorados.</li>
                <li>Os campos de auditoria são gerados pelo servidor.</li>
                <li>O ID do documento é gerado pelo Firestore.</li>
                <li>Somente a coleção selecionada é alterada.</li>
              </ul>
            </div>
          </section>
        </aside>
      </div>

      {message && (
        <div className='alert alert-success'>
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className='alert alert-error'>
          <span>{error}</span>
        </div>
      )}

      {items.length > 0 && (
        <section className='card border border-base-300 bg-base-100 shadow-sm'>
          <div className='card-body gap-4'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <div>
                <h2 className='card-title text-lg'>Registros analisados</h2>
                <p className='text-sm text-base-content/60'>
                  Resultado da validação do arquivo selecionado.
                </p>
              </div>

              <span className='badge badge-neutral'>
                {items.length} registros
              </span>
            </div>

            <div className='overflow-x-auto'>
              <table className='table table-zebra'>
                <thead>
                  <tr>
                    <th>Registro</th>
                    <th>Slug</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item, index) => (
                    <tr key={`${item.slug}-${index}`}>
                      <td className='min-w-48'>
                        <span className='font-medium'>{item.title}</span>

                        {item.reason && (
                          <span className='mt-1 block max-w-sm text-xs text-base-content/60'>
                            {item.reason}
                          </span>
                        )}
                      </td>

                      <td className='max-w-56'>
                        <span className='break-all text-xs'>
                          {item.slug || '—'}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`badge ${STATUS_CLASSES[item.status]}`}>
                          {STATUS_LABELS[item.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

function SummaryCard({
  label,
  value,
  color = 'text-base-content'
}: {
  label: string
  value: number
  color?: string
}) {
  return (
    <div className='rounded-lg bg-base-200/60 p-3'>
      <p className='text-xs text-base-content/60'>{label}</p>
      <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
    </div>
  )
}
