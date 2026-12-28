'use client'

import { useEffect, useRef } from 'react'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from 'lucide-react'

import { useEditor, EditorContent } from '@tiptap/react'
import type { JSONContent } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'

import ArticleImageExtension from './article-image-extension'

export interface UploadedArticleImage {
  url: string
  fileId: string
  alt?: string
  width?: number
  height?: number
}

interface ArticleEditorProps {
  content: JSONContent
  onChange: (content: JSONContent) => void
  onUploadImage: (file: File) => Promise<UploadedArticleImage>
  editable?: boolean
}

export default function ArticleEditor({
  content,
  onChange,
  onUploadImage,
  editable = true,
}: ArticleEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const editor = useEditor({
    immediatelyRender: false,
    editable,

    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: {
          rel: 'noopener noreferrer nofollow',
          target: '_blank',
        },
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Placeholder.configure({
        placeholder: 'Comece a escrever seu artigo...',
      }),
      CharacterCount,
      ArticleImageExtension,
    ],

    content,

    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getJSON())
    },

    editorProps: {
      attributes: {
        class: 'article-editor-content focus:outline-none',
      },

      handlePaste: (_view, event) => {
        const files = Array.from(event.clipboardData?.files ?? [])
        const image = files.find(file => file.type.startsWith('image/'))

        if (!image) return false

        event.preventDefault()
        void insertUploadedImage(image)

        return true
      },

      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? [])
        const image = files.find(file => file.type.startsWith('image/'))

        if (!image) return false

        event.preventDefault()

        const coordinates = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        })

        if (coordinates) {
          void insertUploadedImage(image, coordinates.pos)
        } else {
          void insertUploadedImage(image)
        }

        return true
      },
    },
  })

  useEffect(() => {
    if (!editor) return

    const currentContent = JSON.stringify(editor.getJSON())
    const incomingContent = JSON.stringify(content)

    if (currentContent !== incomingContent) {
      editor.commands.setContent(content)
    }
  }, [editor, content])

  useEffect(() => {
    editor?.setEditable(editable)
  }, [editor, editable])

  if (!editor) {
    return (
      <div className="flex min-h-[380px] items-center justify-center rounded-2xl border border-base-300 bg-base-100">
        <span className="loading loading-spinner loading-md text-primary" />
      </div>
    )
  }

  const activeEditor = editor

  async function insertUploadedImage(file: File, position?: number) {
    if (!editable) return

    if (!file.type.startsWith('image/')) return

    if (file.size > 10 * 1024 * 1024) {
      window.alert('A imagem deve ter no máximo 10 MB.')
      return
    }

    try {
      const image = await onUploadImage(file)

      const imageNode: JSONContent = {
        type: 'articleImage',
        attrs: {
          src: image.url,
          alt: image.alt || file.name,
          fileId: image.fileId,
          width: image.width ?? null,
          height: image.height ?? null,
        },
      }

      if (typeof position === 'number') {
        activeEditor
          .chain()
          .focus()
          .insertContentAt(position, imageNode)
          .run()
      } else {
        activeEditor
          .chain()
          .focus()
          .insertContent(imageNode)
          .run()
      }
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : 'Não foi possível enviar a imagem.',
      )
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (file) {
      void insertUploadedImage(file)
    }

    event.target.value = ''
  }

  function addLink() {
    const previousUrl = activeEditor.getAttributes('link').href as
      | string
      | undefined

    const url = window.prompt(
      'Informe o endereço do link:',
      previousUrl ?? '',
    )

    if (url === null) return

    if (!url.trim()) {
      activeEditor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }

    const normalizedUrl = /^(https?:\/\/|mailto:)/i.test(url)
      ? url
      : `https://${url}`

    activeEditor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({ href: normalizedUrl })
      .run()
  }

  const buttons = [
    {
      label: 'Negrito',
      icon: Bold,
      active: activeEditor.isActive('bold'),
      disabled: !activeEditor.can().chain().focus().toggleBold().run(),
      action: () => activeEditor.chain().focus().toggleBold().run(),
    },
    {
      label: 'Itálico',
      icon: Italic,
      active: activeEditor.isActive('italic'),
      disabled: !activeEditor.can().chain().focus().toggleItalic().run(),
      action: () => activeEditor.chain().focus().toggleItalic().run(),
    },
    {
      label: 'Sublinhado',
      icon: UnderlineIcon,
      active: activeEditor.isActive('underline'),
      disabled: !activeEditor.can().chain().focus().toggleUnderline().run(),
      action: () => activeEditor.chain().focus().toggleUnderline().run(),
    },
    {
      label: 'Tachado',
      icon: Strikethrough,
      active: activeEditor.isActive('strike'),
      disabled: !activeEditor.can().chain().focus().toggleStrike().run(),
      action: () => activeEditor.chain().focus().toggleStrike().run(),
    },
    {
      label: 'Título 1',
      icon: Heading1,
      active: activeEditor.isActive('heading', { level: 1 }),
      disabled: false,
      action: () =>
        activeEditor.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      label: 'Título 2',
      icon: Heading2,
      active: activeEditor.isActive('heading', { level: 2 }),
      disabled: false,
      action: () =>
        activeEditor.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      label: 'Título 3',
      icon: Heading3,
      active: activeEditor.isActive('heading', { level: 3 }),
      disabled: false,
      action: () =>
        activeEditor.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      label: 'Lista',
      icon: List,
      active: activeEditor.isActive('bulletList'),
      disabled: false,
      action: () => activeEditor.chain().focus().toggleBulletList().run(),
    },
    {
      label: 'Lista numerada',
      icon: ListOrdered,
      active: activeEditor.isActive('orderedList'),
      disabled: false,
      action: () => activeEditor.chain().focus().toggleOrderedList().run(),
    },
    {
      label: 'Citação',
      icon: Quote,
      active: activeEditor.isActive('blockquote'),
      disabled: false,
      action: () => activeEditor.chain().focus().toggleBlockquote().run(),
    },
    {
      label: 'Alinhar à esquerda',
      icon: AlignLeft,
      active: activeEditor.isActive({ textAlign: 'left' }),
      disabled: false,
      action: () => activeEditor.chain().focus().setTextAlign('left').run(),
    },
    {
      label: 'Centralizar',
      icon: AlignCenter,
      active: activeEditor.isActive({ textAlign: 'center' }),
      disabled: false,
      action: () => activeEditor.chain().focus().setTextAlign('center').run(),
    },
    {
      label: 'Alinhar à direita',
      icon: AlignRight,
      active: activeEditor.isActive({ textAlign: 'right' }),
      disabled: false,
      action: () => activeEditor.chain().focus().setTextAlign('right').run(),
    },
  ]

  const characterCount = activeEditor.storage.characterCount.characters()
  const wordCount = activeEditor.storage.characterCount.words()

  return (
    <section className="overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
      <div className="flex flex-wrap items-center gap-1 border-b border-base-300 bg-base-200/70 p-2">
        {buttons.map(({ label, icon: Icon, active, disabled, action }) => (
          <button
            key={label}
            type="button"
            title={label}
            aria-label={label}
            disabled={!editable || disabled}
            onClick={action}
            className={`btn btn-square btn-sm ${
              active ? 'btn-primary' : 'btn-ghost'
            }`}
          >
            <Icon size={17} />
          </button>
        ))}

        <span className="mx-1 h-6 w-px bg-base-300" />

        <button
          type="button"
          title="Adicionar link"
          aria-label="Adicionar link"
          disabled={!editable}
          onClick={addLink}
          className={`btn btn-square btn-sm ${
            activeEditor.isActive('link') ? 'btn-primary' : 'btn-ghost'
          }`}
        >
          <LinkIcon size={17} />
        </button>

        <button
          type="button"
          title="Remover link"
          aria-label="Remover link"
          disabled={!editable || !activeEditor.isActive('link')}
          onClick={() => activeEditor.chain().focus().unsetLink().run()}
          className="btn btn-ghost btn-square btn-sm"
        >
          <Unlink size={17} />
        </button>

        <span className="mx-1 h-6 w-px bg-base-300" />

        <button
          type="button"
          title="Inserir imagem no texto"
          aria-label="Inserir imagem no texto"
          disabled={!editable}
          onClick={() => fileInputRef.current?.click()}
          className="btn btn-outline btn-sm gap-2"
        >
          <ImagePlus size={17} />
          Imagem
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        <span className="mx-1 h-6 w-px bg-base-300" />

        <button
          type="button"
          title="Desfazer"
          aria-label="Desfazer"
          disabled={!editable || !activeEditor.can().undo()}
          onClick={() => activeEditor.chain().focus().undo().run()}
          className="btn btn-ghost btn-square btn-sm"
        >
          <Undo2 size={17} />
        </button>

        <button
          type="button"
          title="Refazer"
          aria-label="Refazer"
          disabled={!editable || !activeEditor.can().redo()}
          onClick={() => activeEditor.chain().focus().redo().run()}
          className="btn btn-ghost btn-square btn-sm"
        >
          <Redo2 size={17} />
        </button>
      </div>

      <EditorContent editor={activeEditor} />

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-base-300 bg-base-200/40 px-4 py-3 text-xs text-base-content/55">
        <span>{wordCount} palavras</span>
        <span>{characterCount} caracteres</span>
        <span>Você também pode colar imagens diretamente no texto.</span>
      </footer>

      <style jsx global>{`
        .article-editor-content {
          min-height: 420px;
          padding: 28px;
          outline: none;
          line-height: 1.85;
          color: hsl(var(--bc));
        }

        .article-editor-content p {
          margin: 0 0 1.1rem;
        }

        .article-editor-content h1 {
          font-size: 2rem;
          font-weight: 800;
          line-height: 1.25;
          margin: 1.6rem 0 1rem;
        }

        .article-editor-content h2 {
          font-size: 1.6rem;
          font-weight: 750;
          line-height: 1.3;
          margin: 1.5rem 0 0.9rem;
        }

        .article-editor-content h3 {
          font-size: 1.25rem;
          font-weight: 700;
          margin: 1.3rem 0 0.7rem;
        }

        .article-editor-content ul {
          list-style: disc;
          padding-left: 1.5rem;
          margin: 1rem 0;
        }

        .article-editor-content ol {
          list-style: decimal;
          padding-left: 1.5rem;
          margin: 1rem 0;
        }

        .article-editor-content blockquote {
          border-left: 4px solid #c49a50;
          margin: 1.6rem 0;
          padding: 0.7rem 1.1rem;
          color: hsl(var(--bc) / 0.72);
          background: hsl(var(--b2) / 0.6);
          border-radius: 0 0.75rem 0.75rem 0;
        }

        .article-editor-content a {
          color: #244a68;
          text-decoration: underline;
        }

        .article-editor-content .article-body-image {
          display: block;
          max-width: 100%;
          height: auto;
          max-height: 680px;
          object-fit: contain;
          margin: 2rem auto;
          border-radius: 1rem;
          box-shadow: 0 12px 35px rgb(0 0 0 / 0.1);
        }

        .article-editor-content p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: hsl(var(--bc) / 0.35);
          pointer-events: none;
          height: 0;
        }

        .article-editor-content > *:last-child {
          margin-bottom: 0;
        }
      `}</style>
    </section>
  )
}