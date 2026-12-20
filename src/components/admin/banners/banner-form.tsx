'use client'

import { ImagePlus, LoaderCircle, Save, X } from 'lucide-react'

import { ImagePasteDropzone } from '@/components/admin/shared/image-paste-dropzone'
import type { Banner, BannerPlacement } from '@/types/banner'

export interface BannerFormData {
  title: string
  subtitle: string
  description: string
  image: Banner['image'] | null
  placement: BannerPlacement
  alignment: 'left' | 'center' | 'right'
  enabled: boolean
  order: number
  startsAt: string
  endsAt: string
  ctaLabel: string
  ctaHref: string
  ctaExternal: boolean
}

interface BannerFormProps {
  form: BannerFormData
  imagePreview: string | null
  editing: boolean
  saving: boolean
  uploading: boolean
  onChange: <K extends keyof BannerFormData>(
    key: K,
    value: BannerFormData[K]
  ) => void
  onFiles: (files: File[]) => void
  onInvalidFiles: (message: string) => void
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  onCancel: () => void
}

const inputClass = 'input input-bordered w-full min-w-0'
const selectClass = 'select select-bordered w-full min-w-0'
const textareaClass = 'textarea textarea-bordered w-full min-w-0'

const PLACEMENT_OPTIONS: {
  value: BannerPlacement
  label: string
  description: string
}[] = [
  {
    value: 'home',
    label: 'Página inicial',
    description: 'Banner principal da página inicial.'
  },
  {
    value: 'tourism',
    label: 'Turismo',
    description: 'Destaque da página de turismo.'
  },
  {
    value: 'culture',
    label: 'Cultura',
    description: 'Destaque da página de grupos culturais.'
  },
  {
    value: 'events',
    label: 'Eventos',
    description: 'Destaque da página de eventos.'
  }
]

export function BannerForm({
  form,
  imagePreview,
  editing,
  saving,
  uploading,
  onChange,
  onFiles,
  onInvalidFiles,
  onSubmit,
  onCancel
}: BannerFormProps) {
  const selectedPlacement = PLACEMENT_OPTIONS.find(
    item => item.value === form.placement
  )

  return (
    <section className='card min-w-0 border border-base-300 bg-base-100'>
      <div className='card-body min-w-0 gap-6 p-4 sm:p-6'>
        <div className='flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div className='min-w-0'>
            <div className='flex items-center gap-2'>
              <span className='flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'>
                <ImagePlus size={19} />
              </span>

              <h2 className='card-title'>
                {editing ? 'Editar banner' : 'Cadastrar banner'}
              </h2>
            </div>

            <p className='mt-2 text-sm text-base-content/60'>
              Configure o conteúdo, a imagem e a página em que o banner será
              apresentado.
            </p>
          </div>

          {editing && (
            <button
              type='button'
              className='btn btn-ghost btn-sm shrink-0'
              onClick={onCancel}
              disabled={saving || uploading}>
              <X size={17} />
              Cancelar edição
            </button>
          )}
        </div>

        <form onSubmit={onSubmit} className='min-w-0 space-y-7'>
          {/* DESTINO */}
          <section className='space-y-3'>
            <div>
              <h3 className='font-semibold'>Onde esse banner será exibido?</h3>
              <p className='mt-1 text-sm text-base-content/60'>
                Selecione a página de destino. Isso também ajuda a organizar a
                listagem administrativa.
              </p>
            </div>

            <div className='grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2'>
              {PLACEMENT_OPTIONS.map(option => {
                const selected = form.placement === option.value

                return (
                  <button
                    key={option.value}
                    type='button'
                    onClick={() => onChange('placement', option.value)}
                    disabled={saving || uploading}
                    className={`min-w-0 rounded-xl border p-4 text-left transition ${
                      selected
                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                        : 'border-base-300 hover:border-primary/50'
                    }`}>
                    <div className='flex items-center justify-between gap-2'>
                      <span className='font-semibold'>{option.label}</span>

                      <span
                        className={`size-4 shrink-0 rounded-full border-2 ${
                          selected
                            ? 'border-primary bg-primary ring-2 ring-primary ring-offset-2 ring-offset-base-100'
                            : 'border-base-content/30'
                        }`}
                      />
                    </div>

                    <p className='mt-1 text-xs text-base-content/60'>
                      {option.description}
                    </p>
                  </button>
                )
              })}
            </div>
          </section>

          <div className='divider my-0' />

          {/* CONTEÚDO */}
          <section className='space-y-5'>
            <div>
              <h3 className='font-semibold'>Conteúdo do banner</h3>
              <p className='mt-1 text-sm text-base-content/60'>
                Textos que serão apresentados sobre a imagem.
              </p>
            </div>

            <div className='grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='banner-title'>
                  <span className='label-text font-medium'>Título *</span>
                </label>

                <input
                  id='banner-title'
                  className={inputClass}
                  value={form.title}
                  onChange={event => onChange('title', event.target.value)}
                  placeholder='Ex.: Descubra São Francisco do Conde'
                  required
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='banner-subtitle'>
                  <span className='label-text font-medium'>Subtítulo</span>
                </label>

                <input
                  id='banner-subtitle'
                  className={inputClass}
                  value={form.subtitle}
                  onChange={event => onChange('subtitle', event.target.value)}
                  placeholder='Ex.: A Joia do Recôncavo'
                />
              </div>
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='banner-description'>
                <span className='label-text font-medium'>Descrição</span>
              </label>

              <textarea
                id='banner-description'
                className={`${textareaClass} min-h-28`}
                rows={3}
                value={form.description}
                onChange={event => onChange('description', event.target.value)}
                placeholder='Texto complementar exibido no destaque...'
              />
            </div>

            <div className='form-control min-w-0'>
              <label className='label' htmlFor='banner-alignment'>
                <span className='label-text font-medium'>
                  Posição do conteúdo
                </span>
              </label>

              <select
                id='banner-alignment'
                className={selectClass}
                value={form.alignment}
                onChange={event =>
                  onChange(
                    'alignment',
                    event.target.value as BannerFormData['alignment']
                  )
                }>
                <option value='left'>Texto à esquerda</option>
                <option value='center'>Texto centralizado</option>
                <option value='right'>Texto à direita</option>
              </select>

              <label className='label'>
                <span className='label-text-alt text-base-content/50'>
                  Define o alinhamento do título, descrição e botão sobre a
                  imagem.
                </span>
              </label>
            </div>
          </section>

          <div className='divider my-0' />

          {/* IMAGEM */}
          <section className='min-w-0 space-y-4'>
            <div>
              <h3 className='font-semibold'>Imagem do banner</h3>
              <p className='mt-1 text-sm text-base-content/60'>
                Utilize uma imagem horizontal. O Hero possui altura padronizada
                e a imagem será ajustada para preencher o espaço.
              </p>
            </div>

            <ImagePasteDropzone
              accept='image/jpeg,image/png,image/webp'
              multiple={false}
              disabled={saving || uploading}
              onFiles={onFiles}
              onInvalidFiles={onInvalidFiles}
            />

            {imagePreview ? (
              <div className='overflow-hidden rounded-xl border border-base-300 bg-base-200'>
                <div className='flex items-center justify-between gap-3 border-b border-base-300 px-4 py-3'>
                  <div className='min-w-0'>
                    <p className='font-medium'>Pré-visualização</p>
                    <p className='text-xs text-base-content/60'>
                      Imagem que será utilizada no banner.
                    </p>
                  </div>

                  <span className='badge badge-success shrink-0'>
                    Imagem selecionada
                  </span>
                </div>

                <div className='relative aspect-video w-full bg-base-300'>
                  <img
                    src={imagePreview}
                    alt={form.image?.alt || form.title || 'Preview do banner'}
                    className='size-full object-cover'
                  />
                </div>

                <div className='flex items-center justify-between gap-3 p-3'>
                  <p className='min-w-0 truncate text-xs text-base-content/60'>
                    {form.image?.alt || form.title || 'Imagem do banner'}
                  </p>

                  <button
                    type='button'
                    className='btn btn-ghost btn-xs shrink-0 text-error'
                    onClick={() => onFiles([])}
                    disabled={saving || uploading}>
                    <X size={14} />
                    Remover
                  </button>
                </div>
              </div>
            ) : (
              <div className='flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-base-300 bg-base-200/30 px-4 py-8 text-center'>
                <ImagePlus size={30} className='mb-2 text-base-content/40' />

                <p className='font-medium'>Nenhuma imagem selecionada</p>

                <p className='mt-1 text-xs text-base-content/50'>
                  Cole, arraste ou selecione uma imagem acima.
                </p>
              </div>
            )}

            <p className='text-xs leading-5 text-base-content/50'>
              Formatos aceitos: JPG, PNG e WEBP. Tamanho máximo: 10 MB.
              Recomendação: imagem horizontal em 16:9, preferencialmente 1920 ×
              1080 px.
            </p>
          </section>

          <div className='divider my-0' />

          {/* CTA */}
          <section className='space-y-5'>
            <div>
              <h3 className='font-semibold'>Botão de chamada para ação</h3>
              <p className='mt-1 text-sm text-base-content/60'>
                Opcional. Utilize para direcionar o visitante para outra página.
              </p>
            </div>

            <div className='grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='banner-cta-label'>
                  <span className='label-text font-medium'>Texto do botão</span>
                </label>

                <input
                  id='banner-cta-label'
                  className={inputClass}
                  value={form.ctaLabel}
                  onChange={event => onChange('ctaLabel', event.target.value)}
                  placeholder='Ex.: Conheça o destino'
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='banner-cta-href'>
                  <span className='label-text font-medium'>
                    Endereço do botão
                  </span>
                </label>

                <input
                  id='banner-cta-href'
                  className={inputClass}
                  value={form.ctaHref}
                  onChange={event => onChange('ctaHref', event.target.value)}
                  placeholder='/turismo ou https://...'
                />
              </div>
            </div>

            <label className='flex cursor-pointer items-center gap-3'>
              <input
                type='checkbox'
                className='checkbox checkbox-primary'
                checked={form.ctaExternal}
                onChange={event =>
                  onChange('ctaExternal', event.target.checked)
                }
              />

              <span className='label-text'>Abrir o endereço em outra aba</span>
            </label>
          </section>

          <div className='divider my-0' />

          {/* EXIBIÇÃO */}
          <section className='space-y-5'>
            <div>
              <h3 className='font-semibold'>Exibição e agendamento</h3>
              <p className='mt-1 text-sm text-base-content/60'>
                Controle a ordem, o período e a disponibilidade do banner.
              </p>
            </div>

            <div className='grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'>
              <div className='form-control min-w-0'>
                <label className='label' htmlFor='banner-order'>
                  <span className='label-text font-medium'>
                    Ordem de exibição
                  </span>
                </label>

                <input
                  id='banner-order'
                  type='number'
                  min={0}
                  className={inputClass}
                  value={form.order}
                  onChange={event =>
                    onChange('order', Number(event.target.value))
                  }
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='banner-start'>
                  <span className='label-text font-medium'>
                    Início da exibição
                  </span>
                </label>

                <input
                  id='banner-start'
                  type='datetime-local'
                  className={inputClass}
                  value={form.startsAt}
                  onChange={event => onChange('startsAt', event.target.value)}
                />
              </div>

              <div className='form-control min-w-0'>
                <label className='label' htmlFor='banner-end'>
                  <span className='label-text font-medium'>
                    Fim da exibição
                  </span>
                </label>

                <input
                  id='banner-end'
                  type='datetime-local'
                  className={inputClass}
                  value={form.endsAt}
                  onChange={event => onChange('endsAt', event.target.value)}
                />
              </div>
            </div>

            <label className='flex cursor-pointer items-center gap-3 rounded-xl border border-base-300 p-4'>
              <input
                type='checkbox'
                className='toggle toggle-primary'
                checked={form.enabled}
                onChange={event => onChange('enabled', event.target.checked)}
              />

              <span className='min-w-0'>
                <span className='block font-medium'>Banner ativo</span>
                <span className='block text-xs text-base-content/60'>
                  Permite que o banner seja exibido quando estiver dentro do
                  período configurado.
                </span>
              </span>
            </label>
          </section>

          <div className='flex min-w-0 flex-col-reverse gap-3 border-t border-base-300 pt-5 sm:flex-row sm:justify-end'>
            {editing && (
              <button
                type='button'
                className='btn btn-ghost w-full sm:w-auto'
                onClick={onCancel}
                disabled={saving || uploading}>
                Cancelar
              </button>
            )}

            <button
              type='submit'
              className='btn btn-primary w-full min-w-44 sm:w-auto'
              disabled={saving || uploading || !imagePreview}>
              {saving || uploading ? (
                <>
                  <LoaderCircle size={18} className='animate-spin' />
                  {uploading ? 'Enviando imagem...' : 'Salvando...'}
                </>
              ) : (
                <>
                  <Save size={18} />
                  {editing ? 'Salvar alterações' : 'Cadastrar banner'}
                </>
              )}
            </button>
          </div>
        </form>

        {selectedPlacement && (
          <p className='text-xs text-base-content/50'>
            Destino selecionado: {selectedPlacement.label}
          </p>
        )}
      </div>
    </section>
  )
}
