'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent
} from 'react'

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ImagePlus,
  Images,
  LoaderCircle,
  MapPin,
  Pencil,
  Plus,
  Save,
  Star,
  Trash2,
  X
} from 'lucide-react'

import type { MediaAsset } from '@/types/content'
import type { EventOccurrence, PortalEvent } from '@/types/event'

interface EventForm {
  title: string
  slug: string
  excerpt: string
  description: string
  category: string
  status: 'draft' | 'published' | 'archived'
  featured: boolean
  featuredOrder: number
  organizer: string
  organizationContact: string
  registrationUrl: string
  ticketInformation: string
  accessibilityInformation: string
  occurrences: EventOccurrence[]
}

type ImageItem = {
  key: string
  asset?: MediaAsset
  file?: File
  preview: string
}

const EMPTY_FORM: EventForm = {
  title: '',
  slug: '',
  excerpt: '',
  description: '',
  category: '',
  status: 'draft',
  featured: false,
  featuredOrder: 0,
  organizer: '',
  organizationContact: '',
  registrationUrl: '',
  ticketInformation: '',
  accessibilityInformation: '',
  occurrences: []
}

const CATEGORIES = [
  'Festa popular',
  'Festival',
  'Música',
  'Cultura',
  'Religioso',
  'Esportivo',
  'Formação',
  'Institucional',
  'Outros'
]

const inputClass = 'input input-bordered w-full min-w-0 max-w-full'

const selectClass = 'select select-bordered w-full min-w-0 max-w-full'

const textareaClass = 'textarea textarea-bordered w-full min-w-0 max-w-full'

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function toLocalInput(value?: string) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const offset = date.getTimezoneOffset() * 60000

  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function toIso(value?: string) {
  if (!value) return ''

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

function createOccurrence(): EventOccurrence {
  return {
    id: crypto.randomUUID(),
    startsAt: '',
    endsAt: '',
    location: '',
    address: '',
    latitude: undefined,
    longitude: undefined,
    status: 'scheduled',
    notes: ''
  }
}

function createImageKey() {
  return crypto.randomUUID()
}

export function EventManager() {
  const [events, setEvents] = useState<PortalEvent[]>([])
  const [form, setForm] = useState<EventForm>(EMPTY_FORM)
  const [images, setImages] = useState<ImageItem[]>([])
  const [coverKey, setCoverKey] = useState<string | null>(null)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [previewIndex, setPreviewIndex] = useState<number | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const imagesRef = useRef<ImageItem[]>([])

  const isEditing = Boolean(editingId)

  const updateImages = useCallback(
    (updater: (current: ImageItem[]) => ImageItem[]) => {
      setImages(current => {
        const next = updater(current)
        imagesRef.current = next
        return next
      })
    },
    []
  )

  const revokePreview = useCallback((image: ImageItem) => {
    if (image.file && image.preview.startsWith('blob:')) {
      URL.revokeObjectURL(image.preview)
    }
  }, [])

  const clearImages = useCallback(() => {
    imagesRef.current.forEach(revokePreview)
    imagesRef.current = []
    setImages([])
    setCoverKey(null)
    setPreviewIndex(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [revokePreview])

  const loadEvents = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/admin/events', {
        cache: 'no-store'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível carregar os eventos.')
      }

      setEvents(data.events ?? [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os eventos.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadEvents()

    return () => {
      imagesRef.current.forEach(revokePreview)
    }
  }, [loadEvents, revokePreview])

  useEffect(() => {
    if (previewIndex === null) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setPreviewIndex(null)
      }

      if (event.key === 'ArrowRight') {
        setPreviewIndex(current =>
          current === null ? null : (current + 1) % imagesRef.current.length
        )
      }

      if (event.key === 'ArrowLeft') {
        setPreviewIndex(current =>
          current === null
            ? null
            : (current - 1 + imagesRef.current.length) %
              imagesRef.current.length
        )
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [previewIndex])

  function update<K extends keyof EventForm>(key: K, value: EventForm[K]) {
    setForm(current => ({
      ...current,
      [key]: value
    }))
  }

  function resetForm() {
    clearImages()
    setForm(EMPTY_FORM)
    setEditingId(null)
    setError('')
    setSuccess('')
  }

  function editEvent(event: PortalEvent) {
    clearImages()

    const eventImages: ImageItem[] = []

    if (event.coverImage) {
      eventImages.push({
        key: createImageKey(),
        asset: event.coverImage,
        preview: event.coverImage.url
      })
    }

    ;(event.gallery ?? []).forEach(asset => {
      eventImages.push({
        key: createImageKey(),
        asset,
        preview: asset.url
      })
    })

    imagesRef.current = eventImages
    setImages(eventImages)
    setCoverKey(eventImages[0]?.key ?? null)

    setForm({
      title: event.title ?? '',
      slug: event.slug ?? '',
      excerpt: event.excerpt ?? '',
      description: event.description ?? '',
      category: event.category ?? '',
      status: event.status ?? 'draft',
      featured: Boolean(event.featured),
      featuredOrder: event.featuredOrder ?? 0,
      organizer: event.organizer ?? '',
      organizationContact: event.organizationContact ?? '',
      registrationUrl: event.registrationUrl ?? '',
      ticketInformation: event.ticketInformation ?? '',
      accessibilityInformation: event.accessibilityInformation ?? '',
      occurrences: (event.occurrences ?? []).map(occurrence => ({
        ...occurrence,
        startsAt: toLocalInput(occurrence.startsAt),
        endsAt: toLocalInput(occurrence.endsAt)
      }))
    })

    setEditingId(event.id)
    setError('')
    setSuccess('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  function handleImageSelection(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])

    if (files.length === 0) return

    const validFiles = files.filter(file => file.type.startsWith('image/'))

    if (validFiles.length !== files.length) {
      setError('Alguns arquivos foram ignorados porque não são imagens.')
    } else {
      setError('')
    }

    const newImages: ImageItem[] = validFiles.map(file => ({
      key: createImageKey(),
      file,
      preview: URL.createObjectURL(file)
    }))

    updateImages(current => {
      const next = [...current, ...newImages]

      if (!coverKey && current.length === 0 && next.length > 0) {
        setCoverKey(next[0].key)
      }

      return next
    })

    // Permite selecionar novamente o mesmo arquivo.
    event.target.value = ''
  }

  function removeImage(key: string) {
    const current = imagesRef.current
    const image = current.find(item => item.key === key)

    if (!image) return

    const removedIndex = current.findIndex(item => item.key === key)

    revokePreview(image)

    const next = current.filter(item => item.key !== key)

    updateImages(() => next)

    if (coverKey === key) {
      setCoverKey(next[0]?.key ?? null)
    }

    setPreviewIndex(currentIndex => {
      if (currentIndex === null) return null

      if (next.length === 0) return null

      if (removedIndex < currentIndex) {
        return currentIndex - 1
      }

      if (removedIndex === currentIndex) {
        return Math.min(currentIndex, next.length - 1)
      }

      return currentIndex
    })
  }

  function moveImage(index: number, direction: -1 | 1) {
    updateImages(current => {
      const targetIndex = index + direction

      if (targetIndex < 0 || targetIndex >= current.length) {
        return current
      }

      const next = [...current]

      ;[next[index], next[targetIndex]] = [next[targetIndex], next[index]]

      return next
    })
  }

  function updateOccurrence(
    id: string,
    field: keyof EventOccurrence,
    value: string
  ) {
    setForm(current => ({
      ...current,
      occurrences: current.occurrences.map(occurrence => {
        if (occurrence.id !== id) return occurrence

        if (field === 'latitude' || field === 'longitude') {
          return {
            ...occurrence,
            [field]: value.trim() ? Number(value) : undefined
          }
        }

        return {
          ...occurrence,
          [field]: value
        }
      })
    }))
  }

  function removeOccurrence(id: string) {
    setForm(current => ({
      ...current,
      occurrences: current.occurrences.filter(
        occurrence => occurrence.id !== id
      )
    }))
  }

  async function uploadImage(file: File): Promise<MediaAsset> {
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch('/api/admin/banners/upload', {
      method: 'POST',
      body: formData
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || `Erro ao enviar a imagem ${file.name}.`)
    }

    return data.image as MediaAsset
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!form.title.trim()) {
      setError('Informe o título do evento.')
      return
    }

    if (images.length === 0 || !coverKey) {
      setError('Adicione pelo menos uma imagem e escolha a capa.')
      return
    }

    const invalidOccurrence = form.occurrences.some(
      occurrence => !occurrence.startsAt || !occurrence.location.trim()
    )

    if (invalidOccurrence) {
      setError(
        'Preencha a data de início e o local de cada ocorrência cadastrada.'
      )
      return
    }

    setSaving(true)
    setUploading(true)

    try {
      const uploadedImages = new Map<string, MediaAsset>()

      for (const image of images) {
        if (image.asset) {
          uploadedImages.set(image.key, image.asset)
          continue
        }

        if (image.file) {
          const asset = await uploadImage(image.file)
          uploadedImages.set(image.key, asset)
        }
      }

      const coverImage = uploadedImages.get(coverKey)

      if (!coverImage) {
        throw new Error('Não foi possível identificar a imagem de capa.')
      }

      const gallery = images
        .filter(image => image.key !== coverKey)
        .map(image => uploadedImages.get(image.key))
        .filter((image): image is MediaAsset => Boolean(image))

      const occurrences = form.occurrences.map(occurrence => ({
        ...occurrence,
        startsAt: toIso(occurrence.startsAt),
        endsAt: toIso(occurrence.endsAt)
      }))

      const payload = {
        ...form,
        title: form.title.trim(),
        slug: slugify(form.slug || form.title),
        excerpt: form.excerpt.trim(),
        description: form.description.trim(),
        organizer: form.organizer.trim(),
        organizationContact: form.organizationContact.trim(),
        registrationUrl: form.registrationUrl.trim(),
        ticketInformation: form.ticketInformation.trim(),
        accessibilityInformation: form.accessibilityInformation.trim(),
        coverImage,
        gallery,
        occurrences
      }

      const response = await fetch(
        editingId ? `/api/admin/events/${editingId}` : '/api/admin/events',
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível salvar o evento.')
      }

      setSuccess(
        editingId
          ? 'Evento atualizado com sucesso.'
          : 'Evento cadastrado com sucesso.'
      )

      resetForm()
      await loadEvents()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível salvar o evento.'
      )
    } finally {
      setUploading(false)
      setSaving(false)
    }
  }

  async function deleteEvent(event: PortalEvent) {
    const confirmed = window.confirm(
      `Deseja realmente excluir o evento "${event.title}"?`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      const response = await fetch(`/api/admin/events/${event.id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível excluir o evento.')
      }

      if (editingId === event.id) {
        resetForm()
      }

      setSuccess('Evento excluído com sucesso.')
      await loadEvents()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível excluir o evento.'
      )
    }
  }

  const activePreview = previewIndex !== null ? images[previewIndex] : null

  return (
    <div className='mx-auto w-full max-w-7xl min-w-0 space-y-8'>
      <div className='flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='min-w-0'>
          <p className='mb-2 text-sm text-base-content/60'>
            Gerenciamento de conteúdo
          </p>

          <h1 className='text-3xl font-bold'>Eventos</h1>

          <p className='mt-2 text-sm text-base-content/60'>
            Cadastre eventos, programações, informações e imagens.
          </p>
        </div>

        <button
          type='button'
          className='btn btn-primary shrink-0'
          onClick={() => {
            resetForm()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}>
          <Plus size={18} />
          Novo evento
        </button>
      </div>

      {error && (
        <div className='alert alert-error min-w-0'>
          <span className='min-w-0 break-words'>{error}</span>
        </div>
      )}

      {success && (
        <div className='alert alert-success min-w-0'>
          <span className='min-w-0 break-words'>{success}</span>
        </div>
      )}

      <section className='card min-w-0 border border-base-300 bg-base-100'>
        <div className='card-body min-w-0 gap-6 p-4 sm:p-6'>
          <div className='flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
            <div className='min-w-0'>
              <h2 className='card-title'>
                {isEditing ? 'Editar evento' : 'Cadastrar evento'}
              </h2>

              <p className='text-sm text-base-content/60'>
                Preencha os dados e organize a galeria de imagens.
              </p>
            </div>

            {isEditing && (
              <button
                type='button'
                className='btn btn-ghost btn-sm shrink-0'
                onClick={resetForm}
                disabled={saving}>
                <X size={16} />
                Cancelar edição
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className='min-w-0 space-y-8'>
            <div className='space-y-5'>
              <div className='grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2'>
                <div className='form-control min-w-0'>
                  <label className='label' htmlFor='event-title'>
                    <span className='label-text font-medium'>Título *</span>
                  </label>

                  <input
                    id='event-title'
                    className={inputClass}
                    value={form.title}
                    onChange={event => {
                      const title = event.target.value

                      setForm(current => ({
                        ...current,
                        title,
                        slug: current.slug ? current.slug : slugify(title)
                      }))
                    }}
                    placeholder='Nome do evento'
                    required
                  />
                </div>

                <div className='form-control min-w-0'>
                  <label className='label' htmlFor='event-slug'>
                    <span className='label-text font-medium'>Slug</span>
                  </label>

                  <input
                    id='event-slug'
                    className={inputClass}
                    value={form.slug}
                    onChange={event =>
                      update('slug', slugify(event.target.value))
                    }
                    placeholder='nome-do-evento'
                  />
                </div>
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='event-excerpt'>
                  <span className='label-text font-medium'>Resumo</span>
                </label>

                <textarea
                  id='event-excerpt'
                  className={textareaClass}
                  rows={2}
                  value={form.excerpt}
                  onChange={event => update('excerpt', event.target.value)}
                  placeholder='Breve apresentação do evento...'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='event-description'>
                  <span className='label-text font-medium'>
                    Descrição completa
                  </span>
                </label>

                <textarea
                  id='event-description'
                  className={textareaClass}
                  rows={6}
                  value={form.description}
                  onChange={event => update('description', event.target.value)}
                  placeholder='Descreva o evento...'
                />
              </div>

              <div className='grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2'>
                <div className='form-control min-w-0'>
                  <label className='label' htmlFor='event-category'>
                    <span className='label-text font-medium'>Categoria</span>
                  </label>

                  <select
                    id='event-category'
                    className={selectClass}
                    value={form.category}
                    onChange={event => update('category', event.target.value)}>
                    <option value=''>Selecione uma categoria</option>

                    {CATEGORIES.map(category => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className='form-control min-w-0'>
                  <label className='label' htmlFor='event-status'>
                    <span className='label-text font-medium'>Status</span>
                  </label>

                  <select
                    id='event-status'
                    className={selectClass}
                    value={form.status}
                    onChange={event =>
                      update(
                        'status',
                        event.target.value as EventForm['status']
                      )
                    }>
                    <option value='draft'>Rascunho</option>
                    <option value='published'>Publicado</option>
                    <option value='archived'>Arquivado</option>
                  </select>
                </div>
              </div>

              <div className='grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2'>
                <div className='form-control min-w-0'>
                  <label className='label' htmlFor='event-organizer'>
                    <span className='label-text font-medium'>
                      Organização / responsável
                    </span>
                  </label>

                  <input
                    id='event-organizer'
                    className={inputClass}
                    value={form.organizer}
                    onChange={event => update('organizer', event.target.value)}
                  />
                </div>

                <div className='form-control min-w-0'>
                  <label className='label' htmlFor='event-contact'>
                    <span className='label-text font-medium'>
                      Contato da organização
                    </span>
                  </label>

                  <input
                    id='event-contact'
                    className={inputClass}
                    value={form.organizationContact}
                    onChange={event =>
                      update('organizationContact', event.target.value)
                    }
                    placeholder='Telefone, e-mail ou outro contato'
                  />
                </div>
              </div>

              <div className='grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2'>
                <div className='form-control min-w-0'>
                  <label className='label' htmlFor='event-registration'>
                    <span className='label-text font-medium'>
                      Link de inscrição
                    </span>
                  </label>

                  <input
                    id='event-registration'
                    type='url'
                    className={inputClass}
                    value={form.registrationUrl}
                    onChange={event =>
                      update('registrationUrl', event.target.value)
                    }
                    placeholder='https://...'
                  />
                </div>

                <div className='form-control min-w-0'>
                  <label className='label' htmlFor='event-ticket'>
                    <span className='label-text font-medium'>
                      Informações sobre ingressos
                    </span>
                  </label>

                  <input
                    id='event-ticket'
                    className={inputClass}
                    value={form.ticketInformation}
                    onChange={event =>
                      update('ticketInformation', event.target.value)
                    }
                    placeholder='Gratuito, valores, pontos de venda...'
                  />
                </div>
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='event-accessibility'>
                  <span className='label-text font-medium'>Acessibilidade</span>
                </label>

                <textarea
                  id='event-accessibility'
                  className={textareaClass}
                  rows={2}
                  value={form.accessibilityInformation}
                  onChange={event =>
                    update('accessibilityInformation', event.target.value)
                  }
                  placeholder='Informações sobre acessibilidade do evento...'
                />
              </div>

              <div className='flex flex-wrap items-center gap-6'>
                <label className='label cursor-pointer justify-start gap-3'>
                  <input
                    type='checkbox'
                    className='checkbox checkbox-primary'
                    checked={form.featured}
                    onChange={event => update('featured', event.target.checked)}
                  />

                  <span className='label-text font-medium'>
                    Evento em destaque
                  </span>
                </label>

                <div className='form-control w-full max-w-40'>
                  <label className='label' htmlFor='event-featured-order'>
                    <span className='label-text text-xs'>
                      Ordem do destaque
                    </span>
                  </label>

                  <input
                    id='event-featured-order'
                    type='number'
                    min={0}
                    className={inputClass}
                    value={form.featuredOrder}
                    onChange={event =>
                      update('featuredOrder', Number(event.target.value))
                    }
                  />
                </div>
              </div>
            </div>

            <div className='divider'>Programação e ocorrências</div>

            <div className='space-y-4'>
              <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
                <div>
                  <h3 className='font-semibold'>Datas e locais</h3>

                  <p className='text-sm text-base-content/60'>
                    Um evento pode ter uma ou várias ocorrências.
                  </p>
                </div>

                <button
                  type='button'
                  className='btn btn-outline btn-primary btn-sm'
                  onClick={() =>
                    update('occurrences', [
                      ...form.occurrences,
                      createOccurrence()
                    ])
                  }>
                  <Plus size={16} />
                  Adicionar ocorrência
                </button>
              </div>

              {form.occurrences.length === 0 && (
                <div className='rounded-xl border border-dashed border-base-300 px-4 py-8 text-center'>
                  <MapPin size={26} className='mx-auto text-base-content/40' />

                  <p className='mt-2 text-sm text-base-content/60'>
                    Nenhuma ocorrência cadastrada.
                  </p>
                </div>
              )}

              {form.occurrences.map((occurrence, index) => (
                <div
                  key={occurrence.id}
                  className='min-w-0 space-y-4 rounded-xl border border-base-300 p-4'>
                  <div className='flex items-center justify-between gap-3'>
                    <h4 className='font-semibold'>Ocorrência {index + 1}</h4>

                    <button
                      type='button'
                      className='btn btn-ghost btn-sm text-error'
                      onClick={() => removeOccurrence(occurrence.id)}
                      aria-label={`Remover ocorrência ${index + 1}`}>
                      <Trash2 size={16} />
                      Remover
                    </button>
                  </div>

                  <div className='grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2'>
                    <div className='form-control min-w-0'>
                      <label
                        className='label'
                        htmlFor={`occurrence-start-${occurrence.id}`}>
                        <span className='label-text font-medium'>Início *</span>
                      </label>

                      <input
                        id={`occurrence-start-${occurrence.id}`}
                        type='datetime-local'
                        className={inputClass}
                        value={occurrence.startsAt}
                        onChange={event =>
                          updateOccurrence(
                            occurrence.id,
                            'startsAt',
                            event.target.value
                          )
                        }
                        required
                      />
                    </div>

                    <div className='form-control min-w-0'>
                      <label
                        className='label'
                        htmlFor={`occurrence-end-${occurrence.id}`}>
                        <span className='label-text font-medium'>
                          Encerramento
                        </span>
                      </label>

                      <input
                        id={`occurrence-end-${occurrence.id}`}
                        type='datetime-local'
                        className={inputClass}
                        value={occurrence.endsAt ?? ''}
                        onChange={event =>
                          updateOccurrence(
                            occurrence.id,
                            'endsAt',
                            event.target.value
                          )
                        }
                      />
                    </div>
                  </div>

                  <div className='grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2'>
                    <div className='form-control min-w-0'>
                      <label
                        className='label'
                        htmlFor={`occurrence-location-${occurrence.id}`}>
                        <span className='label-text font-medium'>Local *</span>
                      </label>

                      <input
                        id={`occurrence-location-${occurrence.id}`}
                        className={inputClass}
                        value={occurrence.location}
                        onChange={event =>
                          updateOccurrence(
                            occurrence.id,
                            'location',
                            event.target.value
                          )
                        }
                        placeholder='Nome do espaço ou local'
                        required
                      />
                    </div>

                    <div className='form-control min-w-0'>
                      <label
                        className='label'
                        htmlFor={`occurrence-address-${occurrence.id}`}>
                        <span className='label-text font-medium'>Endereço</span>
                      </label>

                      <input
                        id={`occurrence-address-${occurrence.id}`}
                        className={inputClass}
                        value={occurrence.address ?? ''}
                        onChange={event =>
                          updateOccurrence(
                            occurrence.id,
                            'address',
                            event.target.value
                          )
                        }
                        placeholder='Endereço ou referência'
                      />
                    </div>
                  </div>

                  <div className='grid min-w-0 grid-cols-1 gap-4 md:grid-cols-3'>
                    <div className='form-control min-w-0'>
                      <label
                        className='label'
                        htmlFor={`occurrence-latitude-${occurrence.id}`}>
                        <span className='label-text font-medium'>Latitude</span>
                      </label>

                      <input
                        id={`occurrence-latitude-${occurrence.id}`}
                        type='number'
                        step='any'
                        className={inputClass}
                        value={occurrence.latitude ?? ''}
                        onChange={event =>
                          updateOccurrence(
                            occurrence.id,
                            'latitude',
                            event.target.value
                          )
                        }
                      />
                    </div>

                    <div className='form-control min-w-0'>
                      <label
                        className='label'
                        htmlFor={`occurrence-longitude-${occurrence.id}`}>
                        <span className='label-text font-medium'>
                          Longitude
                        </span>
                      </label>

                      <input
                        id={`occurrence-longitude-${occurrence.id}`}
                        type='number'
                        step='any'
                        className={inputClass}
                        value={occurrence.longitude ?? ''}
                        onChange={event =>
                          updateOccurrence(
                            occurrence.id,
                            'longitude',
                            event.target.value
                          )
                        }
                      />
                    </div>

                    <div className='form-control min-w-0'>
                      <label
                        className='label'
                        htmlFor={`occurrence-status-${occurrence.id}`}>
                        <span className='label-text font-medium'>Situação</span>
                      </label>

                      <select
                        id={`occurrence-status-${occurrence.id}`}
                        className={selectClass}
                        value={occurrence.status}
                        onChange={event =>
                          updateOccurrence(
                            occurrence.id,
                            'status',
                            event.target.value
                          )
                        }>
                        <option value='scheduled'>Programado</option>
                        <option value='postponed'>Adiado</option>
                        <option value='cancelled'>Cancelado</option>
                      </select>
                    </div>
                  </div>

                  <div className='form-control min-w-0'>
                    <label
                      className='label'
                      htmlFor={`occurrence-notes-${occurrence.id}`}>
                      <span className='label-text font-medium'>
                        Observações
                      </span>
                    </label>

                    <textarea
                      id={`occurrence-notes-${occurrence.id}`}
                      className={textareaClass}
                      rows={2}
                      value={occurrence.notes ?? ''}
                      onChange={event =>
                        updateOccurrence(
                          occurrence.id,
                          'notes',
                          event.target.value
                        )
                      }
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className='divider'>Galeria de imagens</div>

            <div className='min-w-0 space-y-4'>
              <div>
                <h3 className='font-semibold'>Imagens do evento</h3>

                <p className='mt-1 text-sm text-base-content/60'>
                  Selecione várias imagens. A primeira será definida como capa
                  automaticamente, mas você poderá escolher outra.
                </p>
              </div>

              <div className='rounded-xl border border-dashed border-base-300 p-4 sm:p-5'>
                <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
                  <div className='flex items-center gap-3'>
                    <div className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
                      <Images size={21} />
                    </div>

                    <div className='min-w-0'>
                      <p className='font-medium'>Adicionar imagens</p>

                      <p className='text-xs text-base-content/60'>
                        JPG, PNG ou WebP
                      </p>
                    </div>
                  </div>

                  <button
                    type='button'
                    className='btn btn-outline btn-primary btn-sm'
                    onClick={() => fileInputRef.current?.click()}>
                    <ImagePlus size={17} />
                    Selecionar imagens
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type='file'
                  accept='image/*'
                  multiple
                  className='hidden'
                  onChange={handleImageSelection}
                />

                <p className='mt-3 text-xs leading-5 text-base-content/60'>
                  As imagens serão enviadas ao ImageKit quando você salvar o
                  evento. Você pode visualizar, ampliar, reordenar e remover
                  imagens antes disso.
                </p>
              </div>

              {images.length > 0 && (
                <>
                  <div className='flex flex-wrap items-center justify-between gap-2'>
                    <p className='text-sm font-medium'>
                      {images.length}{' '}
                      {images.length === 1
                        ? 'imagem selecionada'
                        : 'imagens selecionadas'}
                    </p>

                    <button
                      type='button'
                      className='btn btn-ghost btn-xs text-error'
                      onClick={clearImages}
                      disabled={saving}>
                      Limpar galeria
                    </button>
                  </div>

                  <div className='grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'>
                    {images.map((image, index) => {
                      const isCover = coverKey === image.key

                      return (
                        <article
                          key={image.key}
                          className={`min-w-0 overflow-hidden rounded-xl border bg-base-100 ${
                            isCover
                              ? 'border-primary ring-1 ring-primary'
                              : 'border-base-300'
                          }`}>
                          <button
                            type='button'
                            className='group relative block aspect-[4/3] w-full overflow-hidden bg-base-200'
                            onClick={() => setPreviewIndex(index)}
                            aria-label={`Ampliar imagem ${index + 1}`}>
                            <img
                              src={image.preview}
                              alt={
                                image.asset?.alt ||
                                image.file?.name ||
                                `Imagem ${index + 1}`
                              }
                              className='size-full object-cover transition-transform duration-300 group-hover:scale-105'
                            />

                            <span className='absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/25 group-hover:opacity-100'>
                              <Images size={25} />
                            </span>

                            {isCover && (
                              <span className='badge badge-primary absolute left-2 top-2 gap-1'>
                                <Star size={11} />
                                Capa
                              </span>
                            )}
                          </button>

                          <div className='space-y-2 p-2'>
                            <p className='truncate text-xs text-base-content/60'>
                              {image.file?.name ||
                                image.asset?.caption ||
                                `Imagem ${index + 1}`}
                            </p>

                            <div className='flex flex-wrap items-center gap-1'>
                              <button
                                type='button'
                                className={`btn btn-xs ${
                                  isCover ? 'btn-primary' : 'btn-outline'
                                }`}
                                onClick={() => setCoverKey(image.key)}
                                disabled={isCover || saving}
                                title='Definir como capa'>
                                <Star size={12} />
                              </button>

                              <button
                                type='button'
                                className='btn btn-ghost btn-xs'
                                onClick={() => moveImage(index, -1)}
                                disabled={index === 0 || saving}
                                aria-label='Mover imagem para cima'>
                                <ArrowUp size={13} />
                              </button>

                              <button
                                type='button'
                                className='btn btn-ghost btn-xs'
                                onClick={() => moveImage(index, 1)}
                                disabled={index === images.length - 1 || saving}
                                aria-label='Mover imagem para baixo'>
                                <ArrowDown size={13} />
                              </button>

                              <button
                                type='button'
                                className='btn btn-ghost btn-xs text-error'
                                onClick={() => removeImage(image.key)}
                                disabled={saving}
                                aria-label='Remover imagem'>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </>
              )}

              {images.length === 0 && (
                <div className='rounded-xl border border-dashed border-base-300 px-4 py-10 text-center'>
                  <ImagePlus
                    size={30}
                    className='mx-auto text-base-content/40'
                  />

                  <p className='mt-3 text-sm text-base-content/60'>
                    Nenhuma imagem adicionada à galeria.
                  </p>
                </div>
              )}
            </div>

            <div className='flex flex-col-reverse gap-3 border-t border-base-300 pt-5 sm:flex-row sm:justify-end'>
              {isEditing && (
                <button
                  type='button'
                  className='btn btn-ghost'
                  onClick={resetForm}
                  disabled={saving}>
                  Cancelar
                </button>
              )}

              <button
                type='submit'
                className='btn btn-primary min-w-44'
                disabled={saving || uploading}>
                {saving ? (
                  <>
                    <LoaderCircle size={18} className='animate-spin' />
                    {uploading ? 'Enviando imagens...' : 'Salvando...'}
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    {isEditing ? 'Salvar alterações' : 'Cadastrar evento'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className='min-w-0 space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div>
            <h2 className='text-xl font-bold'>Eventos cadastrados</h2>

            <p className='text-sm text-base-content/60'>
              {events.length} {events.length === 1 ? 'evento' : 'eventos'}
            </p>
          </div>

          <button
            type='button'
            className='btn btn-ghost btn-sm'
            onClick={() => void loadEvents()}
            disabled={loading}>
            Atualizar
          </button>
        </div>

        {loading ? (
          <div className='flex justify-center py-16'>
            <span className='loading loading-spinner loading-lg text-primary' />
          </div>
        ) : events.length === 0 ? (
          <div className='card border border-base-300 bg-base-100'>
            <div className='card-body items-center py-12 text-center'>
              <CalendarDaysIcon />

              <h3 className='text-lg font-semibold'>
                Nenhum evento cadastrado
              </h3>

              <p className='text-sm text-base-content/60'>
                Cadastre o primeiro evento para começar.
              </p>
            </div>
          </div>
        ) : (
          <div className='space-y-3'>
            {events.map(event => (
              <article
                key={event.id}
                className='card min-w-0 overflow-hidden border border-base-300 bg-base-100'>
                <div className='card-body min-w-0 p-4'>
                  <div className='flex min-w-0 flex-col gap-4 sm:flex-row'>
                    {event.coverImage && (
                      <img
                        src={event.coverImage.url}
                        alt={event.coverImage.alt || event.title}
                        className='aspect-video w-full rounded-lg bg-base-200 object-cover sm:w-48'
                      />
                    )}

                    <div className='min-w-0 flex-1'>
                      <div className='mb-2 flex flex-wrap items-center gap-2'>
                        <span
                          className={`badge ${
                            event.status === 'published'
                              ? 'badge-success'
                              : event.status === 'archived'
                                ? 'badge-ghost'
                                : 'badge-warning'
                          }`}>
                          {event.status === 'published'
                            ? 'Publicado'
                            : event.status === 'archived'
                              ? 'Arquivado'
                              : 'Rascunho'}
                        </span>

                        {event.category && (
                          <span className='badge badge-outline'>
                            {event.category}
                          </span>
                        )}

                        {event.featured && (
                          <span className='badge badge-primary gap-1'>
                            <Star size={11} />
                            Destaque
                          </span>
                        )}
                      </div>

                      <h3 className='break-words text-lg font-bold'>
                        {event.title}
                      </h3>

                      {event.excerpt && (
                        <p className='mt-1 line-clamp-2 text-sm text-base-content/60'>
                          {event.excerpt}
                        </p>
                      )}

                      <p className='mt-2 text-xs text-base-content/50'>
                        {(event.gallery?.length ?? 0) + 1}{' '}
                        {(event.gallery?.length ?? 0) === 0
                          ? 'imagem'
                          : 'imagens'}
                        {' · '}
                        {event.occurrences?.length ?? 0}{' '}
                        {(event.occurrences?.length ?? 0) === 1
                          ? 'ocorrência'
                          : 'ocorrências'}
                      </p>
                    </div>

                    <div className='flex shrink-0 gap-2 sm:flex-col sm:justify-center'>
                      <button
                        type='button'
                        className='btn btn-sm btn-outline'
                        onClick={() => editEvent(event)}>
                        <Pencil size={15} />
                        Editar
                      </button>

                      <button
                        type='button'
                        className='btn btn-sm btn-error btn-outline'
                        onClick={() => void deleteEvent(event)}>
                        <Trash2 size={15} />
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {activePreview && previewIndex !== null && (
        <div
          className='fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-4'
          role='dialog'
          aria-modal='true'
          aria-label='Visualização da imagem'
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setPreviewIndex(null)
            }
          }}>
          <button
            type='button'
            onClick={() => setPreviewIndex(null)}
            className='absolute right-4 top-4 z-10 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20'
            aria-label='Fechar visualização'>
            <X size={24} />
          </button>

          {images.length > 1 && (
            <>
              <button
                type='button'
                onClick={() =>
                  setPreviewIndex(
                    (previewIndex - 1 + images.length) % images.length
                  )
                }
                className='absolute left-3 z-10 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-6'
                aria-label='Imagem anterior'>
                <ArrowLeft size={23} />
              </button>

              <button
                type='button'
                onClick={() =>
                  setPreviewIndex((previewIndex + 1) % images.length)
                }
                className='absolute right-3 z-10 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-6'
                aria-label='Próxima imagem'>
                <ArrowRight size={23} />
              </button>
            </>
          )}

          <div className='flex max-h-full max-w-full flex-col items-center'>
            <img
              src={activePreview.preview}
              alt={
                activePreview.asset?.alt ||
                activePreview.file?.name ||
                `Imagem ${previewIndex + 1}`
              }
              className='max-h-[82vh] max-w-full rounded-lg object-contain'
            />

            <p className='mt-4 text-center text-sm text-white/70'>
              Imagem {previewIndex + 1} de {images.length}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function CalendarDaysIcon() {
  return (
    <div className='flex size-12 items-center justify-center rounded-full bg-base-200 text-base-content/50'>
      <Images size={24} />
    </div>
  )
}
