'use client'

import { Editor } from '@tiptap/react'
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface TocItem {
  id: string
  text: string
  level: number
}

interface TocPanelProps {
  editor: Editor | null
  isCollapsed: boolean
  onToggle: () => void
}

const extractHeadings = (editor: Editor): TocItem[] => {
  const headings: TocItem[] = []
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === 'heading') {
      const text = node.textContent
      if (text.trim()) {
        headings.push({ id: `heading-${pos}`, text, level: node.attrs.level })
      }
    }
  })
  return headings
}

export function TocPanel({ editor, isCollapsed, onToggle }: TocPanelProps) {
  const [items, setItems] = useState<TocItem[]>([])

  useEffect(() => {
    if (!editor) return

    // Extract immediately
    setItems(extractHeadings(editor))

    const updateToc = () => {
      // Small timeout to ensure editor state is settled after update
      setTimeout(() => {
        setItems(extractHeadings(editor))
      }, 50)
    }

    editor.on('update', updateToc)

    return () => {
      editor.off('update', updateToc)
    }
  }, [editor])

  const scrollToHeading = (text: string) => {
    const editorEl = document.querySelector('.tiptap-editor')
    if (!editorEl) return
    const headingEls = editorEl.querySelectorAll('h1, h2, h3')
    for (const el of Array.from(headingEls)) {
      if (el.textContent?.trim() === text.trim()) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        break
      }
    }
  }

  return (
    <motion.div
      animate={{ width: isCollapsed ? 0 : 240 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="hidden lg:flex flex-col flex-shrink-0 overflow-hidden border-r border-white/[0.06] bg-[#0a0a0a] relative"
    >
      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-6 z-10 w-6 h-6 rounded-full bg-[#1a1a1a] border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors shadow-lg"
      >
        {isCollapsed
          ? <ChevronRight className="w-3 h-3 text-gray-400" />
          : <ChevronLeft className="w-3 h-3 text-gray-400" />
        }
      </button>

      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="flex flex-col h-full overflow-y-auto px-4 py-6 w-[240px]"
          >
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">
              On this page
            </p>
            {items.length === 0 ? (
              <p className="text-xs text-gray-600 italic">
                Add headings to see outline
              </p>
            ) : (
              <div className="flex flex-col gap-1">
                {items.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => scrollToHeading(item.text)}
                    style={{ paddingLeft: `${(item.level - 1) * 12 + 8}px` }}
                    className="text-left text-xs text-gray-500 hover:text-gray-200 transition-colors py-1 truncate rounded hover:bg-white/5 pr-2"
                  >
                    {item.text}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
