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

import type {
  Attraction,
  AttractionCategory,
  VisitingStatus
} from '@/types/attraction'

import type { ContentStatus, MediaAsset } from '@/types/content'

type AttractionForm = {
  title: string
  slug: string
  description: string
  excerpt: string
  category: AttractionCategory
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

type ImageItem = {
  key: string
  asset?: MediaAsset
  file?: File
  preview: string
}

const EMPTY_FORM: AttractionForm = {
  title: '',
  slug: '',
  description: '',
  excerpt: '',
  category: 'other',
  location: {
    address: '',
    neighborhood: '',
    latitude: '',
    longitude: ''
  },
  howToGetThere: '',
  visitingInformation: '',
  visitingStatus: 'unconfirmed',
  recommendedDuration: '',
  accessibilityInformation: '',
  contactInformation: '',
  status: 'draft',
  featured: false,
  featuredOrder: 0
}

const CATEGORY_LABELS: Record<AttractionCategory, string> = {
  island: 'Ilhas',
  beach: 'Praias',
  historical: 'Patrimônio histórico',
  religious: 'Patrimônio religioso',
  nature: 'Natureza',
  viewpoint: 'Mirantes e paisagens',
  experience: 'Experiências',
  other: 'Outros'
}

const VISITING_LABELS: Record<VisitingStatus, string> = {
  open: 'Aberto à visitação',
  restricted: 'Visitação restrita',
  appointment: 'Mediante agendamento',
  unconfirmed: 'Informação não confirmada'
}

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
    .replace(/^-|-$/g, '')
}

function createImageKey() {
  return `image-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function revokePreview(image: ImageItem) {
  if (image.file && image.preview.startsWith('blob:')) {
    URL.revokeObjectURL(image.preview)
  }
}

export default function AttractionManager() {
  const [items, setItems] = useState<Attraction[]>([])
  const [form, setForm] = useState<AttractionForm>(EMPTY_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [images, setImages] = useState<ImageItem[]>([])
  const [coverKey, setCoverKey] = useState<string | null>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fileInputRef = useRef<HTMLInputElement>(null)
  const imagesRef = useRef<ImageItem[]>([])

  const isEditing = Boolean(editingId)

  useEffect(() => {
    imagesRef.current = images
  }, [images])

  const loadItems = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/admin/attractions', {
        cache: 'no-store'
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
          : 'Não foi possível carregar os atrativos.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadItems()
  }, [loadItems])

  useEffect(() => {
    return () => {
      imagesRef.current.forEach(revokePreview)
    }
  }, [])

  function clearImages() {
    imagesRef.current.forEach(revokePreview)
    imagesRef.current = []

    setImages([])
    setCoverKey(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  function resetForm() {
    clearImages()
    setForm(EMPTY_FORM)
    setEditingId(null)
    setError('')
    setSuccess('')
  }

  function updateForm<K extends keyof AttractionForm>(
    key: K,
    value: AttractionForm[K]
  ) {
    setForm(current => ({
      ...current,
      [key]: value
    }))
  }

  function updateLocation(
    key: keyof AttractionForm['location'],
    value: string
  ) {
    setForm(current => ({
      ...current,
      location: {
        ...current.location,
        [key]: value
      }
    }))
  }

  function startEditing(item: Attraction) {
    clearImages()

    const existingImages: ImageItem[] = []

    if (item.coverImage?.url) {
      existingImages.push({
        key: createImageKey(),
        asset: item.coverImage,
        preview: item.coverImage.url
      })
    }

    ;(item.gallery ?? []).forEach(image => {
      if (!image?.url) return

      existingImages.push({
        key: createImageKey(),
        asset: image,
        preview: image.url
      })
    })

    imagesRef.current = existingImages
    setImages(existingImages)
    setCoverKey(existingImages[0]?.key ?? null)

    setEditingId(item.id)
    setError('')
    setSuccess('')

    setForm({
      title: item.title,
      slug: item.slug,
      description: item.description,
      excerpt: item.excerpt,
      category: item.category,
      location: {
        address: item.location?.address ?? '',
        neighborhood: item.location?.neighborhood ?? '',
        latitude: item.location?.latitude?.toString() ?? '',
        longitude: item.location?.longitude?.toString() ?? ''
      },
      howToGetThere: item.howToGetThere ?? '',
      visitingInformation: item.visitingInformation ?? '',
      visitingStatus: item.visitingStatus,
      recommendedDuration: item.recommendedDuration ?? '',
      accessibilityInformation: item.accessibilityInformation ?? '',
      contactInformation: item.contactInformation ?? '',
      status: item.status,
      featured: item.featured,
      featuredOrder: item.featuredOrder
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleImageSelection(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])

    if (!files.length) return

    const validFiles = files.filter(file =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    )

    if (validFiles.length !== files.length) {
      setError('Utilize somente imagens JPG, PNG ou WEBP.')
    } else {
      setError('')
    }

    const newImages: ImageItem[] = validFiles.map(file => ({
      key: createImageKey(),
      file,
      preview: URL.createObjectURL(file)
    }))

    setImages(current => {
      const updated = [...current, ...newImages]
      imagesRef.current = updated
      return updated
    })

    if (!coverKey && images.length === 0 && newImages.length > 0) {
      setCoverKey(newImages[0].key)
    }

    event.target.value = ''
  }

  function removeImage(key: string) {
    const image = images.find(item => item.key === key)

    if (image) {
      revokePreview(image)
    }

    const updated = images.filter(item => item.key !== key)

    imagesRef.current = updated
    setImages(updated)

    if (coverKey === key) {
      setCoverKey(updated[0]?.key ?? null)
    }
  }

  function moveImage(key: string, direction: -1 | 1) {
    const currentIndex = images.findIndex(item => item.key === key)
    const nextIndex = currentIndex + direction

    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= images.length) {
      return
    }

    const updated = [...images]

    ;[updated[currentIndex], updated[nextIndex]] = [
      updated[nextIndex],
      updated[currentIndex]
    ]

    imagesRef.current = updated
    setImages(updated)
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
      throw new Error(data.error || `Erro ao enviar ${file.name}.`)
    }

    return {
      ...data.image,
      alt: form.title.trim()
    } as MediaAsset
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

    if (images.length === 0) {
      setError('Adicione pelo menos uma imagem para o atrativo.')
      return
    }

    if (!coverKey || !images.some(image => image.key === coverKey)) {
      setError('Escolha uma imagem para ser a capa do atrativo.')
      return
    }

    setSaving(true)

    const uploadedFileIds: string[] = []
    let documentSaved = false

    try {
      const uploadedAssets = new Map<string, MediaAsset>()

      for (const image of images) {
        if (image.asset) {
          uploadedAssets.set(image.key, image.asset)
          continue
        }

        if (!image.file) {
          throw new Error('Uma das imagens selecionadas é inválida.')
        }

        const asset = await uploadImage(image.file)

        uploadedAssets.set(image.key, asset)
        uploadedFileIds.push(asset.fileId)
      }

      const cover = uploadedAssets.get(coverKey)

      if (!cover) {
        throw new Error('Não foi possível identificar a imagem de capa.')
      }

      const gallery = images
        .filter(image => image.key !== coverKey)
        .map(image => {
          const asset = uploadedAssets.get(image.key)

          if (!asset) {
            throw new Error('Não foi possível processar uma imagem da galeria.')
          }

          return {
            ...asset,
            alt: asset.alt || form.title.trim()
          }
        })

      const payload = {
        ...form,
        slug: slugify(form.slug || form.title),
        coverImage: {
          ...cover,
          alt: form.title.trim()
        },
        gallery,
        location: {
          address: form.location.address.trim(),
          neighborhood: form.location.neighborhood.trim(),
          latitude: form.location.latitude
            ? Number(form.location.latitude)
            : undefined,
          longitude: form.location.longitude
            ? Number(form.location.longitude)
            : undefined
        },
        featuredOrder: Number(form.featuredOrder) || 0
      }

      const response = await fetch(
        editingId
          ? `/api/admin/attractions/${editingId}`
          : '/api/admin/attractions',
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
        throw new Error(data.error || 'Não foi possível salvar o atrativo.')
      }

      documentSaved = true

      setSuccess(
        editingId
          ? 'Atrativo atualizado com sucesso.'
          : 'Atrativo cadastrado com sucesso.'
      )

      resetForm()
      await loadItems()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar o atrativo.'
      )
    } finally {
      if (!documentSaved && uploadedFileIds.length > 0) {
        for (const fileId of uploadedFileIds) {
          try {
            await fetch('/api/admin/banners/upload', {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ fileId })
            })
          } catch (cleanupError) {
            console.error('Erro ao limpar imagem temporária:', cleanupError)
          }
        }
      }

      setSaving(false)
    }
  }

  async function handleDelete(item: Attraction) {
    if (!window.confirm(`Deseja excluir "${item.title}"?`)) return

    setError('')
    setSuccess('')

    try {
      const response = await fetch(`/api/admin/attractions/${item.id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível excluir o atrativo.')
      }

      if (editingId === item.id) {
        resetForm()
      }

      setSuccess('Atrativo excluído com sucesso.')
      await loadItems()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível excluir o atrativo.'
      )
    }
  }

  return (
    <div className='mx-auto w-full max-w-7xl min-w-0 space-y-8'>
      <header className='flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='min-w-0'>
          <p className='mb-2 text-sm text-base-content/60'>
            Conteúdo do portal
          </p>
          <h1 className='text-3xl font-bold'>Turismo</h1>
          <p className='mt-2 text-base-content/60'>
            Cadastre e gerencie os atrativos turísticos de São Francisco do
            Conde.
          </p>
        </div>

        <button
          type='button'
          className='btn btn-primary w-full shrink-0 sm:w-auto'
          onClick={() => {
            resetForm()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}>
          <Plus size={18} />
          Novo atrativo
        </button>
      </header>

      {(error || success) && (
        <div
          role='alert'
          className={`alert min-w-0 ${
            error ? 'alert-error' : 'alert-success'
          }`}>
          <span className='min-w-0 flex-1 break-words'>{error || success}</span>
          <button
            type='button'
            className='btn btn-ghost btn-xs shrink-0'
            onClick={() => {
              setError('')
              setSuccess('')
            }}
            aria-label='Fechar mensagem'>
            <X size={16} />
          </button>
        </div>
      )}

      <section className='card min-w-0 border border-base-300 bg-base-100'>
        <div className='card-body min-w-0 gap-5 p-4 sm:p-6'>
          <div className='flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div className='min-w-0'>
              <h2 className='card-title'>
                {isEditing ? 'Editar atrativo' : 'Cadastrar atrativo'}
              </h2>
              <p className='text-sm text-base-content/60'>
                Informações principais, imagens, visitação e localização.
              </p>
            </div>

            {isEditing && (
              <button
                type='button'
                className='btn btn-ghost btn-sm shrink-0'
                onClick={resetForm}>
                <X size={17} />
                Cancelar
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className='min-w-0 space-y-7'>
            <div className='grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-title'>
                  <span className='label-text font-medium'>Nome *</span>
                </label>
                <input
                  id='attraction-title'
                  className={inputClass}
                  value={form.title}
                  onChange={event => {
                    const title = event.target.value

                    setForm(current => ({
                      ...current,
                      title,
                      slug: editingId ? current.slug : slugify(title)
                    }))
                  }}
                  placeholder='Ex.: Ilha de Cajaíba'
                  required
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-slug'>
                  <span className='label-text font-medium'>
                    Endereço da página *
                  </span>
                </label>
                <input
                  id='attraction-slug'
                  className={inputClass}
                  value={form.slug}
                  onChange={event =>
                    updateForm('slug', slugify(event.target.value))
                  }
                  placeholder='ilha-de-cajaiba'
                  required
                />
              </div>
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='attraction-excerpt'>
                <span className='label-text font-medium'>Resumo *</span>
              </label>
              <textarea
                id='attraction-excerpt'
                className={`${textareaClass} min-h-24`}
                value={form.excerpt}
                onChange={event => updateForm('excerpt', event.target.value)}
                maxLength={240}
                placeholder='Texto curto para os cards e listagens.'
                required
              />
              <label className='label'>
                <span className='label-text-alt text-base-content/50'>
                  {form.excerpt.length}/240 caracteres
                </span>
              </label>
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='attraction-description'>
                <span className='label-text font-medium'>
                  Descrição completa *
                </span>
              </label>
              <textarea
                id='attraction-description'
                className={`${textareaClass} min-h-40`}
                value={form.description}
                onChange={event =>
                  updateForm('description', event.target.value)
                }
                placeholder='Conte a história e apresente o atrativo.'
                required
              />
            </div>

            <div className='grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-category'>
                  <span className='label-text font-medium'>Categoria</span>
                </label>
                <select
                  id='attraction-category'
                  className={selectClass}
                  value={form.category}
                  onChange={event =>
                    updateForm(
                      'category',
                      event.target.value as AttractionCategory
                    )
                  }>
                  {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-visiting-status'>
                  <span className='label-text font-medium'>
                    Situação de visitação
                  </span>
                </label>
                <select
                  id='attraction-visiting-status'
                  className={selectClass}
                  value={form.visitingStatus}
                  onChange={event =>
                    updateForm(
                      'visitingStatus',
                      event.target.value as VisitingStatus
                    )
                  }>
                  {Object.entries(VISITING_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className='divider'>
              <Images size={18} />
              Galeria de imagens
            </div>

            <section className='min-w-0 space-y-4'>
              <div>
                <h3 className='font-semibold'>Fotos do atrativo</h3>
                <p className='mt-1 text-sm text-base-content/60'>
                  Adicione várias fotos. Escolha uma delas como capa; as demais
                  serão exibidas na galeria da página interna.
                </p>
              </div>

              <div className='flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center'>
                <label className='btn btn-outline btn-primary w-full sm:w-fit'>
                  <ImagePlus size={18} />
                  Adicionar imagens
                  <input
                    ref={fileInputRef}
                    type='file'
                    accept='image/jpeg,image/png,image/webp'
                    multiple
                    className='hidden'
                    onChange={handleImageSelection}
                    disabled={saving}
                  />
                </label>

                <span className='text-sm text-base-content/60'>
                  {images.length}{' '}
                  {images.length === 1
                    ? 'imagem selecionada'
                    : 'imagens selecionadas'}
                </span>
              </div>

              {images.length === 0 ? (
                <div className='flex min-w-0 flex-col items-center justify-center rounded-box border-2 border-dashed border-base-300 bg-base-200/40 px-4 py-12 text-center'>
                  <ImagePlus size={36} className='mb-3 text-base-content/40' />
                  <p className='font-medium'>Nenhuma imagem adicionada</p>
                  <p className='mt-1 text-sm text-base-content/60'>
                    Adicione as fotos que deseja exibir na página do atrativo.
                  </p>
                </div>
              ) : (
                <div className='grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                  {images.map((image, index) => {
                    const isCover = image.key === coverKey

                    return (
                      <article
                        key={image.key}
                        className={`card min-w-0 overflow-hidden border bg-base-100 ${
                          isCover
                            ? 'border-primary ring-2 ring-primary/30'
                            : 'border-base-300'
                        }`}>
                        <figure className='relative aspect-[4/3] w-full bg-base-200'>
                          <img
                            src={image.preview}
                            alt={
                              image.asset?.alt ||
                              form.title ||
                              'Foto do atrativo'
                            }
                            className='h-full w-full object-cover'
                          />

                          {isCover && (
                            <span className='badge badge-primary absolute left-2 top-2 gap-1'>
                              <Star size={12} />
                              Capa
                            </span>
                          )}

                          <button
                            type='button'
                            className='btn btn-circle btn-error btn-sm absolute right-2 top-2'
                            onClick={() => removeImage(image.key)}
                            aria-label='Remover imagem'
                            disabled={saving}>
                            <X size={15} />
                          </button>
                        </figure>

                        <div className='card-body min-w-0 gap-3 p-3'>
                          <p className='truncate text-xs text-base-content/60'>
                            {image.file?.name || `Imagem ${index + 1}`}
                          </p>

                          {!isCover ? (
                            <button
                              type='button'
                              className='btn btn-primary btn-outline btn-sm w-full'
                              onClick={() => setCoverKey(image.key)}
                              disabled={saving}>
                              <Star size={14} />
                              Definir como capa
                            </button>
                          ) : (
                            <span className='py-2 text-center text-xs font-semibold text-primary'>
                              Imagem principal
                            </span>
                          )}

                          <div className='flex justify-center gap-2'>
                            <button
                              type='button'
                              className='btn btn-ghost btn-sm'
                              onClick={() => moveImage(image.key, -1)}
                              disabled={saving || index === 0}
                              aria-label='Mover imagem para cima'>
                              <ArrowUp size={15} />
                            </button>

                            <button
                              type='button'
                              className='btn btn-ghost btn-sm'
                              onClick={() => moveImage(image.key, 1)}
                              disabled={saving || index === images.length - 1}
                              aria-label='Mover imagem para baixo'>
                              <ArrowDown size={15} />
                            </button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}

              <p className='text-xs text-base-content/50'>
                A ordem da galeria segue a organização das fotos acima,
                desconsiderando a imagem escolhida como capa.
              </p>
            </section>

            <div className='divider'>Localização</div>

            <div className='grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-address'>
                  <span className='label-text font-medium'>Endereço</span>
                </label>
                <input
                  id='attraction-address'
                  className={inputClass}
                  value={form.location.address}
                  onChange={event =>
                    updateLocation('address', event.target.value)
                  }
                  placeholder='Endereço ou referência'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-neighborhood'>
                  <span className='label-text font-medium'>
                    Bairro ou localidade
                  </span>
                </label>
                <input
                  id='attraction-neighborhood'
                  className={inputClass}
                  value={form.location.neighborhood}
                  onChange={event =>
                    updateLocation('neighborhood', event.target.value)
                  }
                  placeholder='Ex.: Monte Recôncavo'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-latitude'>
                  <span className='label-text font-medium'>Latitude</span>
                </label>
                <input
                  id='attraction-latitude'
                  type='number'
                  step='any'
                  className={inputClass}
                  value={form.location.latitude}
                  onChange={event =>
                    updateLocation('latitude', event.target.value)
                  }
                  placeholder='-12.6'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-longitude'>
                  <span className='label-text font-medium'>Longitude</span>
                </label>
                <input
                  id='attraction-longitude'
                  type='number'
                  step='any'
                  className={inputClass}
                  value={form.location.longitude}
                  onChange={event =>
                    updateLocation('longitude', event.target.value)
                  }
                  placeholder='-38.7'
                />
              </div>
            </div>

            <div className='divider'>Informações para visitantes</div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='attraction-how-to-get'>
                <span className='label-text font-medium'>Como chegar</span>
              </label>
              <textarea
                id='attraction-how-to-get'
                className={`${textareaClass} min-h-28`}
                value={form.howToGetThere}
                onChange={event =>
                  updateForm('howToGetThere', event.target.value)
                }
                placeholder='Descreva como chegar ao atrativo.'
              />
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='attraction-visiting-info'>
                <span className='label-text font-medium'>
                  Informações de visitação
                </span>
              </label>
              <textarea
                id='attraction-visiting-info'
                className={`${textareaClass} min-h-28`}
                value={form.visitingInformation}
                onChange={event =>
                  updateForm('visitingInformation', event.target.value)
                }
                placeholder='Horários, regras, orientações e condições de visitação.'
              />
            </div>

            <div className='grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-duration'>
                  <span className='label-text font-medium'>
                    Duração recomendada
                  </span>
                </label>
                <input
                  id='attraction-duration'
                  className={inputClass}
                  value={form.recommendedDuration}
                  onChange={event =>
                    updateForm('recommendedDuration', event.target.value)
                  }
                  placeholder='Ex.: 2 a 3 horas'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-contact'>
                  <span className='label-text font-medium'>Contato</span>
                </label>
                <input
                  id='attraction-contact'
                  className={inputClass}
                  value={form.contactInformation}
                  onChange={event =>
                    updateForm('contactInformation', event.target.value)
                  }
                  placeholder='Telefone, e-mail ou responsável'
                />
              </div>
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='attraction-accessibility'>
                <span className='label-text font-medium'>Acessibilidade</span>
              </label>
              <textarea
                id='attraction-accessibility'
                className={`${textareaClass} min-h-24`}
                value={form.accessibilityInformation}
                onChange={event =>
                  updateForm('accessibilityInformation', event.target.value)
                }
                placeholder='Descreva as condições de acessibilidade.'
              />
            </div>

            <div className='divider'>Publicação</div>

            <div className='grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-status'>
                  <span className='label-text font-medium'>Status</span>
                </label>
                <select
                  id='attraction-status'
                  className={selectClass}
                  value={form.status}
                  onChange={event =>
                    updateForm('status', event.target.value as ContentStatus)
                  }>
                  <option value='draft'>Rascunho</option>
                  <option value='published'>Publicado</option>
                  <option value='archived'>Arquivado</option>
                </select>
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='attraction-featured-order'>
                  <span className='label-text font-medium'>
                    Ordem de destaque
                  </span>
                </label>
                <input
                  id='attraction-featured-order'
                  type='number'
                  min='0'
                  className={inputClass}
                  value={form.featuredOrder}
                  onChange={event =>
                    updateForm('featuredOrder', Number(event.target.value))
                  }
                />
              </div>
            </div>

            <label className='flex min-w-0 cursor-pointer items-center gap-3 py-2'>
              <input
                type='checkbox'
                className='checkbox checkbox-primary shrink-0'
                checked={form.featured}
                onChange={event => updateForm('featured', event.target.checked)}
              />
              <span className='label-text'>Destacar na página inicial</span>
            </label>

            <div className='flex min-w-0 flex-col-reverse justify-end gap-3 border-t border-base-300 pt-5 sm:flex-row'>
              <button
                type='button'
                className='btn btn-ghost w-full sm:w-auto'
                onClick={resetForm}
                disabled={saving}>
                Cancelar
              </button>

              <button
                type='submit'
                className='btn btn-primary w-full sm:w-auto'
                disabled={saving}>
                {saving ? (
                  <LoaderCircle className='animate-spin' size={18} />
                ) : (
                  <Save size={18} />
                )}

                {saving
                  ? 'Salvando...'
                  : editingId
                    ? 'Salvar alterações'
                    : 'Cadastrar atrativo'}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className='min-w-0 space-y-4'>
        <div className='flex min-w-0 flex-wrap items-center justify-between gap-3'>
          <h2 className='text-xl font-bold'>Atrativos cadastrados</h2>
          <span className='badge badge-neutral'>{items.length} registros</span>
        </div>

        {loading ? (
          <div className='flex justify-center py-12'>
            <span className='loading loading-spinner loading-lg text-primary' />
          </div>
        ) : items.length === 0 ? (
          <div className='card border border-dashed border-base-300 bg-base-100'>
            <div className='card-body items-center py-12 text-center'>
              <ImagePlus size={36} className='text-base-content/40' />
              <h3 className='card-title'>Nenhum atrativo cadastrado</h3>
              <p className='text-sm text-base-content/60'>
                Utilize o formulário acima para adicionar o primeiro atrativo.
              </p>
            </div>
          </div>
        ) : (
          <div className='grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
            {items.map(item => (
              <article
                key={item.id}
                className='card min-w-0 overflow-hidden border border-base-300 bg-base-100'>
                <figure className='aspect-video w-full bg-base-200'>
                  <img
                    src={item.coverImage.url}
                    alt={item.coverImage.alt}
                    className='h-full w-full object-cover'
                  />
                </figure>

                <div className='card-body min-w-0 gap-3 p-4 sm:p-5'>
                  <div className='flex flex-wrap gap-2'>
                    <span
                      className={`badge ${
                        item.status === 'published'
                          ? 'badge-success'
                          : 'badge-ghost'
                      }`}>
                      {item.status === 'published'
                        ? 'Publicado'
                        : item.status === 'archived'
                          ? 'Arquivado'
                          : 'Rascunho'}
                    </span>

                    {item.featured && (
                      <span className='badge badge-primary'>Destaque</span>
                    )}

                    <span className='badge badge-outline gap-1'>
                      <Images size={12} />
                      {(item.gallery?.length ?? 0) + 1} fotos
                    </span>
                  </div>

                  <h3 className='card-title break-words'>{item.title}</h3>

                  <p className='text-sm text-base-content/60'>
                    {CATEGORY_LABELS[item.category]}
                  </p>

                  {item.location?.neighborhood && (
                    <p className='flex min-w-0 items-center gap-2 text-sm text-base-content/60'>
                      <MapPin size={15} className='shrink-0' />
                      <span className='break-words'>
                        {item.location.neighborhood}
                      </span>
                    </p>
                  )}

                  <div className='card-actions mt-2 flex-wrap justify-end'>
                    <button
                      type='button'
                      className='btn btn-outline btn-sm'
                      onClick={() => startEditing(item)}>
                      <Pencil size={15} />
                      Editar
                    </button>

                    <button
                      type='button'
                      className='btn btn-error btn-outline btn-sm'
                      onClick={() => void handleDelete(item)}>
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
