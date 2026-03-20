'use client'

import { NodeViewWrapper } from '@tiptap/react'
import { X } from 'lucide-react'

export default function ImageView({ node, deleteNode }: any) {
  return (
    <NodeViewWrapper className="my-4 relative group inline-block w-full">
      <div className="relative inline-block max-w-full">
        <img
          src={node.attrs.src}
          alt={node.attrs.alt || ''}
          title={node.attrs.title || ''}
          className="max-w-full rounded-lg"
        />
        <button
          contentEditable={false}
          onClick={deleteNode}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-black/60 hover:bg-black/80 transition-all p-1.5 rounded-full"
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>
    </NodeViewWrapper>
  )
}
