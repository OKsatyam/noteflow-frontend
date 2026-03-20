import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import ToggleBlockView from '../ToggleBlockView'

export const ToggleBlock = Node.create({
  name: 'toggleBlock',
  group: 'block',
  content: 'block+',
  defining: true,
  isolating: true,

  addAttributes() {
    return {
      isOpen: {
        default: true,
        parseHTML: (element: HTMLElement) =>
          element.getAttribute('data-open') !== 'false',
        renderHTML: (attributes: Record<string, any>) => ({
          'data-open': String(attributes.isOpen),
        }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-type="toggle-block"]' }]
  },

  renderHTML({ HTMLAttributes }: { HTMLAttributes: Record<string, any> }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-type': 'toggle-block' }),
      0,
    ]
  },

  addNodeView() {
    return ReactNodeViewRenderer(ToggleBlockView)
  },
})