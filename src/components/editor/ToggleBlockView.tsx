'use client'

import { NodeViewWrapper, NodeViewContent } from '@tiptap/react'
import { useState } from 'react'
import { ChevronRight, X } from 'lucide-react'
import { motion } from 'framer-motion'

export default function ToggleBlockView({ node, updateAttributes, deleteNode }: any) {
  const [isOpen, setIsOpen] = useState<boolean>(node.attrs.isOpen ?? true)

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const next = !isOpen
    setIsOpen(next)
    updateAttributes({ isOpen: next })
  }

  return (
    <NodeViewWrapper as="div" className="my-2 w-full">
      <div className="relative group/toggle w-full flex items-start gap-2">

        {/* Arrow toggle button */}
        <button
          contentEditable={false}
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleToggle}
          className="flex-shrink-0 mt-1 p-0.5 rounded hover:bg-white/10 transition-colors select-none cursor-pointer z-10"
        >
          <motion.div
            animate={{ rotate: isOpen ? 90 : 0 }}
            transition={{ duration: 0.15 }}
          >
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </motion.div>
        </button>

        {/* Delete button */}
        <button
          contentEditable={false}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => deleteNode()}
          className="absolute right-0 top-0 opacity-0 group-hover/toggle:opacity-100 p-1 hover:bg-white/10 rounded transition-opacity z-10"
        >
          <X className="w-3 h-3 text-gray-400" />
        </button>

        {/* Content — NodeViewContent never inside contentEditable=false */}
        <div
          className="flex-1 min-w-0 w-full"
          style={{
            maxHeight: isOpen ? '9999px' : '0px',
            overflow: 'hidden',
            opacity: isOpen ? 1 : 0,
            transition: 'max-height 0.25s ease, opacity 0.2s ease',
            pointerEvents: isOpen ? 'auto' : 'none',
          }}
        >
          <NodeViewContent className="outline-none w-full min-h-[1.5em]" />
        </div>

      </div>
    </NodeViewWrapper>
  )
}