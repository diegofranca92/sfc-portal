import { Node, mergeAttributes } from '@tiptap/core'

const ArticleImageExtension = Node.create({
  name: 'articleImage',

  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      alt: {
        default: '',
      },
      title: {
        default: null,
      },
      fileId: {
        default: null,
        parseHTML: element => element.getAttribute('data-file-id'),
        renderHTML: attributes =>
          attributes.fileId
            ? { 'data-file-id': attributes.fileId }
            : {},
      },
      width: {
        default: null,
      },
      height: {
        default: null,
      },
    }
  },

  parseHTML() {
    return [
      { tag: 'img[data-article-image]' },
      { tag: 'img' },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'img',
      mergeAttributes(HTMLAttributes, {
        'data-article-image': 'true',
        class: 'article-body-image',
        loading: 'lazy',
      }),
    ]
  },
})

export default ArticleImageExtension