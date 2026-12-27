
'use client'

import { useEffect, useState, type ReactNode } from 'react'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'

import type { JSONContent } from '@tiptap/core'

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading1,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2
} from 'lucide-react'

interface ArticleEditorProps {
  content?: JSONContent
  onChange: (content: JSONContent) => void
  editable?: boolean
}

interface ToolbarButtonProps {
  label: string
  active?: boolean
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}

interface EditorCounts {
  characters: number
  words: number
}

function ToolbarButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={[
        'btn btn-ghost btn-sm btn-square',
        active ? 'bg-primary/10 text-primary' : '',
        disabled ? 'opacity-40' : ''
      ].join(' ')}
    >
      {children}
    </button>
  )
}

export default function ArticleEditor({
  content,
  onChange,
  editable = true
}: ArticleEditorProps) {
  const [counts, setCounts] = useState<EditorCounts>({
    characters: 0,
    words: 0
  })

  const editor = useEditor({
    immediatelyRender: false,
    editable,

    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3]
        }
      }),

      Underline,

      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: 'noopener noreferrer nofollow',
          target: '_blank'
        }
      }),

      TextAlign.configure({
        types: ['heading', 'paragraph']
      }),

      Placeholder.configure({
        placeholder:
          'Comece a escrever seu artigo. Desenvolva a história, apresente informações e organize o conteúdo...'
      }),

      CharacterCount.configure({
        wordCounter: (text) =>
          text.trim().split(/\s+/u).filter(Boolean).length
      })
    ],

    content: content ?? {
      type: 'doc',
      content: [{ type: 'paragraph' }]
    },

    onUpdate({ editor }) {
      onChange(editor.getJSON())
    },

    editorProps: {
      attributes: {
        class:
          'prose prose-lg max-w-none min-h-[480px] px-6 py-8 focus:outline-none prose-headings:text-base-content prose-p:text-base-content/85 prose-a:text-primary'
      }
    }
  })

  // Atualiza os contadores quando o conteúdo do editor muda.
  useEffect(() => {
    if (!editor) return

    const currentEditor = editor

    function updateCounts() {
      setCounts({
        characters: currentEditor.storage.characterCount.characters(),
        words: currentEditor.storage.characterCount.words()
      })
    }

    // Calcula os números também para artigos já carregados.
    updateCounts()

    currentEditor.on('update', updateCounts)

    return () => {
      currentEditor.off('update', updateCounts)
    }
  }, [editor])

  if (!editor) {
    return (
      <div className="min-h-[480px] animate-pulse rounded-xl bg-base-200" />
    )
  }

  function addLink() {
    if (!editor) return

    const previousUrl = editor.getAttributes('link').href ?? ''
    const url = window.prompt('Informe o endereço do link:', previousUrl)

    if (url === null) return

    if (!url.trim()) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }

    editor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({ href: url.trim() })
      .run()
  }

  const numberFormatter = new Intl.NumberFormat('pt-BR')

  return (
    <section className="overflow-hidden rounded-2xl border border-base-300 bg-base-100">
      <div className="flex flex-wrap items-center gap-1 border-b border-base-300 bg-base-200/60 p-2">
        <ToolbarButton
          label="Desfazer"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo2 size={17} />
        </ToolbarButton>

        <ToolbarButton
          label="Refazer"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo2 size={17} />
        </ToolbarButton>

        <span className="mx-1 h-6 w-px bg-base-300" />

        <ToolbarButton
          label="Título principal"
          active={editor.isActive('heading', { level: 1 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
        >
          <Heading1 size={18} />
        </ToolbarButton>

        <ToolbarButton
          label="Subtítulo"
          active={editor.isActive('heading', { level: 2 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 size={18} />
        </ToolbarButton>

        <span className="mx-1 h-6 w-px bg-base-300" />

        <ToolbarButton
          label="Negrito"
          active={editor.isActive('bold')}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold size={17} />
        </ToolbarButton>

        <ToolbarButton
          label="Itálico"
          active={editor.isActive('italic')}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic size={17} />
        </ToolbarButton>

        <ToolbarButton
          label="Sublinhado"
          active={editor.isActive('underline')}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon size={17} />
        </ToolbarButton>

        <ToolbarButton
          label="Tachado"
          active={editor.isActive('strike')}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough size={17} />
        </ToolbarButton>

        <span className="mx-1 h-6 w-px bg-base-300" />

        <ToolbarButton
          label="Lista com marcadores"
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List size={17} />
        </ToolbarButton>

        <ToolbarButton
          label="Lista numerada"
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered size={17} />
        </ToolbarButton>

        <ToolbarButton
          label="Citação"
          active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote size={17} />
        </ToolbarButton>

        <span className="mx-1 h-6 w-px bg-base-300" />

        <ToolbarButton
          label="Alinhar à esquerda"
          active={editor.isActive({ textAlign: 'left' })}
          onClick={() =>
            editor.chain().focus().setTextAlign('left').run()
          }
        >
          <AlignLeft size={17} />
        </ToolbarButton>

        <ToolbarButton
          label="Centralizar"
          active={editor.isActive({ textAlign: 'center' })}
          onClick={() =>
            editor.chain().focus().setTextAlign('center').run()
          }
        >
          <AlignCenter size={17} />
        </ToolbarButton>

        <ToolbarButton
          label="Alinhar à direita"
          active={editor.isActive({ textAlign: 'right' })}
          onClick={() =>
            editor.chain().focus().setTextAlign('right').run()
          }
        >
          <AlignRight size={17} />
        </ToolbarButton>

        <ToolbarButton
          label="Inserir link"
          active={editor.isActive('link')}
          onClick={addLink}
        >
          <Link2 size={17} />
        </ToolbarButton>
      </div>

      <EditorContent editor={editor} />

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-base-300 bg-base-200/40 px-5 py-3 text-xs text-base-content/55">
        <span>Editor de conteúdo do portal SFC</span>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            {numberFormatter.format(counts.words)}{' '}
            {counts.words === 1 ? 'palavra' : 'palavras'}
          </span>

          <span>
            {numberFormatter.format(counts.characters)}{' '}
            {counts.characters === 1 ? 'caractere' : 'caracteres'}
          </span>
        </div>
      </footer>

      <style jsx global>{`
        .tiptap p.is-editor-empty:first-child::before {
          color: hsl(var(--bc) / 0.35);
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }

        .tiptap h1 {
          font-size: 2rem;
          font-weight: 700;
          line-height: 1.2;
          margin: 1.5rem 0 1rem;
        }

        .tiptap h2 {
          font-size: 1.5rem;
          font-weight: 700;
          line-height: 1.3;
          margin: 1.5rem 0 0.75rem;
        }

        .tiptap h3 {
          font-size: 1.2rem;
          font-weight: 700;
          margin: 1.25rem 0 0.5rem;
        }

        .tiptap p {
          line-height: 1.85;
          margin: 0.75rem 0;
        }

        .tiptap blockquote {
          border-left: 3px solid #c49a50;
          margin: 1.5rem 0;
          padding-left: 1rem;
          color: hsl(var(--bc) / 0.7);
        }

        .tiptap ul,
        .tiptap ol {
          padding-left: 1.5rem;
          margin: 1rem 0;
        }

        .tiptap ul {
          list-style: disc;
        }

        .tiptap ol {
          list-style: decimal;
        }

        .tiptap a {
          color: #173f38;
          text-decoration: underline;
        }

        .tiptap > *:first-child {
          margin-top: 0;
        }
      `}</style>
    </section>
  )
}
