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
  Pencil,
  Plus,
  Save,
  Star,
  Trash2,
  X
} from 'lucide-react'

import type { ContentStatus, MediaAsset } from '@/types/content'
import type { CulturalCategory, CulturalGroup } from '@/types/cultural-group'

type GroupForm = {
  title: string
  slug: string
  description: string
  excerpt: string
  category: CulturalCategory
  history: string
  activities: string
  neighborhood: string
  foundedAt: string
  contact: {
    name: string
    phone: string
    email: string
    instagram: string
    website: string
  }
  socialLinks: {
    instagram: string
    facebook: string
    youtube: string
    website: string
  }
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

const EMPTY_FORM: GroupForm = {
  title: '',
  slug: '',
  description: '',
  excerpt: '',
  category: 'other',
  history: '',
  activities: '',
  neighborhood: '',
  foundedAt: '',
  contact: {
    name: '',
    phone: '',
    email: '',
    instagram: '',
    website: ''
  },
  socialLinks: {
    instagram: '',
    facebook: '',
    youtube: '',
    website: ''
  },
  status: 'draft',
  featured: false,
  featuredOrder: 0
}

const CATEGORY_LABELS: Record<CulturalCategory, string> = {
  capoeira: 'Capoeira',
  samba: 'Samba',
  charanga: 'Charangas',
  dance: 'Dança',
  music: 'Música',
  religious: 'Religiosidade',
  craft: 'Artesanato',
  traditional: 'Tradições populares',
  other: 'Outros'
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

export default function CulturalGroupManager() {
  const [items, setItems] = useState<CulturalGroup[]>([])
  const [form, setForm] = useState<GroupForm>(EMPTY_FORM)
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
      const response = await fetch('/api/admin/cultural-groups', {
        cache: 'no-store'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao carregar grupos culturais.')
      }

      setItems(data.groups ?? [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os grupos culturais.'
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

  function updateForm<K extends keyof GroupForm>(key: K, value: GroupForm[K]) {
    setForm(current => ({
      ...current,
      [key]: value
    }))
  }

  function updateNested(
    section: 'contact' | 'socialLinks',
    key: string,
    value: string
  ) {
    setForm(current => ({
      ...current,
      [section]: {
        ...current[section],
        [key]: value
      }
    }))
  }

  function startEditing(item: CulturalGroup) {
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
      history: item.history ?? '',
      activities: (item.activities ?? []).join('\n'),
      neighborhood: item.neighborhood ?? '',
      foundedAt: item.foundedAt ?? '',
      contact: {
        name: item.contact?.name ?? '',
        phone: item.contact?.phone ?? '',
        email: item.contact?.email ?? '',
        instagram: item.contact?.instagram ?? '',
        website: item.contact?.website ?? ''
      },
      socialLinks: {
        instagram: item.socialLinks?.instagram ?? '',
        facebook: item.socialLinks?.facebook ?? '',
        youtube: item.socialLinks?.youtube ?? '',
        website: item.socialLinks?.website ?? ''
      },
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

    if (image) revokePreview(image)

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

    if (!images.length) {
      setError('Adicione pelo menos uma imagem.')
      return
    }

    if (!coverKey || !images.some(image => image.key === coverKey)) {
      setError('Escolha uma imagem para ser a capa.')
      return
    }

    setSaving(true)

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
            throw new Error('Não foi possível processar uma imagem.')
          }

          return asset
        })

      const payload = {
        ...form,
        slug: slugify(form.slug || form.title),
        coverImage: {
          ...cover,
          alt: form.title.trim()
        },
        gallery,
        activities: form.activities
          .split('\n')
          .map(activity => activity.trim())
          .filter(Boolean),
        featuredOrder: Number(form.featuredOrder) || 0
      }

      const response = await fetch(
        editingId
          ? `/api/admin/cultural-groups/${editingId}`
          : '/api/admin/cultural-groups',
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
        throw new Error(
          data.error || 'Não foi possível salvar o grupo cultural.'
        )
      }

      setSuccess(
        editingId
          ? 'Grupo cultural atualizado com sucesso.'
          : 'Grupo cultural cadastrado com sucesso.'
      )

      resetForm()
      await loadItems()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar o grupo cultural.'
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item: CulturalGroup) {
    if (!window.confirm(`Deseja excluir "${item.title}"?`)) return

    setError('')
    setSuccess('')

    try {
      const response = await fetch(`/api/admin/cultural-groups/${item.id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível excluir o grupo.')
      }

      if (editingId === item.id) resetForm()

      setSuccess('Grupo cultural excluído com sucesso.')
      await loadItems()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível excluir o grupo cultural.'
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
          <h1 className='text-3xl font-bold'>Grupos culturais</h1>
          <p className='mt-2 text-base-content/60'>
            Cadastre e valorize os grupos, manifestações e tradições culturais
            de São Francisco do Conde.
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
          Novo grupo
        </button>
      </header>

      {(error || success) && (
        <div
          role='alert'
          className={`alert min-w-0 ${error ? 'alert-error' : 'alert-success'}`}>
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
                {isEditing
                  ? 'Editar grupo cultural'
                  : 'Cadastrar grupo cultural'}
              </h2>
              <p className='text-sm text-base-content/60'>
                Identificação, história, atividades, imagens e contatos.
              </p>
            </div>

            {isEditing && (
              <button
                type='button'
                className='btn btn-ghost btn-sm shrink-0'
                onClick={resetForm}>
                <X size={17} />
                Cancelar edição
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className='min-w-0 space-y-7'>
            <div className='grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-title'>
                  <span className='label-text font-medium'>
                    Nome do grupo *
                  </span>
                </label>
                <input
                  id='group-title'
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
                  placeholder='Ex.: Associação de Capoeira'
                  required
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-slug'>
                  <span className='label-text font-medium'>
                    Endereço da página *
                  </span>
                </label>
                <input
                  id='group-slug'
                  className={inputClass}
                  value={form.slug}
                  onChange={event =>
                    updateForm('slug', slugify(event.target.value))
                  }
                  placeholder='associacao-de-capoeira'
                  required
                />
              </div>
            </div>

            <div className='grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-category'>
                  <span className='label-text font-medium'>Categoria</span>
                </label>
                <select
                  id='group-category'
                  className={selectClass}
                  value={form.category}
                  onChange={event =>
                    updateForm(
                      'category',
                      event.target.value as CulturalCategory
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
                <label className='label' htmlFor='group-neighborhood'>
                  <span className='label-text font-medium'>
                    Bairro ou localidade
                  </span>
                </label>
                <input
                  id='group-neighborhood'
                  className={inputClass}
                  value={form.neighborhood}
                  onChange={event =>
                    updateForm('neighborhood', event.target.value)
                  }
                  placeholder='Ex.: Centro, São Bento...'
                />
              </div>
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='group-excerpt'>
                <span className='label-text font-medium'>Resumo *</span>
              </label>
              <textarea
                id='group-excerpt'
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
              <label className='label' htmlFor='group-description'>
                <span className='label-text font-medium'>Apresentação *</span>
              </label>
              <textarea
                id='group-description'
                className={`${textareaClass} min-h-36`}
                value={form.description}
                onChange={event =>
                  updateForm('description', event.target.value)
                }
                placeholder='Apresente a manifestação, o grupo e sua importância cultural.'
                required
              />
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='group-history'>
                <span className='label-text font-medium'>
                  História e trajetória
                </span>
              </label>
              <textarea
                id='group-history'
                className={`${textareaClass} min-h-36`}
                value={form.history}
                onChange={event => updateForm('history', event.target.value)}
                placeholder='Conte a origem, trajetória, mestres, fundadores e momentos importantes.'
              />
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='group-activities'>
                <span className='label-text font-medium'>
                  Atividades e ações
                </span>
              </label>
              <textarea
                id='group-activities'
                className={`${textareaClass} min-h-28`}
                value={form.activities}
                onChange={event => updateForm('activities', event.target.value)}
                placeholder={
                  'Informe uma atividade por linha.\nEx.: Rodas de capoeira\nOficinas culturais\nApresentações'
                }
              />
              <p className='mt-2 text-xs text-base-content/50'>
                Cada linha será salva como uma atividade separada.
              </p>
            </div>

            <div className='divider'>
              <Images size={18} />
              Imagens
            </div>

            <section className='min-w-0 space-y-4'>
              <div>
                <h3 className='font-semibold'>
                  Fotos do grupo ou manifestação
                </h3>
                <p className='mt-1 text-sm text-base-content/60'>
                  Escolha uma imagem de capa. As demais serão exibidas na
                  galeria.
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
                  {images.length} {images.length === 1 ? 'imagem' : 'imagens'}
                </span>
              </div>

              {images.length === 0 ? (
                <div className='flex min-w-0 flex-col items-center justify-center rounded-box border-2 border-dashed border-base-300 bg-base-200/40 px-4 py-12 text-center'>
                  <ImagePlus size={36} className='mb-3 text-base-content/40' />
                  <p className='font-medium'>Nenhuma imagem adicionada</p>
                  <p className='mt-1 text-sm text-base-content/60'>
                    Adicione fotos para apresentar o grupo cultural.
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
                              image.asset?.alt || form.title || 'Foto do grupo'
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
            </section>

            <div className='divider'>Informações do grupo</div>

            <div className='grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-founded'>
                  <span className='label-text font-medium'>
                    Ano ou data de fundação
                  </span>
                </label>
                <input
                  id='group-founded'
                  className={inputClass}
                  value={form.foundedAt}
                  onChange={event =>
                    updateForm('foundedAt', event.target.value)
                  }
                  placeholder='Ex.: 1962 ou 02/02/1962'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-contact-name'>
                  <span className='label-text font-medium'>
                    Pessoa responsável
                  </span>
                </label>
                <input
                  id='group-contact-name'
                  className={inputClass}
                  value={form.contact.name}
                  onChange={event =>
                    updateNested('contact', 'name', event.target.value)
                  }
                  placeholder='Nome do responsável'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-phone'>
                  <span className='label-text font-medium'>Telefone</span>
                </label>
                <input
                  id='group-phone'
                  className={inputClass}
                  value={form.contact.phone}
                  onChange={event =>
                    updateNested('contact', 'phone', event.target.value)
                  }
                  placeholder='(71) 00000-0000'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-email'>
                  <span className='label-text font-medium'>E-mail</span>
                </label>
                <input
                  id='group-email'
                  type='email'
                  className={inputClass}
                  value={form.contact.email}
                  onChange={event =>
                    updateNested('contact', 'email', event.target.value)
                  }
                  placeholder='contato@exemplo.com'
                />
              </div>
            </div>

            <div className='divider'>Redes sociais e links</div>

            <div className='grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-contact-instagram'>
                  <span className='label-text font-medium'>
                    Instagram de contato
                  </span>
                </label>
                <input
                  id='group-contact-instagram'
                  className={inputClass}
                  value={form.contact.instagram}
                  onChange={event =>
                    updateNested('contact', 'instagram', event.target.value)
                  }
                  placeholder='https://instagram.com/perfil'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-contact-website'>
                  <span className='label-text font-medium'>
                    Site de contato
                  </span>
                </label>
                <input
                  id='group-contact-website'
                  className={inputClass}
                  value={form.contact.website}
                  onChange={event =>
                    updateNested('contact', 'website', event.target.value)
                  }
                  placeholder='https://...'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-facebook'>
                  <span className='label-text font-medium'>Facebook</span>
                </label>
                <input
                  id='group-facebook'
                  className={inputClass}
                  value={form.socialLinks.facebook}
                  onChange={event =>
                    updateNested('socialLinks', 'facebook', event.target.value)
                  }
                  placeholder='https://facebook.com/...'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-youtube'>
                  <span className='label-text font-medium'>YouTube</span>
                </label>
                <input
                  id='group-youtube'
                  className={inputClass}
                  value={form.socialLinks.youtube}
                  onChange={event =>
                    updateNested('socialLinks', 'youtube', event.target.value)
                  }
                  placeholder='https://youtube.com/...'
                />
              </div>

              <div className='form-control min-w-0 sm:col-span-2'>
                <label className='label' htmlFor='group-social-website'>
                  <span className='label-text font-medium'>Site oficial</span>
                </label>
                <input
                  id='group-social-website'
                  className={inputClass}
                  value={form.socialLinks.website}
                  onChange={event =>
                    updateNested('socialLinks', 'website', event.target.value)
                  }
                  placeholder='https://...'
                />
              </div>
            </div>

            <div className='divider'>Publicação</div>

            <div className='grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='group-status'>
                  <span className='label-text font-medium'>Status</span>
                </label>
                <select
                  id='group-status'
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
                <label className='label' htmlFor='group-featured-order'>
                  <span className='label-text font-medium'>
                    Ordem de destaque
                  </span>
                </label>
                <input
                  id='group-featured-order'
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
                    : 'Cadastrar grupo'}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className='min-w-0 space-y-4'>
        <div className='flex min-w-0 flex-wrap items-center justify-between gap-3'>
          <h2 className='text-xl font-bold'>Grupos cadastrados</h2>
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
              <h3 className='card-title'>Nenhum grupo cadastrado</h3>
              <p className='text-sm text-base-content/60'>
                Utilize o formulário acima para cadastrar o primeiro grupo.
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

                  {item.neighborhood && (
                    <p className='text-sm text-base-content/60'>
                      {item.neighborhood}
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
