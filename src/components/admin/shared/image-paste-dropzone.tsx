'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent
} from 'react'

import { ClipboardPaste, ImagePlus, UploadCloud } from 'lucide-react'

interface ImagePasteDropzoneProps {
  onFiles: (files: File[]) => void
  onInvalidFiles?: (message: string) => void
  multiple?: boolean
  disabled?: boolean
  accept?: string
  maxSizeMB?: number
}

export function ImagePasteDropzone({
  onFiles,
  onInvalidFiles,
  multiple = true,
  disabled = false,
  accept = 'image/jpeg,image/png,image/webp',
  maxSizeMB = 10
}: ImagePasteDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const processFiles = useCallback(
    (incomingFiles: File[]) => {
      if (disabled || incomingFiles.length === 0) return

      const acceptedTypes = accept.split(',').map(type => type.trim())

      const validFiles: File[] = []
      const invalidFiles: File[] = []

      incomingFiles.forEach(file => {
        const validType = acceptedTypes.some(type => {
          if (type === 'image/*') {
            return file.type.startsWith('image/')
          }

          return type === file.type
        })

        if (!validType || !file.type.startsWith('image/')) {
          invalidFiles.push(file)
          return
        }

        if (file.size > maxSizeMB * 1024 * 1024) {
          invalidFiles.push(file)
          return
        }

        validFiles.push(file)
      })

      if (validFiles.length > 0) {
        onFiles(multiple ? validFiles : validFiles.slice(0, 1))
      }

      if (invalidFiles.length > 0) {
        onInvalidFiles?.(
          'Algumas imagens foram ignoradas. Utilize formatos permitidos e arquivos de até ' +
            `${maxSizeMB} MB.`
        )
      }
    },
    [accept, disabled, maxSizeMB, multiple, onFiles, onInvalidFiles]
  )

  useEffect(() => {
    function handlePaste(event: ClipboardEvent) {
      if (disabled) return

      const items = event.clipboardData?.items
      if (!items) return

      const files: File[] = []

      Array.from(items).forEach(item => {
        if (item.kind !== 'file' || !item.type.startsWith('image/')) return

        const file = item.getAsFile()
        if (!file) return

        const extension = file.type.split('/')[1] || 'png'
        const namedFile = new File(
          [file],
          file.name || `imagem-colada-${Date.now()}.${extension}`,
          { type: file.type }
        )

        files.push(namedFile)
      })

      if (files.length === 0) return

      event.preventDefault()
      processFiles(files)
    }

    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [disabled, processFiles])

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)

    if (disabled) return

    processFiles(Array.from(event.dataTransfer.files))
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    processFiles(Array.from(event.target.files ?? []))
    event.target.value = ''
  }

  return (
    <div
      onDragEnter={event => {
        event.preventDefault()
        if (!disabled) setDragging(true)
      }}
      onDragOver={event => {
        event.preventDefault()
        if (!disabled) setDragging(true)
      }}
      onDragLeave={event => {
        event.preventDefault()
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setDragging(false)
        }
      }}
      onDrop={handleDrop}
      className={`
        relative flex min-w-0 flex-col items-center justify-center
        gap-3 rounded-xl border-2 border-dashed p-6 text-center
        transition-all duration-200
        ${
          dragging
            ? 'border-primary bg-primary/10 scale-[1.005]'
            : 'border-base-300 bg-base-200/30 hover:border-primary/50'
        }
        ${disabled ? 'cursor-not-allowed opacity-50' : ''}
      `}>
      <input
        ref={inputRef}
        type='file'
        accept={accept}
        multiple={multiple}
        className='hidden'
        onChange={handleFileChange}
        disabled={disabled}
      />

      <div className='flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary'>
        {dragging ? <UploadCloud size={28} /> : <ImagePlus size={28} />}
      </div>

      <div className='space-y-1'>
        <p className='font-semibold'>
          {dragging ? 'Solte as imagens aqui' : 'Adicione suas imagens'}
        </p>
        <p className='text-sm text-base-content/60'>
          Arraste arquivos, clique para selecionar ou cole uma imagem.
        </p>
        <p className='flex items-center justify-center gap-1 text-xs text-primary'>
          <ClipboardPaste size={14} />
          Dica: copie uma imagem e pressione Ctrl + V
        </p>
      </div>

      <button
        type='button'
        className='btn btn-outline btn-primary btn-sm'
        onClick={() => inputRef.current?.click()}
        disabled={disabled}>
        <ImagePlus size={16} />
        Selecionar {multiple ? 'imagens' : 'imagem'}
      </button>

      <p className='text-xs text-base-content/50'>
        JPG, PNG ou WebP · Máximo de {maxSizeMB} MB por imagem
      </p>
    </div>
  )
}
