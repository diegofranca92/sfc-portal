'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { LoaderCircle, Pause, Play, Plus, X } from 'lucide-react'

import type { Banner } from '@/types/banner'

import { BannerForm, type BannerFormData } from './banner-form'

import { BannerList } from './banner-list'

const EMPTY_FORM: BannerFormData = {
  title: '',
  subtitle: '',
  description: '',
  image: null,
  placement: 'home',
  alignment: 'left',
  enabled: true,
  order: 0,
  startsAt: '',
  endsAt: '',
  ctaLabel: '',
  ctaHref: '',
  ctaExternal: false
}

function toDateInput(value?: string) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const offset = date.getTimezoneOffset() * 60000

  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function toISOString(value: string) {
  if (!value) return ''

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export function BannerManager() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [form, setForm] = useState<BannerFormData>(EMPTY_FORM)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Configuração global do carrossel da página inicial.
  const [autoplay, setAutoplay] = useState(true)
  const [loadingSettings, setLoadingSettings] = useState(true)
  const [savingSettings, setSavingSettings] = useState(false)

  const isEditing = Boolean(editingId)

  const totalActive = useMemo(
    () => banners.filter(banner => banner.enabled).length,
    [banners]
  )

  const loadBanners = useCallback(async () => {
    setLoading(true)

    try {
      const response = await fetch('/api/admin/banners', {
        cache: 'no-store'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao carregar banners.')
      }

      setBanners(data.banners ?? [])
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível carregar os banners.'))
    } finally {
      setLoading(false)
    }
  }, [])

  const loadHomepageSettings = useCallback(async () => {
    setLoadingSettings(true)

    try {
      const response = await fetch('/api/admin/homepage-settings', {
        cache: 'no-store'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error || 'Erro ao carregar as configurações da página inicial.'
        )
      }

      setAutoplay(typeof data.autoplay === 'boolean' ? data.autoplay : true)
    } catch (err) {
      setError(
        getErrorMessage(err, 'Não foi possível carregar as configurações.')
      )
    } finally {
      setLoadingSettings(false)
    }
  }, [])

  useEffect(() => {
    void loadBanners()
    void loadHomepageSettings()
  }, [loadBanners, loadHomepageSettings])

  // Gerencia a URL temporária da imagem para o preview imediato.
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(form.image?.url ?? null)
      return
    }

    const objectUrl = URL.createObjectURL(selectedFile)

    setPreviewUrl(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [selectedFile, form.image])

  function clearSelectedImage() {
    setSelectedFile(null)
    setForm(current => ({
      ...current,
      image: null
    }))
  }

  function resetForm() {
    setForm(EMPTY_FORM)
    setSelectedFile(null)
    setEditingId(null)
    setError('')
    setSuccess('')
  }

  function updateForm<K extends keyof BannerFormData>(
    key: K,
    value: BannerFormData[K]
  ) {
    setForm(current => ({
      ...current,
      [key]: value
    }))
  }

  function handleImageFiles(files: File[]) {
    if (files.length === 0) {
      clearSelectedImage()
      return
    }

    const file = files[0]

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Utilize somente imagens JPG, PNG ou WEBP.')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('A imagem deve ter no máximo 10 MB.')
      return
    }

    setError('')
    setSuccess('')
    setSelectedFile(file)
  }

  async function uploadImage(file: File): Promise<Banner['image']> {
    const formData = new FormData()
    formData.append('file', file)

    setUploading(true)

    try {
      const response = await fetch('/api/admin/banners/upload', {
        method: 'POST',
        body: formData
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao enviar imagem.')
      }

      return data.image as Banner['image']
    } finally {
      setUploading(false)
    }
  }

  function startEditing(banner: Banner) {
    setEditingId(banner.id)
    setSelectedFile(null)
    setError('')
    setSuccess('')

    setForm({
      title: banner.title,
      subtitle: banner.subtitle ?? '',
      description: banner.description ?? '',
      image: banner.image,
      placement: banner.placement ?? 'home',
      alignment: banner.alignment ?? 'left',
      enabled: banner.enabled,
      order: banner.order,
      startsAt: toDateInput(banner.startsAt),
      endsAt: toDateInput(banner.endsAt),
      ctaLabel: banner.cta?.label ?? '',
      ctaHref: banner.cta?.href ?? '',
      ctaExternal: Boolean(banner.cta?.external)
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!form.title.trim()) {
      setError('Informe o título do banner.')
      return
    }

    if (!form.image && !selectedFile) {
      setError('Selecione uma imagem para o banner.')
      return
    }

    if (
      (form.ctaLabel.trim() && !form.ctaHref.trim()) ||
      (!form.ctaLabel.trim() && form.ctaHref.trim())
    ) {
      setError('Preencha o texto e o endereço do botão, ou deixe ambos vazios.')
      return
    }

    if (
      form.startsAt &&
      form.endsAt &&
      new Date(form.endsAt).getTime() < new Date(form.startsAt).getTime()
    ) {
      setError('A data final não pode ser anterior à data inicial.')
      return
    }

    setSaving(true)

    let uploadedFileId: string | null = null
    let documentSaved = false

    try {
      let image = form.image

      if (selectedFile) {
        image = await uploadImage(selectedFile)
        uploadedFileId = image.fileId
      }

      if (!image) {
        throw new Error('Não foi possível obter a imagem do banner.')
      }

      const payload = {
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        description: form.description.trim(),
        image: {
          ...image,
          alt: form.title.trim()
        },
        placement: form.placement,
        alignment: form.alignment,
        enabled: form.enabled,
        order: Number(form.order) || 0,
        startsAt: toISOString(form.startsAt),
        endsAt: toISOString(form.endsAt),
        cta: form.ctaLabel.trim()
          ? {
              label: form.ctaLabel.trim(),
              href: form.ctaHref.trim(),
              external: form.ctaExternal
            }
          : null
      }

      const response = await fetch(
        editingId ? `/api/admin/banners/${editingId}` : '/api/admin/banners',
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
        throw new Error(data.error || 'Não foi possível salvar o banner.')
      }

      documentSaved = true

      setSuccess(
        editingId
          ? 'Banner atualizado com sucesso.'
          : 'Banner cadastrado com sucesso.'
      )

      resetForm()
      await loadBanners()
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível salvar o banner.'))
    } finally {
      // Limpa o upload caso a imagem tenha sido enviada,
      // mas o documento não tenha sido salvo.
      if (uploadedFileId && !documentSaved) {
        try {
          await fetch('/api/admin/banners/upload', {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              fileId: uploadedFileId
            })
          })
        } catch (cleanupError) {
          console.error(
            'Não foi possível limpar o upload temporário:',
            cleanupError
          )
        }
      }

      setSaving(false)
    }
  }

  async function handleDelete(banner: Banner) {
    const confirmed = window.confirm(
      `Deseja realmente excluir o banner "${banner.title}"?`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      const response = await fetch(`/api/admin/banners/${banner.id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível excluir o banner.')
      }

      if (editingId === banner.id) {
        resetForm()
      }

      setSuccess('Banner excluído com sucesso.')
      await loadBanners()
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível excluir o banner.'))
    }
  }

  async function handleAutoplayChange(value: boolean) {
    setError('')
    setSuccess('')
    setSavingSettings(true)

    try {
      const response = await fetch('/api/admin/homepage-settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          autoplay: value
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Não foi possível salvar a configuração.')
      }

      setAutoplay(data.autoplay)

      setSuccess(
        data.autoplay
          ? 'Autoplay ativado com sucesso.'
          : 'Autoplay desativado com sucesso.'
      )
    } catch (err) {
      setError(getErrorMessage(err, 'Não foi possível salvar a configuração.'))
    } finally {
      setSavingSettings(false)
    }
  }

  return (
    <div className='mx-auto w-full max-w-7xl min-w-0 space-y-8'>
      {/* CABEÇALHO */}
      <header className='flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div className='min-w-0'>
          <p className='mb-2 text-sm text-base-content/60'>
            Administração do portal
          </p>

          <h1 className='text-3xl font-bold'>Banners</h1>

          <p className='mt-2 text-base-content/60'>
            Gerencie os destaques visuais da página inicial e das demais áreas
            do portal.
          </p>

          <div className='mt-3 flex flex-wrap gap-2'>
            <span className='badge badge-outline'>
              {banners.length} {banners.length === 1 ? 'banner' : 'banners'}
            </span>

            <span className='badge badge-success badge-outline'>
              {totalActive} ativos
            </span>
          </div>
        </div>

        <button
          type='button'
          className='btn btn-primary w-full shrink-0 sm:w-auto'
          onClick={() => {
            resetForm()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}>
          <Plus size={18} />
          Novo banner
        </button>
      </header>

      {/* MENSAGENS */}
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

      {/* AUTOPLAY */}
      <section className='card min-w-0 border border-base-300 bg-base-100'>
        <div className='card-body flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex min-w-0 items-start gap-3'>
            <div className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary'>
              {autoplay ? <Play size={20} /> : <Pause size={20} />}
            </div>

            <div className='min-w-0'>
              <h2 className='card-title text-lg'>
                Reprodução automática da página inicial
              </h2>

              <p className='mt-1 text-sm text-base-content/60'>
                Controla a troca automática dos banners na página inicial.
                Quando desativada, os visitantes continuam podendo navegar pelas
                setas e indicadores.
              </p>

              <p className='mt-2 text-xs text-base-content/50'>
                {autoplay
                  ? 'Ativada: os banners mudam automaticamente a cada 7 segundos.'
                  : 'Desativada: os banners só mudam por navegação manual.'}
              </p>
            </div>
          </div>

          <div className='flex shrink-0 items-center gap-3'>
            <span className='text-sm font-medium'>
              {loadingSettings
                ? 'Carregando...'
                : autoplay
                  ? 'Ativado'
                  : 'Desativado'}
            </span>

            <input
              type='checkbox'
              className='toggle toggle-primary'
              checked={autoplay}
              disabled={loadingSettings || savingSettings}
              onChange={event =>
                void handleAutoplayChange(event.target.checked)
              }
              aria-label='Ativar reprodução automática dos banners'
            />

            {savingSettings && (
              <LoaderCircle size={18} className='animate-spin text-primary' />
            )}
          </div>
        </div>
      </section>

      {/* FORMULÁRIO */}
      <BannerForm
        form={form}
        imagePreview={previewUrl}
        editing={isEditing}
        saving={saving}
        uploading={uploading}
        onChange={updateForm}
        onFiles={handleImageFiles}
        onInvalidFiles={setError}
        onSubmit={handleSubmit}
        onCancel={resetForm}
      />

      {/* LISTAGEM */}
      <BannerList
        banners={banners}
        loading={loading}
        onEdit={startEditing}
        onDelete={banner => void handleDelete(banner)}
        onRefresh={() => void loadBanners()}
      />
    </div>
  )
}
