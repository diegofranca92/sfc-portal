'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react'

import {
  AlertTriangle,
  Bus,
  Check,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  Layers3,
  Pencil,
  Plus,
  Search,
  Trash2,
  X
} from 'lucide-react'

import type {
  GuideRecord,
  GuideResource
} from '@/types/resident-guide'

const TABS: {
  id: GuideResource
  label: string
  description: string
  icon: typeof Layers3
}[] = [
  {
    id: 'categories',
    label: 'Categorias',
    description: 'Organização do Guia',
    icon: Layers3
  },
  {
    id: 'services',
    label: 'Serviços',
    description: 'Emprego, saúde e utilidades',
    icon: FileText
  },
  {
    id: 'transport',
    label: 'Transportes',
    description: 'Linhas e operadores',
    icon: Bus
  },
  {
    id: 'sources',
    label: 'Fontes e canais',
    description: 'Notícias e informação',
    icon: Globe
  },
  {
    id: 'alerts',
    label: 'Avisos',
    description: 'Comunicados importantes',
    icon: AlertTriangle
  }
]

const EMPTY_FORM: Record<string, string | boolean> = {
  title: '',
  slug: '',
  description: '',
  status: 'draft',
  featured: false,
  order: '0',
  color: '',
  icon: '',
  type: '',
  institution: '',
  address: '',
  phone: '',
  whatsapp: '',
  website: '',
  applicationUrl: '',
  neighborhood: '',
  openingHours: '',
  sourceUrl: '',
  checkedAt: '',
  categoryId: '',
  operator: '',
  serviceType: '',
  origin: '',
  destination: '',
  scheduleUrl: '',
  information: '',
  sourceType: '',
  instagram: '',
  facebook: '',
  youtube: '',
  coverage: '',
  severity: 'info',
  startsAt: '',
  endsAt: ''
}

function inputValue(
  record: GuideRecord,
  key: string
) {
  const value = record[key]

  if (typeof value === 'boolean') return value

  return value == null ? '' : String(value)
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text'
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
}) {
  return (
    <label className='form-control min-w-0'>
      <span className='label'>
        <span className='label-text font-medium'>
          {label}
        </span>
      </span>

      <input
        type={type}
        className='input input-bordered w-full min-w-0'
        value={value}
        placeholder={placeholder}
        onChange={event =>
          onChange(event.target.value)
        }
      />
    </label>
  )
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  return (
    <label className='form-control min-w-0'>
      <span className='label'>
        <span className='label-text font-medium'>
          {label}
        </span>
      </span>

      <textarea
        className='textarea textarea-bordered min-h-24 w-full'
        value={value}
        placeholder={placeholder}
        onChange={event =>
          onChange(event.target.value)
        }
      />
    </label>
  )
}

export default function GuideManager() {
  const [resource, setResource] =
    useState<GuideResource>('categories')

  const [records, setRecords] =
    useState<GuideRecord[]>([])

  const [categories, setCategories] =
    useState<GuideRecord[]>([])

  const [form, setForm] =
    useState<Record<string, string | boolean>>(
      EMPTY_FORM
    )

  const [editingId, setEditingId] =
    useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const activeTab = TABS.find(
    tab => tab.id === resource
  )!

  const setField = (
    key: string,
    value: string | boolean
  ) => {
    setForm(current => ({
      ...current,
      [key]: value
    }))
  }

  const loadRecords = useCallback(
    async (selected: GuideResource) => {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `/api/admin/guide/${selected}`,
          { cache: 'no-store' }
        )

        const result = await response.json()

        if (!response.ok) {
          throw new Error(
            result.error ?? 'Erro ao carregar registros.'
          )
        }

        setRecords(result.records ?? [])
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar os registros.'
        )
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const loadCategories = useCallback(async () => {
    try {
      const response = await fetch(
        '/api/admin/guide/categories',
        { cache: 'no-store' }
      )

      if (!response.ok) return

      const result = await response.json()

      setCategories(result.records ?? [])
    } catch {
      setCategories([])
    }
  }, [])

  useEffect(() => {
    void loadRecords(resource)
  }, [resource, loadRecords])

  useEffect(() => {
    void loadCategories()
  }, [loadCategories])

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return records

    return records.filter(record =>
      [
        record.title,
        record.description,
        record.slug,
        record.categoryName
      ]
        .filter(Boolean)
        .some(value =>
          String(value).toLowerCase().includes(query)
        )
    )
  }, [records, search])

  function resetForm() {
    setForm({ ...EMPTY_FORM })
    setEditingId(null)
  }

  function startEditing(record: GuideRecord) {
    const next = { ...EMPTY_FORM }

    Object.keys(next).forEach(key => {
      next[key] = inputValue(record, key)
    })

    setForm(next)
    setEditingId(record.id)

    document
      .getElementById('guide-editor')
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
  }

  async function saveRecord(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    const title = String(form.title ?? '').trim()

    if (title.length < 2) {
      setError('Informe um título válido.')
      setSaving(false)
      return
    }

    const payload = {
      ...form,
      title,
      slug: String(form.slug || slugify(title)),
      order: Number(form.order || 0)
    }

    try {
      const response = await fetch(
        editingId
          ? `/api/admin/guide/${resource}/${editingId}`
          : `/api/admin/guide/${resource}`,
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.error ?? 'Não foi possível salvar.'
        )
      }

      setSuccess(
        editingId
          ? 'Registro atualizado.'
          : 'Registro cadastrado.'
      )

      resetForm()

      await loadRecords(resource)

      if (resource === 'categories') {
        await loadCategories()
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao salvar registro.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function deleteRecord(record: GuideRecord) {
    const confirmed = window.confirm(
      `Deseja realmente excluir "${record.title}"?`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `/api/admin/guide/${resource}/${record.id}`,
        { method: 'DELETE' }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.error ?? 'Não foi possível excluir.'
        )
      }

      setSuccess('Registro excluído.')

      if (editingId === record.id) {
        resetForm()
      }

      await loadRecords(resource)

      if (resource === 'categories') {
        await loadCategories()
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao excluir registro.'
      )
    }
  }

  function changeResource(next: GuideResource) {
    setResource(next)
    setSearch('')
    setSuccess('')
    setError('')
    resetForm()
  }

  return (
    <div className='space-y-6'>
      <section className='rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6'>
        <div className='flex flex-col justify-between gap-4 md:flex-row md:items-center'>
          <div>
            <div className='flex items-center gap-2 text-sm font-medium text-primary'>
              <Layers3 size={17} />
              Guia do Morador
            </div>

            <h1 className='mt-2 text-2xl font-bold tracking-tight'>
              Gerenciamento de conteúdo
            </h1>

            <p className='mt-2 max-w-2xl text-sm leading-6 text-base-content/60'>
              Organize serviços, oportunidades, transportes,
              fontes de informação e avisos publicados no portal.
            </p>
          </div>

          <div className='flex items-center gap-2 rounded-xl bg-primary/5 px-4 py-3 text-primary'>
            <Layers3 size={20} />
            <div>
              <p className='text-xs font-medium opacity-70'>
                Registros nesta área
              </p>
              <p className='text-xl font-bold'>
                {records.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className='grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5'>
        {TABS.map(tab => {
          const Icon = tab.icon
          const active = resource === tab.id

          return (
            <button
              key={tab.id}
              type='button'
              onClick={() => changeResource(tab.id)}
              className={[
                'rounded-2xl border p-4 text-left transition',
                active
                  ? 'border-primary bg-primary text-primary-content shadow-sm'
                  : 'border-base-300 bg-base-100 hover:border-primary/40'
              ].join(' ')}>
              <div className='flex items-center justify-between'>
                <Icon size={21} />
                {active && <Check size={17} />}
              </div>

              <p className='mt-4 font-semibold'>
                {tab.label}
              </p>

              <p
                className={[
                  'mt-1 text-xs',
                  active
                    ? 'text-primary-content/70'
                    : 'text-base-content/55'
                ].join(' ')}>
                {tab.description}
              </p>
            </button>
          )
        })}
      </section>

      {error && (
        <div className='alert alert-error text-sm'>
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className='alert alert-success text-sm'>
          <Check size={18} />
          <span>{success}</span>
        </div>
      )}

      <section
        id='guide-editor'
        className='card border border-base-300 bg-base-100 shadow-sm'>
        <div className='card-body gap-5 p-5 sm:p-6'>
          <div className='flex items-center justify-between gap-3'>
            <div>
              <h2 className='text-lg font-bold'>
                {editingId
                  ? 'Editar registro'
                  : `Novo registro — ${activeTab.label}`}
              </h2>

              <p className='mt-1 text-sm text-base-content/60'>
                Preencha as informações e escolha se deseja
                salvar como rascunho ou publicar.
              </p>
            </div>

            {editingId && (
              <button
                type='button'
                className='btn btn-ghost btn-sm'
                onClick={resetForm}>
                <X size={16} />
                Cancelar
              </button>
            )}
          </div>

          <form
            onSubmit={saveRecord}
            className='space-y-5'>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              <Field
                label='Título'
                value={String(form.title)}
                onChange={value => {
                  setField('title', value)

                  if (!editingId) {
                    setField('slug', slugify(value))
                  }
                }}
                placeholder='Ex.: Oportunidades de emprego'
              />

              <Field
                label='Slug'
                value={String(form.slug)}
                onChange={value =>
                  setField('slug', slugify(value))
                }
                placeholder='oportunidades-de-emprego'
              />
            </div>

            <TextAreaField
              label='Descrição'
              value={String(form.description)}
              onChange={value =>
                setField('description', value)
              }
              placeholder='Explique o que o morador encontrará nesta informação.'
            />

            {resource !== 'categories' && (
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                <label className='form-control min-w-0'>
                  <span className='label'>
                    <span className='label-text font-medium'>
                      Categoria
                    </span>
                  </span>

                  <select
                    className='select select-bordered w-full'
                    value={String(form.categoryId)}
                    onChange={event =>
                      setField(
                        'categoryId',
                        event.target.value
                      )
                    }>
                    <option value=''>
                      Sem categoria
                    </option>

                    {categories.map(category => (
                      <option
                        key={category.id}
                        value={category.id}>
                        {category.title}
                      </option>
                    ))}
                  </select>
                </label>

                <Field
                  label='Ordem de exibição'
                  type='number'
                  value={String(form.order)}
                  onChange={value =>
                    setField('order', value)
                  }
                />
              </div>
            )}

            {resource === 'categories' && (
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                <Field
                  label='Cor (opcional)'
                  value={String(form.color)}
                  onChange={value =>
                    setField('color', value)
                  }
                  placeholder='#173f38'
                />

                <Field
                  label='Ícone Lucide (opcional)'
                  value={String(form.icon)}
                  onChange={value =>
                    setField('icon', value)
                  }
                  placeholder='briefcase-business'
                />
              </div>
            )}

            {resource === 'services' && (
              <>
                <div className='divider text-xs'>
                  Informações do serviço
                </div>

                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  <Field
                    label='Tipo de serviço'
                    value={String(form.type)}
                    onChange={value =>
                      setField('type', value)
                    }
                    placeholder='Emprego, saúde, curso...'
                  />

                  <Field
                    label='Instituição'
                    value={String(form.institution)}
                    onChange={value =>
                      setField('institution', value)
                    }
                  />

                  <Field
                    label='Endereço'
                    value={String(form.address)}
                    onChange={value =>
                      setField('address', value)
                    }
                  />

                  <Field
                    label='Bairro'
                    value={String(form.neighborhood)}
                    onChange={value =>
                      setField('neighborhood', value)
                    }
                  />

                  <Field
                    label='Telefone'
                    value={String(form.phone)}
                    onChange={value =>
                      setField('phone', value)
                    }
                  />

                  <Field
                    label='WhatsApp'
                    value={String(form.whatsapp)}
                    onChange={value =>
                      setField('whatsapp', value)
                    }
                  />

                  <Field
                    label='Site'
                    value={String(form.website)}
                    onChange={value =>
                      setField('website', value)
                    }
                  />

                  <Field
                    label='Página de inscrição ou candidatura'
                    value={String(form.applicationUrl)}
                    onChange={value =>
                      setField('applicationUrl', value)
                    }
                  />

                  <Field
                    label='Horário de atendimento'
                    value={String(form.openingHours)}
                    onChange={value =>
                      setField('openingHours', value)
                    }
                  />

                  <Field
                    label='Fonte da informação'
                    value={String(form.sourceUrl)}
                    onChange={value =>
                      setField('sourceUrl', value)
                    }
                  />
                </div>
              </>
            )}

            {resource === 'transport' && (
              <>
                <div className='divider text-xs'>
                  Informações de transporte
                </div>

                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  <Field
                    label='Operador'
                    value={String(form.operator)}
                    onChange={value =>
                      setField('operator', value)
                    }
                  />

                  <Field
                    label='Tipo de transporte'
                    value={String(form.serviceType)}
                    onChange={value =>
                      setField('serviceType', value)
                    }
                    placeholder='Municipal, metropolitano...'
                  />

                  <Field
                    label='Origem'
                    value={String(form.origin)}
                    onChange={value =>
                      setField('origin', value)
                    }
                  />

                  <Field
                    label='Destino'
                    value={String(form.destination)}
                    onChange={value =>
                      setField('destination', value)
                    }
                  />

                  <Field
                    label='Endereço ou guichê'
                    value={String(form.address)}
                    onChange={value =>
                      setField('address', value)
                    }
                  />

                  <Field
                    label='Telefone'
                    value={String(form.phone)}
                    onChange={value =>
                      setField('phone', value)
                    }
                  />

                  <Field
                    label='Site do operador'
                    value={String(form.website)}
                    onChange={value =>
                      setField('website', value)
                    }
                  />

                  <Field
                    label='Consulta de horários e linhas'
                    value={String(form.scheduleUrl)}
                    onChange={value =>
                      setField('scheduleUrl', value)
                    }
                  />

                  <Field
                    label='Fonte da informação'
                    value={String(form.sourceUrl)}
                    onChange={value =>
                      setField('sourceUrl', value)
                    }
                  />
                </div>

                <TextAreaField
                  label='Orientações'
                  value={String(form.information)}
                  onChange={value =>
                    setField('information', value)
                  }
                  placeholder='Informações úteis para o passageiro.'
                />
              </>
            )}

            {resource === 'sources' && (
              <>
                <div className='divider text-xs'>
                  Canais e fontes de informação
                </div>

                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  <Field
                    label='Tipo de canal'
                    value={String(form.sourceType)}
                    onChange={value =>
                      setField('sourceType', value)
                    }
                    placeholder='Portal, jornal, rádio, rede social...'
                  />

                  <Field
                    label='Área de cobertura'
                    value={String(form.coverage)}
                    onChange={value =>
                      setField('coverage', value)
                    }
                    placeholder='São Francisco do Conde e região'
                  />

                  <Field
                    label='Site'
                    value={String(form.website)}
                    onChange={value =>
                      setField('website', value)
                    }
                  />

                  <Field
                    label='Instagram'
                    value={String(form.instagram)}
                    onChange={value =>
                      setField('instagram', value)
                    }
                  />

                  <Field
                    label='Facebook'
                    value={String(form.facebook)}
                    onChange={value =>
                      setField('facebook', value)
                    }
                  />

                  <Field
                    label='YouTube'
                    value={String(form.youtube)}
                    onChange={value =>
                      setField('youtube', value)
                    }
                  />

                  <Field
                    label='WhatsApp'
                    value={String(form.whatsapp)}
                    onChange={value =>
                      setField('whatsapp', value)
                    }
                  />

                  <Field
                    label='Fonte ou referência'
                    value={String(form.sourceUrl)}
                    onChange={value =>
                      setField('sourceUrl', value)
                    }
                  />
                </div>
              </>
            )}

            {resource === 'alerts' && (
              <>
                <div className='divider text-xs'>
                  Configuração do aviso
                </div>

                <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                  <label className='form-control'>
                    <span className='label'>
                      <span className='label-text font-medium'>
                        Gravidade
                      </span>
                    </span>

                    <select
                      className='select select-bordered w-full'
                      value={String(form.severity)}
                      onChange={event =>
                        setField(
                          'severity',
                          event.target.value
                        )
                      }>
                      <option value='info'>Informativo</option>
                      <option value='warning'>Atenção</option>
                      <option value='critical'>Crítico</option>
                    </select>
                  </label>

                  <Field
                    label='Início da exibição'
                    type='datetime-local'
                    value={String(form.startsAt)}
                    onChange={value =>
                      setField('startsAt', value)
                    }
                  />

                  <Field
                    label='Fim da exibição'
                    type='datetime-local'
                    value={String(form.endsAt)}
                    onChange={value =>
                      setField('endsAt', value)
                    }
                  />
                </div>
              </>
            )}

            <div className='divider text-xs'>
              Publicação
            </div>

            <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
              <div className='flex flex-wrap items-center gap-4'>
                <label className='label cursor-pointer gap-2'>
                  <input
                    type='checkbox'
                    className='checkbox checkbox-primary checkbox-sm'
                    checked={form.featured === true}
                    onChange={event =>
                      setField(
                        'featured',
                        event.target.checked
                      )
                    }
                  />

                  <span className='label-text'>
                    Destacar conteúdo
                  </span>
                </label>

                <label className='form-control'>
                  <select
                    className='select select-bordered select-sm'
                    value={String(form.status)}
                    onChange={event =>
                      setField('status', event.target.value)
                    }>
                    <option value='draft'>Rascunho</option>
                    <option value='published'>Publicado</option>
                    <option value='archived'>Arquivado</option>
                  </select>
                </label>

                <Field
                  label='Ordem'
                  type='number'
                  value={String(form.order)}
                  onChange={value =>
                    setField('order', value)
                  }
                />
              </div>

              <button
                type='submit'
                className='btn btn-primary gap-2'
                disabled={saving}>
                {saving ? (
                  <span className='loading loading-spinner loading-sm' />
                ) : (
                  <Check size={17} />
                )}

                {saving
                  ? 'Salvando...'
                  : editingId
                    ? 'Salvar alterações'
                    : 'Cadastrar registro'}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className='card border border-base-300 bg-base-100 shadow-sm'>
        <div className='card-body gap-4 p-5 sm:p-6'>
          <div className='flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
            <div>
              <h2 className='text-lg font-bold'>
                {activeTab.label} cadastrados
              </h2>

              <p className='mt-1 text-sm text-base-content/60'>
                Gerencie os registros desta área.
              </p>
            </div>

            <label className='input input-bordered flex w-full items-center gap-2 sm:max-w-xs'>
              <Search size={17} className='opacity-50' />

              <input
                type='search'
                className='grow'
                placeholder='Buscar registros...'
                value={search}
                onChange={event =>
                  setSearch(event.target.value)
                }
              />
            </label>
          </div>

          {loading ? (
            <div className='flex justify-center py-12'>
              <span className='loading loading-spinner loading-lg text-primary' />
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className='rounded-xl border border-dashed border-base-300 px-5 py-12 text-center'>
              <Layers3
                size={30}
                className='mx-auto text-base-content/30'
              />

              <h3 className='mt-3 font-semibold'>
                Nenhum registro encontrado
              </h3>

              <p className='mt-1 text-sm text-base-content/55'>
                Cadastre o primeiro conteúdo desta área.
              </p>
            </div>
          ) : (
            <div className='space-y-3'>
              {filteredRecords.map(record => (
                <article
                  key={record.id}
                  className='flex flex-col gap-3 rounded-xl border border-base-300 p-4 sm:flex-row sm:items-center sm:justify-between'>
                  <div className='min-w-0 flex-1'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <h3 className='font-semibold'>
                        {record.title}
                      </h3>

                      <span
                        className={[
                          'badge badge-sm',
                          record.status === 'published'
                            ? 'badge-success'
                            : record.status === 'archived'
                              ? 'badge-ghost'
                              : 'badge-warning'
                        ].join(' ')}>
                        {record.status === 'published'
                          ? 'Publicado'
                          : record.status === 'archived'
                            ? 'Arquivado'
                            : 'Rascunho'}
                      </span>

                      {record.featured && (
                        <span className='badge badge-sm badge-primary badge-outline'>
                          Destaque
                        </span>
                      )}
                    </div>

                    <p className='mt-1 line-clamp-2 text-sm text-base-content/60'>
                      {record.description ||
                        'Sem descrição cadastrada.'}
                    </p>

                    <p className='mt-2 text-xs text-base-content/40'>
                      /{record.slug}
                    </p>
                  </div>

                  <div className='flex shrink-0 items-center gap-2'>
                    <button
                      type='button'
                      className='btn btn-ghost btn-sm'
                      onClick={() => startEditing(record)}>
                      <Pencil size={15} />
                      Editar
                    </button>

                    <button
                      type='button'
                      className='btn btn-ghost btn-square btn-sm text-error'
                      onClick={() =>
                        void deleteRecord(record)
                      }
                      aria-label={`Excluir ${record.title}`}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}