
'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'

import {
  ImagePlus,
  Pencil,
  Trash2,
  Plus,
  X,
  Save,
  LoaderCircle,
  MapPin,
  Globe,
  Image as ImageIcon,
  Map,
  CalendarDays,
  Eye,
} from 'lucide-react'

import type {
  Attraction,
  AttractionCategory,
  VisitingStatus,
} from '@/types/attraction'

import type {
  MediaAsset,
  ContentStatus,
} from '@/types/content'

type AttractionForm = {
  title: string
  slug: string
  description: string
  excerpt: string
  category: AttractionCategory
  coverImage: MediaAsset | null
  location: {
    address: string
    neighborhood: string
    latitude: string
    longitude: string
  }
  howToGetThere: string
  visitingInformation: string
  visitingStatus: VisitingStatus
  recommendedDuration: string
  accessibilityInformation: string
  contactInformation: string
  status: ContentStatus
  featured: boolean
  featuredOrder: number
}

const EMPTY_FORM: AttractionForm = {
  title: '',
  slug: '',
  description: '',
  excerpt: '',
  category: 'other',
  coverImage: null,
  location: {
    address: '',
    neighborhood: '',
    latitude: '',
    longitude: '',
  },
  howToGetThere: '',
  visitingInformation: '',
  visitingStatus: 'unconfirmed',
  recommendedDuration: '',
  accessibilityInformation: '',
  contactInformation: '',
  status: 'draft',
  featured: false,
  featuredOrder: 0,
}

const CATEGORY_LABELS: Record<AttractionCategory, string> = {
  island: 'Ilhas',
  beach: 'Praias',
  historical: 'Patrimônio histórico',
  religious: 'Patrimônio religioso',
  nature: 'Natureza',
  viewpoint: 'Mirantes e paisagens',
  experience: 'Experiências',
  other: 'Outros',
}

const VISITING_LABELS: Record<VisitingStatus, string> = {
  open: 'Aberto à visitação',
  restricted: 'Visitação restrita',
  appointment: 'Mediante agendamento',
  unconfirmed: 'Informação não confirmada',
}

const STATUS_LABELS: Record<ContentStatus, string> = {
  draft: 'Rascunho',
  published: 'Publicado',
  archived: 'Arquivado',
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
  hint,
  required,
  children,
}: {
  label: string
  hint?: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <fieldset className="fieldset w-full min-w-0">
      <legend className="fieldset-legend text-sm font-semibold">
        {label}
        {required && <span className="text-error">*</span>}
      </legend>

      {children}

      {hint && (
        <p className="label text-xs text-base-content/60">
          {hint}
        </p>
      )}
    </fieldset>
  )
}

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: ReactNode
  title: string
  description: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-box bg-primary/10 text-primary">
        {icon}
      </div>

      <div className="min-w-0">
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-base-content/60">
          {description}
        </p>
      </div>
    </div>
  )
}

export default function AttractionManager() {
  const [items, setItems] = useState<Attraction[]>([])
  const [form, setForm] = useState<AttractionForm>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadItems = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/admin/attractions', {
        cache: 'no-store',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao carregar atrativos.')
      }

      setItems(data.attractions ?? [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os atrativos.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadItems()
  }, [loadItems])

  function clearForm() {
    setForm(EMPTY_FORM)
    setSelectedFile(null)
    setEditingId(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  function resetForm() {
    clearForm()
    setError('')
    setSuccess('')
  }

  function updateForm<K extends keyof AttractionForm>(
    key: K,
    value: AttractionForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  function updateLocation(
    key: keyof AttractionForm['location'],
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      location: {
        ...current.location,
        [key]: value,
      },
    }))
  }

  function startEditing(item: Attraction) {
    setEditingId(item.id)
    setSelectedFile(null)
    setError('')
    setSuccess('')

    setForm({
      title: item.title,
      slug: item.slug,
      description: item.description,
      excerpt: item.excerpt,
      category: item.category,
      coverImage: item.coverImage,
      location: {
        address: item.location?.address ?? '',
        neighborhood: item.location?.neighborhood ?? '',
        latitude: item.location?.latitude?.toString() ?? '',
        longitude: item.location?.longitude?.toString() ?? '',
      },
      howToGetThere: item.howToGetThere ?? '',
      visitingInformation: item.visitingInformation ?? '',
      visitingStatus: item.visitingStatus,
      recommendedDuration: item.recommendedDuration ?? '',
      accessibilityInformation: item.accessibilityInformation ?? '',
      contactInformation: item.contactInformation ?? '',
      status: item.status,
      featured: item.featured,
      featuredOrder: item.featuredOrder,
    })

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  async function uploadImage(file: File): Promise<MediaAsset> {
    const formData = new FormData()
    formData.append('file', file)

    setUploading(true)

    try {
      const response = await fetch('/api/admin/banners/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao enviar imagem.')
      }

      return {
        ...data.image,
        alt: form.title.trim(),
      } as MediaAsset
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.excerpt.trim()
    ) {
      setError('Preencha título, descrição e resumo.')
      return
    }

    if (!form.coverImage && !selectedFile) {
      setError('Selecione uma imagem de capa.')
      return
    }

    setSaving(true)

    let uploadedFileId: string | null = null
    let documentSaved = false

    try {
      let coverImage = form.coverImage

      if (selectedFile) {
        coverImage = await uploadImage(selectedFile)
        uploadedFileId = coverImage.fileId
      }

      if (!coverImage) {
        throw new Error('A imagem de capa não foi informada.')
      }

      const payload = {
        ...form,
        slug: slugify(form.slug || form.title),
        coverImage: {
          ...coverImage,
          alt: form.title.trim(),
        },
        location: {
          address: form.location.address.trim(),
          neighborhood: form.location.neighborhood.trim(),
          latitude: form.location.latitude
            ? Number(form.location.latitude)
            : undefined,
          longitude: form.location.longitude
            ? Number(form.location.longitude)
            : undefined,
        },
        featuredOrder: Number(form.featuredOrder) || 0,
      }

      const response = await fetch(
        editingId
          ? `/api/admin/attractions/${editingId}`
          : '/api/admin/attractions',
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível salvar o atrativo.')
      }

      documentSaved = true

      clearForm()
      setSuccess(
        editingId
          ? 'Atrativo atualizado com sucesso.'
          : 'Atrativo cadastrado com sucesso.',
      )

      await loadItems()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar o atrativo.',
      )
    } finally {
      if (uploadedFileId && !documentSaved) {
        try {
          await fetch('/api/admin/banners/upload', {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              fileId: uploadedFileId,
            }),
          })
        } catch (cleanupError) {
          console.error(
            'Erro ao limpar imagem temporária:',
            cleanupError,
          )
        }
      }

      setSaving(false)
    }
  }

  async function handleDelete(item: Attraction) {
    if (!window.confirm(`Deseja excluir "${item.title}"?`)) {
      return
    }

    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `/api/admin/attractions/${item.id}`,
        {
          method: 'DELETE',
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível excluir o atrativo.')
      }

      if (editingId === item.id) {
        clearForm()
      }

      setSuccess('Atrativo excluído com sucesso.')
      await loadItems()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível excluir o atrativo.',
      )
    }
  }

  function handleNewAttraction() {
    resetForm()

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      {/* Ações e mensagens */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          className="btn btn-primary w-full sm:w-auto"
          onClick={handleNewAttraction}
        >
          <Plus size={18} />
          Novo atrativo
        </button>
      </div>

      {(error || success) && (
        <div
          role="alert"
          className={`alert ${
            error ? 'alert-error' : 'alert-success'
          }`}
        >
          <span className="min-w-0 flex-1 break-words">
            {error || success}
          </span>

          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square"
            onClick={() => {
              setError('')
              setSuccess('')
            }}
            aria-label="Fechar mensagem"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Formulário */}
      <section className="card w-full border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body gap-6 p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold">
                  {editingId ? 'Editar atrativo' : 'Novo atrativo'}
                </h2>

                {editingId && (
                  <span className="badge badge-warning">
                    Editando
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-base-content/60">
                Preencha as informações para apresentar este local no portal.
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                className="btn btn-ghost btn-sm w-full sm:w-auto"
                onClick={resetForm}
              >
                <X size={16} />
                Cancelar edição
              </button>
            )}
          </div>

          <div className="divider my-0" />

          <form
            onSubmit={handleSubmit}
            className="flex min-w-0 flex-col gap-8"
          >
            {/* Informações gerais */}
            <section className="space-y-5">
              <SectionHeading
                icon={<Globe size={20} />}
                title="Informações gerais"
                description="Nome, endereço da página e apresentação do atrativo."
              />

              <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Nome do atrativo" required>
                  <input
                    type="text"
                    className="input input-bordered w-full"
                    value={form.title}
                    onChange={(event) => {
                      const title = event.target.value

                      setForm((current) => ({
                        ...current,
                        title,
                        slug: editingId
                          ? current.slug
                          : slugify(title),
                      }))
                    }}
                    placeholder="Ex.: Ilha de Cajaíba"
                    required
                  />
                </Field>

                <Field
                  label="Endereço da página (slug)"
                  required
                  hint="Será utilizado na URL pública do atrativo."
                >
                  <input
                    type="text"
                    className="input input-bordered w-full"
                    value={form.slug}
                    onChange={(event) =>
                      updateForm('slug', slugify(event.target.value))
                    }
                    placeholder="ilha-de-cajaiba"
                    required
                  />
                </Field>
              </div>

              <Field
                label="Resumo"
                required
                hint={`${form.excerpt.length}/240 caracteres. Utilizado nos cards e listagens.`}
              >
                <textarea
                  className="textarea textarea-bordered min-h-24 w-full"
                  value={form.excerpt}
                  onChange={(event) =>
                    updateForm('excerpt', event.target.value)
                  }
                  maxLength={240}
                  placeholder="Apresente o atrativo em poucas frases."
                  required
                />
              </Field>

              <Field
                label="Descrição completa"
                required
                hint="Apresente a história, características e importância do local."
              >
                <textarea
                  className="textarea textarea-bordered min-h-40 w-full"
                  value={form.description}
                  onChange={(event) =>
                    updateForm('description', event.target.value)
                  }
                  placeholder="Conte a história e apresente o atrativo..."
                  required
                />
              </Field>

              <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Categoria">
                  <select
                    className="select select-bordered w-full"
                    value={form.category}
                    onChange={(event) =>
                      updateForm(
                        'category',
                        event.target.value as AttractionCategory,
                      )
                    }
                  >
                    {Object.entries(CATEGORY_LABELS).map(
                      ([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ),
                    )}
                  </select>
                </Field>

                <Field label="Situação de visitação">
                  <select
                    className="select select-bordered w-full"
                    value={form.visitingStatus}
                    onChange={(event) =>
                      updateForm(
                        'visitingStatus',
                        event.target.value as VisitingStatus,
                      )
                    }
                  >
                    {Object.entries(VISITING_LABELS).map(
                      ([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ),
                    )}
                  </select>
                </Field>
              </div>
            </section>

            <div className="divider my-0" />

            {/* Imagem */}
            <section className="space-y-5">
              <SectionHeading
                icon={<ImageIcon size={20} />}
                title="Imagem de capa"
                description="Escolha a imagem principal que representará o atrativo."
              />

              {form.coverImage && (
                <div className="card w-full max-w-xl overflow-hidden border border-base-300 bg-base-200">
                  <figure className="aspect-video w-full">
                    <img
                      src={form.coverImage.url}
                      alt={form.coverImage.alt}
                      className="h-full w-full object-cover"
                    />
                  </figure>

                  <div className="card-body flex-row items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        Imagem atual
                      </p>
                      <p className="text-xs text-base-content/60">
                        Você pode manter ou substituir esta imagem.
                      </p>
                    </div>

                    <button
                      type="button"
                      className="btn btn-error btn-outline btn-sm shrink-0"
                      onClick={() => {
                        updateForm('coverImage', null)
                      }}
                    >
                      <X size={15} />
                      Remover
                    </button>
                  </div>
                </div>
              )}

              <Field
                label="Selecionar imagem"
                required={!form.coverImage}
                hint="Formatos aceitos: JPG, PNG e WebP."
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="file-input file-input-bordered w-full"
                  onChange={(event) =>
                    setSelectedFile(
                      event.target.files?.[0] ?? null,
                    )
                  }
                />
              </Field>

              {selectedFile && (
                <div className="alert alert-info">
                  <ImagePlus size={18} />
                  <span className="min-w-0 break-all text-sm">
                    Arquivo selecionado: {selectedFile.name}
                  </span>
                </div>
              )}
            </section>

            <div className="divider my-0" />

            {/* Localização */}
            <section className="space-y-5">
              <SectionHeading
                icon={<Map size={20} />}
                title="Localização"
                description="Referências geográficas para ajudar o visitante a encontrar o local."
              />

              <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Endereço ou referência">
                  <input
                    type="text"
                    className="input input-bordered w-full"
                    value={form.location.address}
                    onChange={(event) =>
                      updateLocation('address', event.target.value)
                    }
                    placeholder="Endereço ou ponto de referência"
                  />
                </Field>

                <Field label="Bairro ou localidade">
                  <input
                    type="text"
                    className="input input-bordered w-full"
                    value={form.location.neighborhood}
                    onChange={(event) =>
                      updateLocation('neighborhood', event.target.value)
                    }
                    placeholder="Ex.: Monte Recôncavo"
                  />
                </Field>

                <Field label="Latitude">
                  <input
                    type="number"
                    step="any"
                    className="input input-bordered w-full"
                    value={form.location.latitude}
                    onChange={(event) =>
                      updateLocation('latitude', event.target.value)
                    }
                    placeholder="-12.627..."
                  />
                </Field>

                <Field label="Longitude">
                  <input
                    type="number"
                    step="any"
                    className="input input-bordered w-full"
                    value={form.location.longitude}
                    onChange={(event) =>
                      updateLocation('longitude', event.target.value)
                    }
                    placeholder="-38.678..."
                  />
                </Field>
              </div>
            </section>

            <div className="divider my-0" />

            {/* Informações para visitantes */}
            <section className="space-y-5">
              <SectionHeading
                icon={<MapPin size={20} />}
                title="Informações para visitantes"
                description="Orientações práticas para planejar a visita."
              />

              <Field label="Como chegar">
                <textarea
                  className="textarea textarea-bordered min-h-28 w-full"
                  value={form.howToGetThere}
                  onChange={(event) =>
                    updateForm('howToGetThere', event.target.value)
                  }
                  placeholder="Descreva como chegar ao local..."
                />
              </Field>

              <Field label="Informações de visitação">
                <textarea
                  className="textarea textarea-bordered min-h-28 w-full"
                  value={form.visitingInformation}
                  onChange={(event) =>
                    updateForm(
                      'visitingInformation',
                      event.target.value,
                    )
                  }
                  placeholder="Horários, regras, custos, necessidade de agendamento..."
                />
              </Field>

              <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Duração recomendada">
                  <input
                    type="text"
                    className="input input-bordered w-full"
                    value={form.recommendedDuration}
                    onChange={(event) =>
                      updateForm(
                        'recommendedDuration',
                        event.target.value,
                      )
                    }
                    placeholder="Ex.: 2 a 3 horas"
                  />
                </Field>

                <Field label="Contato">
                  <input
                    type="text"
                    className="input input-bordered w-full"
                    value={form.contactInformation}
                    onChange={(event) =>
                      updateForm(
                        'contactInformation',
                        event.target.value,
                      )
                    }
                    placeholder="Telefone, e-mail ou responsável"
                  />
                </Field>
              </div>

              <Field label="Acessibilidade">
                <textarea
                  className="textarea textarea-bordered min-h-24 w-full"
                  value={form.accessibilityInformation}
                  onChange={(event) =>
                    updateForm(
                      'accessibilityInformation',
                      event.target.value,
                    )
                  }
                  placeholder="Informe condições de acessibilidade, limitações e recursos disponíveis..."
                />
              </Field>
            </section>

            <div className="divider my-0" />

            {/* Publicação */}
            <section className="space-y-5">
              <SectionHeading
                icon={<CalendarDays size={20} />}
                title="Publicação"
                description="Controle a visibilidade e o destaque do atrativo no portal."
              />

              <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Status de publicação">
                  <select
                    className="select select-bordered w-full"
                    value={form.status}
                    onChange={(event) =>
                      updateForm(
                        'status',
                        event.target.value as ContentStatus,
                      )
                    }
                  >
                    <option value="draft">Rascunho</option>
                    <option value="published">Publicado</option>
                    <option value="archived">Arquivado</option>
                  </select>
                </Field>

                <Field label="Ordem de destaque">
                  <input
                    type="number"
                    min="0"
                    className="input input-bordered w-full"
                    value={form.featuredOrder}
                    onChange={(event) =>
                      updateForm(
                        'featuredOrder',
                        Number(event.target.value),
                      )
                    }
                  />
                </Field>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-box border border-base-300 p-4">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary mt-0.5"
                  checked={form.featured}
                  onChange={(event) =>
                    updateForm('featured', event.target.checked)
                  }
                />

                <span className="min-w-0">
                  <span className="block font-medium">
                    Destacar na página inicial
                  </span>
                  <span className="mt-1 block text-sm text-base-content/60">
                    Permite que este atrativo apareça entre os destaques da página inicial.
                  </span>
                </span>
              </label>
            </section>

            {/* Ações */}
            <div className="flex flex-col-reverse gap-3 border-t border-base-300 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                className="btn btn-ghost w-full sm:w-auto"
                onClick={resetForm}
                disabled={saving || uploading}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="btn btn-primary w-full sm:w-auto"
                disabled={saving || uploading}
              >
                {saving || uploading ? (
                  <LoaderCircle
                    className="animate-spin"
                    size={18}
                  />
                ) : (
                  <Save size={18} />
                )}

                {uploading
                  ? 'Enviando imagem...'
                  : saving
                    ? 'Salvando...'
                    : editingId
                      ? 'Salvar alterações'
                      : 'Cadastrar atrativo'}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Listagem */}
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">
              Atrativos cadastrados
            </h2>
            <p className="text-sm text-base-content/60">
              Gerencie os locais disponíveis no cadastro.
            </p>
          </div>

          <span className="badge badge-neutral badge-lg">
            {items.length} registros
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : items.length === 0 ? (
          <div className="card border border-dashed border-base-300 bg-base-100">
            <div className="card-body items-center py-12 text-center">
              <ImagePlus
                size={36}
                className="text-base-content/40"
              />

              <h3 className="card-title">
                Nenhum atrativo cadastrado
              </h3>

              <p className="text-sm text-base-content/60">
                Utilize o formulário acima para adicionar o primeiro atrativo.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="card min-w-0 overflow-hidden border border-base-300 bg-base-100 shadow-sm"
              >
                <figure className="aspect-video w-full bg-base-200">
                  <img
                    src={item.coverImage.url}
                    alt={item.coverImage.alt}
                    className="h-full w-full object-cover"
                  />
                </figure>

                <div className="card-body gap-3 p-4 sm:p-5">
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`badge ${
                        item.status === 'published'
                          ? 'badge-success'
                          : item.status === 'archived'
                            ? 'badge-error'
                            : 'badge-ghost'
                      }`}
                    >
                      {STATUS_LABELS[item.status]}
                    </span>

                    {item.featured && (
                      <span className="badge badge-primary">
                        Destaque
                      </span>
                    )}
                  </div>

                  <h3 className="card-title break-words">
                    {item.title}
                  </h3>

                  <p className="text-sm text-base-content/60">
                    {CATEGORY_LABELS[item.category]}
                  </p>

                  {item.location?.neighborhood && (
                    <p className="flex items-center gap-2 text-sm text-base-content/60">
                      <MapPin
                        size={15}
                        className="shrink-0"
                      />
                      <span className="break-words">
                        {item.location.neighborhood}
                      </span>
                    </p>
                  )}

                  <div className="card-actions mt-2 flex-col gap-2 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm w-full sm:w-auto"
                      onClick={() => startEditing(item)}
                    >
                      <Pencil size={15} />
                      Editar
                    </button>

                    <button
                      type="button"
                      className="btn btn-error btn-outline btn-sm w-full sm:w-auto"
                      onClick={() => void handleDelete(item)}
                    >
                      <Trash2 size={15} />
                      Excluir
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
