"use client"

import { BubbleMenu } from '@tiptap/react/menus'
import { Editor } from '@tiptap/react'
import { motion } from 'framer-motion'
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough, Code, Link, Baseline,
  Heading1, Heading2, Heading3, Quote, AlignLeft, AlignCenter, AlignRight
} from 'lucide-react'
import { useState, useRef, useCallback } from 'react'

interface FloatingToolbarProps {
  editor: Editor
}

export const FloatingToolbar = ({ editor }: FloatingToolbarProps) => {
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const linkInputRef = useRef<HTMLInputElement>(null)

  const openLinkDialog = useCallback(() => {
    const existingUrl = (editor.getAttributes('link').href as string) || ''
    setLinkUrl(existingUrl)
    setShowLinkDialog(true)
    setTimeout(() => linkInputRef.current?.focus(), 50)
  }, [editor])

  const applyLink = useCallback(() => {
    if (linkUrl.trim()) {
      const url = /^https?:\/\//i.test(linkUrl.trim())
        ? linkUrl.trim()
        : `https://${linkUrl.trim()}`
      editor.chain().focus().setLink({ href: url, target: '_blank' }).run()
    } else {
      editor.chain().focus().unsetLink().run()
    }
    setShowLinkDialog(false)
    setLinkUrl('')
  }, [editor, linkUrl])

  const removeLink = useCallback(() => {
    editor.chain().focus().unsetLink().run()
    setShowLinkDialog(false)
    setLinkUrl('')
  }, [editor])

  if (!editor) return null

  const blockButtons = [
    { name: 'h1', icon: <Heading1 className="w-4 h-4" />, action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: { heading: { level: 1 } } },
    { name: 'h2', icon: <Heading2 className="w-4 h-4" />, action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: { heading: { level: 2 } } },
    { name: 'h3', icon: <Heading3 className="w-4 h-4" />, action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: { heading: { level: 3 } } },
    { name: 'quote', icon: <Quote className="w-4 h-4" />, action: () => editor.chain().focus().toggleBlockquote().run(), active: 'blockquote' },
    { name: 'left', icon: <AlignLeft className="w-4 h-4" />, action: () => editor.chain().focus().setTextAlign('left').run(), active: { textAlign: 'left' } },
    { name: 'center', icon: <AlignCenter className="w-4 h-4" />, action: () => editor.chain().focus().setTextAlign('center').run(), active: { textAlign: 'center' } },
    { name: 'right', icon: <AlignRight className="w-4 h-4" />, action: () => editor.chain().focus().setTextAlign('right').run(), active: { textAlign: 'right' } },
  ]

  return (
    <BubbleMenu editor={editor}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="flex flex-col bg-[#1a1a1a]/95 backdrop-blur shadow-2xl border border-white/10 rounded-xl overflow-visible p-1 gap-1 relative"
      >
        {/* Row 1: inline marks */}
        <div className="flex items-center gap-1">
          {/* Bold */}
          <button
            onClick={() => editor.chain().focus().toggleBold().run()}
            data-active={editor.isActive('bold') ? 'true' : 'false'}
            className="p-1.5 rounded-md hover:bg-white/10 data-[active=true]:bg-purple-600/30 data-[active=true]:text-purple-400 text-gray-300 transition-colors"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          {/* Italic */}
          <button
            onClick={() => editor.chain().focus().toggleItalic().run()}
            data-active={editor.isActive('italic') ? 'true' : 'false'}
            className="p-1.5 rounded-md hover:bg-white/10 data-[active=true]:bg-purple-600/30 data-[active=true]:text-purple-400 text-gray-300 transition-colors"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          {/* Underline */}
          <button
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            data-active={editor.isActive('underline') ? 'true' : 'false'}
            className="p-1.5 rounded-md hover:bg-white/10 data-[active=true]:bg-purple-600/30 data-[active=true]:text-purple-400 text-gray-300 transition-colors"
            title="Underline"
          >
            <UnderlineIcon className="w-4 h-4" />
          </button>
          {/* Strikethrough */}
          <button
            onClick={() => editor.chain().focus().toggleStrike().run()}
            data-active={editor.isActive('strike') ? 'true' : 'false'}
            className="p-1.5 rounded-md hover:bg-white/10 data-[active=true]:bg-purple-600/30 data-[active=true]:text-purple-400 text-gray-300 transition-colors"
            title="Strikethrough"
          >
            <Strikethrough className="w-4 h-4" />
          </button>
          {/* Inline code */}
          <button
            onClick={() => editor.chain().focus().toggleCode().run()}
            data-active={editor.isActive('code') ? 'true' : 'false'}
            className="p-1.5 rounded-md hover:bg-white/10 data-[active=true]:bg-purple-600/30 data-[active=true]:text-purple-400 text-gray-300 transition-colors"
            title="Inline Code"
          >
            <Code className="w-4 h-4" />
          </button>
          {/* Highlight */}
          <button
            onClick={() => editor.chain().focus().toggleHighlight({ color: '#8b5cf6' }).run()}
            data-active={editor.isActive('highlight') ? 'true' : 'false'}
            className="p-1.5 rounded-md hover:bg-white/10 data-[active=true]:bg-purple-600/30 data-[active=true]:text-purple-400 text-gray-300 transition-colors"
            title="Highlight"
          >
            <Baseline className="w-4 h-4 text-purple-400" />
          </button>
          {/* ── Link button with popup ── */}
          <div className="relative">
            <button
              onClick={openLinkDialog}
              data-active={editor.isActive('link') ? 'true' : 'false'}
              className="p-1.5 rounded-md hover:bg-white/10 data-[active=true]:bg-purple-600/30 data-[active=true]:text-purple-400 text-gray-300 transition-colors"
              title="Link (Ctrl+K)"
            >
              <Link className="w-4 h-4" />
            </button>
            {showLinkDialog && (
              <div
                className="absolute left-0 top-full mt-2 bg-[#1a1a1a] border border-white/10 rounded-lg shadow-2xl p-3 z-[200] w-72"
                onMouseDown={e => e.stopPropagation()}
              >
                <p className="text-xs text-gray-400 mb-2">Link URL</p>
                <input
                  ref={linkInputRef}
                  value={linkUrl}
                  onChange={e => setLinkUrl(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') { e.preventDefault(); applyLink() }
                    if (e.key === 'Escape') { setShowLinkDialog(false) }
                  }}
                  placeholder="https://example.com"
                  className="w-full bg-[#080808] border border-white/10 rounded-md px-3 py-2 text-sm text-white placeholder-gray-600 outline-none focus:border-purple-500/50 mb-2"
                />
                <div className="flex gap-2">
                  <button
                    onClick={applyLink}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-xs py-1.5 rounded-md transition-colors"
                  >
                    Apply
                  </button>
                  {editor.isActive('link') && (
                    <button
                      onClick={removeLink}
                      className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs py-1.5 rounded-md transition-colors"
                    >
                      Remove
                    </button>
                  )}
                  <button
                    onClick={() => { setShowLinkDialog(false); setLinkUrl('') }}
                    className="px-3 bg-white/5 hover:bg-white/10 text-gray-400 text-xs py-1.5 rounded-md transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-white/10 w-full mx-auto" />

        {/* Row 2: block controls */}
        <div className="flex items-center gap-1">
          {blockButtons.map(btn => (
            <button
              key={btn.name}
              onClick={btn.action}
              data-active={
                typeof btn.active === 'string'
                  ? editor.isActive(btn.active) ? 'true' : 'false'
                  : editor.isActive(Object.keys(btn.active)[0], Object.values(btn.active)[0]) ? 'true' : 'false'
              }
              className="p-1.5 rounded-md hover:bg-white/10 data-[active=true]:bg-purple-600/30 data-[active=true]:text-purple-400 text-gray-300 transition-colors"
            >
              {btn.icon}
            </button>
          ))}
        </div>
      </motion.div>
    </BubbleMenu>
  )
}
