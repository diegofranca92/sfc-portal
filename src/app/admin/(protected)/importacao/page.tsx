'use client'

import { ChangeEvent, useMemo, useState } from 'react'

type ImportCollection =
  | 'attractions'
  | 'cultural-groups'
  | 'events'
  | 'guide-unified'

type GuideResource =
  | 'categories'
  | 'services'
  | 'transport'
  | 'sources'
  | 'alerts'

type ImportAction = 'preview' | 'import'
type ImportStatus = 'ready' | 'duplicate' | 'invalid'

interface ImportRecord {
  title?: string
  slug?: string
  [key: string]: unknown
}

interface GuideUnifiedPayload {
  categories: ImportRecord[]
  services: ImportRecord[]
  transport: ImportRecord[]
  sources: ImportRecord[]
  alerts: ImportRecord[]
}

interface ImportItem {
  collection?: string
  resource?: string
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
  collection?: string
  resource?: string
  summary?: ImportSummary
  items?: ImportItem[]
  imported?: number
  skipped?: number
  message?: string
  error?: string
  auditWarning?: boolean
  resources?: Record<string, ImportSummary>
}

const COLLECTION_GROUPS: {
  title: string
  options: {
    value: ImportCollection
    label: string
    description: string
  }[]
}[] = [
  {
    title: 'Conteúdo do portal',
    options: [
      {
        value: 'attractions',
        label: 'Atrativos turísticos',
        description: 'Pontos turísticos, ilhas, praias e patrimônio.'
      },
      {
        value: 'cultural-groups',
        label: 'Grupos culturais',
        description: 'Grupos, coletivos e manifestações culturais.'
      },
      {
        value: 'events',
        label: 'Eventos',
        description: 'Festas populares, eventos culturais e religiosos.'
      }
    ]
  },
  {
    title: 'Guia do Morador',
    options: [
      {
        value: 'guide-unified',
        label: 'Importação unificada do Guia',
        description:
          'Um único JSON para importar categorias, serviços, transportes, fontes e avisos.'
      }
    ]
  }
]

const RESOURCE_LABELS: Record<GuideResource, string> = {
  categories: 'Categorias',
  services: 'Serviços e oportunidades',
  transport: 'Transportes',
  sources: 'Fontes e canais',
  alerts: 'Avisos'
}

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

const EMPTY_GUIDE: GuideUnifiedPayload = {
  categories: [],
  services: [],
  transport: [],
  sources: [],
  alerts: []
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value)
  )
}

function isRecordArray(value: unknown): value is ImportRecord[] {
  return (
    Array.isArray(value) &&
    value.every(item => isObject(item))
  )
}

function parseGuideJson(value: unknown): GuideUnifiedPayload {
  if (!isObject(value)) {
    throw new Error(
      'O JSON unificado do Guia precisa ser um objeto com as listas categories, services, transport, sources e alerts.'
    )
  }

  const resources: GuideResource[] = [
    'categories',
    'services',
    'transport',
    'sources',
    'alerts'
  ]

  const result = { ...EMPTY_GUIDE }

  for (const resource of resources) {
    const records = value[resource]

    if (records === undefined) continue

    if (!isRecordArray(records)) {
      throw new Error(
        `A propriedade "${resource}" precisa ser um array de objetos JSON.`
      )
    }

    result[resource] = records
  }

  const total = resources.reduce(
    (sum, resource) => sum + result[resource].length,
    0
  )

  if (total === 0) {
    throw new Error(
      'O arquivo não contém registros em nenhuma das cinco listas do Guia.'
    )
  }

  return result
}

export default function ImportacaoPage() {
  const [collection, setCollection] =
    useState<ImportCollection>('attractions')

  const [records, setRecords] = useState<ImportRecord[]>([])
  const [guideData, setGuideData] =
    useState<GuideUnifiedPayload | null>(null)

  const [fileName, setFileName] = useState('')
  const [summary, setSummary] = useState<ImportSummary | null>(null)
  const [items, setItems] = useState<ImportItem[]>([])
  const [resourceSummaries, setResourceSummaries] =
    useState<Record<string, ImportSummary> | null>(null)

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [completed, setCompleted] = useState(false)

  const selectedOption = useMemo(
    () =>
      COLLECTION_GROUPS.flatMap(group => group.options).find(
        option => option.value === collection
      ),
    [collection]
  )

  const totalRecords =
    collection === 'guide-unified'
      ? guideData
        ? Object.values(guideData).reduce(
            (total, list) => total + list.length,
            0
          )
        : 0
      : records.length

  const canImport = Boolean(
    totalRecords > 0 &&
      summary &&
      summary.ready > 0 &&
      !loading &&
      !completed
  )

  function resetResults() {
    setSummary(null)
    setItems([])
    setResourceSummaries(null)
    setMessage('')
    setError('')
    setCompleted(false)
  }

  function handleCollectionChange(value: ImportCollection) {
    setCollection(value)
    setRecords([])
    setGuideData(null)
    setFileName('')
    resetResults()
  }

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]

    if (!file) return

    resetResults()
    setRecords([])
    setGuideData(null)
    setFileName(file.name)

    try {
      const content = await file.text()
      const parsed: unknown = JSON.parse(content)

      if (collection === 'guide-unified') {
        const parsedGuide = parseGuideJson(parsed)
        setGuideData(parsedGuide)

        const total = Object.values(parsedGuide).reduce(
          (sum, list) => sum + list.length,
          0
        )

        setMessage(
          `${total} registros carregados em ${Object.values(parsedGuide).filter(list => list.length > 0).length} grupos do Guia. Gere a prévia antes de importar.`
        )
      } else {
        if (!isRecordArray(parsed)) {
          throw new Error(
            'O JSON precisa ser um array de objetos, começando com [ e terminando com ].'
          )
        }

        if (parsed.length === 0) {
          throw new Error('O arquivo JSON está vazio.')
        }

        setRecords(parsed)
        setMessage(
          `${parsed.length} registros carregados. Gere a prévia antes de importar.`
        )
      }
    } catch (fileError) {
      setFileName('')
      setGuideData(null)
      setRecords([])
      setError(
        fileError instanceof Error
          ? fileError.message
          : 'Não foi possível ler o arquivo JSON.'
      )
    }

    event.target.value = ''
  }

  async function executeImport(action: ImportAction) {
    if (totalRecords === 0) {
      setError('Selecione um arquivo JSON antes de continuar.')
      return
    }

    if (action === 'import' && (!summary || summary.ready === 0)) {
      setError('Gere uma prévia válida antes de importar.')
      return
    }

    setLoading(true)
    setError('')
    setMessage('')

    try {
      const payload =
        collection === 'guide-unified'
          ? {
              action,
              resource: 'unified',
              guide: guideData
            }
          : {
              action,
              collection,
              records
            }

      const response = await fetch('/api/admin/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const result = (await response.json()) as ImportResponse

      if (!response.ok || !result.success) {
        setSummary(result.summary ?? null)
        setItems(result.items ?? [])
        setResourceSummaries(result.resources ?? null)

        throw new Error(
          result.error ?? 'Não foi possível concluir a operação.'
        )
      }

      setSummary(result.summary ?? null)
      setItems(result.items ?? [])
      setResourceSummaries(result.resources ?? null)

      if (action === 'preview') {
        setCompleted(false)
        setMessage(
          'Prévia concluída. Confira os registros e importe somente os válidos.'
        )
        return
      }

      setCompleted(true)
      setMessage(
        result.message ??
          `${result.imported ?? 0} registros importados com sucesso.`
      )

      if (result.auditWarning) {
        setMessage(
          `${result.message ?? 'Importação concluída.'} Atenção: houve falha ao registrar um ou mais eventos de auditoria.`
        )
      }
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

  function removeFile() {
    setRecords([])
    setGuideData(null)
    setFileName('')
    resetResults()
  }

  return (
    <main className='min-w-0 space-y-6 p-4 md:p-6'>
      <header className='space-y-2'>
        <div className='flex flex-wrap items-center gap-2'>
          <h1 className='text-2xl font-bold text-base-content'>
            Importação de conteúdo
          </h1>
          <span className='badge badge-neutral'>Administração</span>
        </div>

        <p className='max-w-3xl text-sm leading-6 text-base-content/70'>
          Importe dados em lote para o portal. Selecione o tipo de conteúdo,
          carregue um arquivo JSON e confira a prévia antes de gravar os
          registros no Firestore.
        </p>
      </header>

      <div className='grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.7fr)]'>
        <section className='card min-w-0 border border-base-300 bg-base-100 shadow-sm'>
          <div className='card-body min-w-0 gap-5'>
            <div>
              <h2 className='card-title text-lg'>1. Tipo de conteúdo</h2>
              <p className='mt-1 text-sm text-base-content/60'>
                Os conteúdos tradicionais continuam sendo importados
                individualmente. O Guia aceita um único JSON com todas as
                categorias de conteúdo.
              </p>
            </div>

            {COLLECTION_GROUPS.map(group => (
              <fieldset key={group.title} className='min-w-0 space-y-3'>
                <legend className='mb-2 text-sm font-semibold text-base-content/70'>
                  {group.title}
                </legend>

                <div className='grid min-w-0 gap-3'>
                  {group.options.map(option => (
                    <label
                      key={option.value}
                      className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                        collection === option.value
                          ? 'border-primary bg-primary/5'
                          : 'border-base-300 hover:bg-base-200/50'
                      }`}
                    >
                      <input
                        type='radio'
                        name='import-collection'
                        className='radio radio-primary mt-1 shrink-0'
                        value={option.value}
                        checked={collection === option.value}
                        onChange={() =>
                          handleCollectionChange(option.value)
                        }
                        disabled={loading}
                      />

                      <span className='min-w-0'>
                        <span className='block font-semibold'>
                          {option.label}
                        </span>
                        <span className='mt-1 block text-sm text-base-content/60'>
                          {option.description}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}

            <div className='divider my-0' />

            <div className='min-w-0 space-y-3'>
              <div>
                <h2 className='card-title text-lg'>2. Arquivo JSON</h2>
                <p className='mt-1 text-sm text-base-content/60'>
                  {collection === 'guide-unified'
                    ? 'Selecione o JSON unificado com as listas categories, services, transport, sources e alerts.'
                    : 'Selecione um arquivo contendo um array de registros compatíveis com a coleção escolhida.'}
                </p>
              </div>

              <label
                htmlFor='import-json'
                className='flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-base-300 bg-base-200/30 p-5 text-center transition-colors hover:border-primary hover:bg-primary/5'
              >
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
                <div className='flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-base-200 p-3'>
                  <div className='min-w-0'>
                    <p className='truncate text-sm font-medium'>
                      {fileName}
                    </p>
                    <p className='text-xs text-base-content/60'>
                      {totalRecords} registros carregados
                    </p>
                  </div>

                  <button
                    type='button'
                    className='btn btn-ghost btn-sm'
                    onClick={removeFile}
                    disabled={loading}
                  >
                    Remover
                  </button>
                </div>
              )}

              {collection === 'guide-unified' && guideData && (
                <div className='grid grid-cols-2 gap-2 sm:grid-cols-3'>
                  {(Object.keys(RESOURCE_LABELS) as GuideResource[]).map(
                    resource => (
                      <div
                        key={resource}
                        className='rounded-lg border border-base-300 bg-base-200/40 p-3'
                      >
                        <p className='text-xs text-base-content/60'>
                          {RESOURCE_LABELS[resource]}
                        </p>
                        <p className='text-xl font-bold'>
                          {guideData[resource].length}
                        </p>
                      </div>
                    )
                  )}
                </div>
              )}
            </div>

            <div className='divider my-0' />

            <div>
              <h2 className='card-title text-lg'>3. Processamento</h2>
              <p className='mt-1 text-sm text-base-content/60'>
                A prévia verifica os registros antes da gravação. A importação
                só deve ser executada depois da conferência.
              </p>

              <div className='mt-4 flex flex-wrap gap-2'>
                <button
                  type='button'
                  className='btn btn-outline btn-primary'
                  onClick={() => void executeImport('preview')}
                  disabled={totalRecords === 0 || loading}
                >
                  {loading && (
                    <span className='loading loading-spinner loading-sm' />
                  )}
                  Gerar prévia
                </button>

                <button
                  type='button'
                  className='btn btn-primary'
                  onClick={() => void executeImport('import')}
                  disabled={!canImport}
                >
                  {loading && (
                    <span className='loading loading-spinner loading-sm' />
                  )}
                  Importar registros válidos
                </button>
              </div>

              {!summary && totalRecords > 0 && (
                <p className='mt-3 text-xs text-warning'>
                  Gere a prévia para verificar duplicidades e registros
                  inválidos antes de importar.
                </p>
              )}

              {completed && (
                <p className='mt-3 text-xs text-success'>
                  Esta operação foi concluída. Remova o arquivo para iniciar
                  outra importação.
                </p>
              )}
            </div>
          </div>
        </section>

        <aside className='min-w-0 space-y-4'>
          <section className='card border border-base-300 bg-base-100 shadow-sm'>
            <div className='card-body'>
              <h2 className='card-title text-lg'>Resumo da operação</h2>
              <p className='text-sm text-base-content/60'>
                {selectedOption?.label}
              </p>

              {summary ? (
                <>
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

                  {resourceSummaries && (
                    <div className='mt-4 space-y-2'>
                      <h3 className='text-sm font-semibold'>
                        Resultado por grupo
                      </h3>
                      {Object.entries(resourceSummaries).map(
                        ([resource, resourceSummary]) => (
                          <div
                            key={resource}
                            className='flex items-center justify-between gap-2 rounded-lg bg-base-200/60 p-3 text-sm'
                          >
                            <span className='font-medium'>
                              {RESOURCE_LABELS[resource as GuideResource] ??
                                resource}
                            </span>
                            <span className='text-base-content/60'>
                              {resourceSummary.ready} prontos ·{' '}
                              {resourceSummary.duplicates} duplicados ·{' '}
                              {resourceSummary.invalid} inválidos
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </>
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
                <li>Os registros importados entram como rascunho.</li>
                <li>Slugs já existentes não devem ser importados novamente.</li>
                <li>Registros inválidos são ignorados.</li>
                <li>Campos de auditoria são gerados pelo servidor.</li>
                <li>O ID do documento é gerado pelo Firestore.</li>
                <li>Somente as coleções correspondentes são alteradas.</li>
                <li>
                  No Guia, as categorias são processadas antes dos serviços
                  que dependem delas.
                </li>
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
        <section className='card min-w-0 border border-base-300 bg-base-100 shadow-sm'>
          <div className='card-body min-w-0 gap-4'>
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
                    {collection === 'guide-unified' && <th>Grupo</th>}
                    <th>Registro</th>
                    <th>Slug</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr
                      key={`${item.resource ?? item.collection ?? 'record'}-${item.slug}-${index}`}
                    >
                      {collection === 'guide-unified' && (
                        <td className='whitespace-nowrap text-xs'>
                          {RESOURCE_LABELS[item.resource as GuideResource] ??
                            item.resource ??
                            '—'}
                        </td>
                      )}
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
                          className={`badge ${STATUS_CLASSES[item.status]}`}
                        >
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