"use client"

import { Editor } from '@tiptap/react'
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough, Code, Link2,
  Image as ImageIcon, Video, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, CheckSquare, Table as TableIcon, Sigma, Undo2, Redo2,
  Maximize2, ChevronDown, Trash2, Plus, Loader2
} from 'lucide-react'
import { useState, useRef, useEffect, useCallback } from 'react'
import { toast } from 'sonner'
import type { Theme } from './TiptapEditor'
import { useImageUpload } from '@/hooks/useImageUpload'

interface DocToolbarProps {
  editor: Editor | null
  isFocusMode: boolean
  setFocusMode: (v: boolean) => void
  theme: Theme
  onCycleTheme: () => void
}

const BLOCK_TYPES = [
  { label: 'Paragraph', action: (e: Editor) => e.chain().focus().setParagraph().run(), isActive: (e: Editor) => e.isActive('paragraph') },
  { label: 'Heading 1', action: (e: Editor) => e.chain().focus().toggleHeading({ level: 1 }).run(), isActive: (e: Editor) => e.isActive('heading', { level: 1 }) },
  { label: 'Heading 2', action: (e: Editor) => e.chain().focus().toggleHeading({ level: 2 }).run(), isActive: (e: Editor) => e.isActive('heading', { level: 2 }) },
  { label: 'Heading 3', action: (e: Editor) => e.chain().focus().toggleHeading({ level: 3 }).run(), isActive: (e: Editor) => e.isActive('heading', { level: 3 }) },
  { label: 'Quote', action: (e: Editor) => e.chain().focus().toggleBlockquote().run(), isActive: (e: Editor) => e.isActive('blockquote') },
  { label: 'Code', action: (e: Editor) => e.chain().focus().toggleCodeBlock().run(), isActive: (e: Editor) => e.isActive('codeBlock') },
]

const TEXT_COLORS = ['#ffffff', '#a78bfa', '#60a5fa', '#34d399', '#facc15', '#f87171', '#fb923c', '#e879f9']
const HIGHLIGHT_COLORS = ['#7c3aed40', '#2563eb40', '#059669', '#ca8a0440', '#dc262640', '#ea580c40', '#db277740', 'rgba(255,255,255,0.15)']

const Divider = () => <div className="h-5 w-px bg-white/10 mx-1 shrink-0" />

interface TBtnProps {
  icon: React.ReactNode
  onClick: () => void
  active?: boolean
  title?: string
  disabled?: boolean
}

const TBtn = ({ icon, onClick, active, title, disabled }: TBtnProps) => (
  <button
    onClick={onClick}
    title={title}
    disabled={disabled}
    data-active={active ? 'true' : 'false'}
    className="h-7 w-7 flex items-center justify-center rounded hover:bg-white/10 data-[active=true]:bg-purple-600/30 data-[active=true]:text-purple-400 text-gray-400 hover:text-gray-200 transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
  >
    {icon}
  </button>
)

export function DocToolbar({ editor, isFocusMode, setFocusMode, theme, onCycleTheme }: DocToolbarProps) {
  const [showBlockMenu, setShowBlockMenu] = useState(false)
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showHighlightPicker, setShowHighlightPicker] = useState(false)
  const [showLinkDialog, setShowLinkDialog] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const blockBtnRef = useRef<HTMLButtonElement>(null)
  const linkInputRef = useRef<HTMLInputElement>(null)

  const { uploadImage, isUploading } = useImageUpload()
  const imageInputRef = useRef<HTMLInputElement>(null)

  const openLinkDialog = useCallback(() => {
    if (!editor) return
    const existingUrl = (editor.getAttributes('link').href as string) || ''
    setLinkUrl(existingUrl)
    setShowLinkDialog(true)
    // Close other menus
    setShowBlockMenu(false)
    setShowColorPicker(false)
    setShowHighlightPicker(false)
    // Focus the input after it mounts
    setTimeout(() => linkInputRef.current?.focus(), 50)
  }, [editor])

  const applyLink = () => {
    if (!editor) return
    if (linkUrl.trim()) {
      // Prepend https:// if no protocol present
      const url = /^https?:\/\//i.test(linkUrl.trim())
        ? linkUrl.trim()
        : `https://${linkUrl.trim()}`
      editor.chain().focus().setLink({ href: url, target: '_blank' }).run()
    } else {
      editor.chain().focus().unsetLink().run()
    }
    setShowLinkDialog(false)
    setLinkUrl('')
  }

  const removeLink = () => {
    if (!editor) return
    editor.chain().focus().unsetLink().run()
    setShowLinkDialog(false)
    setLinkUrl('')
  }

  // Listen for Ctrl/Cmd+K from TiptapEditor
  useEffect(() => {
    const handler = () => openLinkDialog()
    window.addEventListener('open-link-dialog', handler)
    return () => window.removeEventListener('open-link-dialog', handler)
  }, [openLinkDialog])

  // Close all menus when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('[data-toolbar-menu]')) {
        setShowBlockMenu(false)
        setShowColorPicker(false)
        setShowHighlightPicker(false)
        setShowLinkDialog(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  if (!editor) return null

  const activeBlock = BLOCK_TYPES.find(b => b.isActive(editor))?.label ?? 'Paragraph'
  const themeIcons: Record<Theme, string> = { dark: '🌙', 'warm-dark': '🟠', sepia: '📜' }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !editor) return
    try {
      const result = await uploadImage(file)
      editor.chain().focus().setImage({ src: result.url }).run()
    } catch {
      toast.error('Failed to upload image')
    }
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  return (
    <div className="h-[44px] flex items-center px-3 gap-0.5 bg-[#0f0f0f] border-b border-white/[0.06] w-full shrink-0 overflow-x-auto scrollbar-none z-40">
      {/* Undo / Redo */}
      <TBtn icon={<Undo2 className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().undo().run()} title="Undo (Ctrl+Z)" />
      <TBtn icon={<Redo2 className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().redo().run()} title="Redo (Ctrl+Shift+Z)" />
      <Divider />

      {/* Block type dropdown */}
      <div className="relative shrink-0" data-toolbar-menu>
        <button
          ref={blockBtnRef}
          onClick={() => { setShowBlockMenu(v => !v); setShowColorPicker(false); setShowHighlightPicker(false); setShowLinkDialog(false) }}
          className="h-7 flex items-center gap-1 px-2 rounded hover:bg-white/10 text-gray-400 hover:text-gray-200 text-xs transition-colors min-w-[86px]"
        >
          <span className="truncate">{activeBlock}</span>
          <ChevronDown className="w-3 h-3 ml-auto shrink-0" />
        </button>
        {showBlockMenu && (
          <div className="absolute left-0 top-full mt-1 w-36 bg-[#1a1a1a] border border-white/10 rounded-lg shadow-2xl py-1 z-50">
            {BLOCK_TYPES.map(b => (
              <button
                key={b.label}
                onClick={() => { b.action(editor); setShowBlockMenu(false) }}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-white/10 transition-colors ${b.isActive(editor) ? 'text-purple-400' : 'text-gray-300'}`}
              >
                {b.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <Divider />

      {/* Formatting */}
      <TBtn icon={<Bold className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold (Ctrl+B)" />
      <TBtn icon={<Italic className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic (Ctrl+I)" />
      <TBtn icon={<UnderlineIcon className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Underline (Ctrl+U)" />
      <TBtn icon={<Strikethrough className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strikethrough" />
      <TBtn icon={<Code className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="Inline Code (Ctrl+E)" />
      <Divider />

      {/* Text Color */}
      <div className="relative shrink-0" data-toolbar-menu>
        <button
          onClick={() => { setShowColorPicker(v => !v); setShowHighlightPicker(false); setShowBlockMenu(false); setShowLinkDialog(false) }}
          className="h-7 w-7 flex flex-col items-center justify-center rounded hover:bg-white/10 transition-colors"
          title="Text Color"
        >
          <span className="text-xs font-bold text-gray-300 leading-none">A</span>
          <div className="h-0.5 w-4 rounded-full mt-0.5" style={{ background: (editor.getAttributes('textStyle').color as string) || 'white' }} />
        </button>
        {showColorPicker && (
          <div className="absolute left-0 top-full mt-1 p-2 bg-[#1a1a1a] border border-white/10 rounded-lg shadow-2xl z-50 flex flex-wrap gap-1.5 w-[104px]">
            {TEXT_COLORS.map(c => (
              <button
                key={c}
                onClick={() => { editor.chain().focus().setColor(c).run(); setShowColorPicker(false) }}
                className="w-6 h-6 rounded-full border border-white/10 hover:scale-110 transition-transform"
                style={{ background: c }}
              />
            ))}
            <button onClick={() => { editor.chain().focus().unsetColor().run(); setShowColorPicker(false) }} className="w-full text-xs text-gray-500 hover:text-gray-300 mt-1">Reset</button>
          </div>
        )}
      </div>

      {/* Highlight */}
      <div className="relative shrink-0" data-toolbar-menu>
        <button
          onClick={() => { setShowHighlightPicker(v => !v); setShowColorPicker(false); setShowBlockMenu(false); setShowLinkDialog(false) }}
          className="h-7 w-7 flex items-center justify-center rounded hover:bg-white/10 transition-colors text-gray-400 text-sm"
          title="Highlight"
        >
          🖊
        </button>
        {showHighlightPicker && (
          <div className="absolute left-0 top-full mt-1 p-2 bg-[#1a1a1a] border border-white/10 rounded-lg shadow-2xl z-50 flex flex-wrap gap-1.5 w-[104px]">
            {HIGHLIGHT_COLORS.map(c => (
              <button
                key={c}
                onClick={() => { editor.chain().focus().toggleHighlight({ color: c }).run(); setShowHighlightPicker(false) }}
                className="w-6 h-6 rounded-full border border-white/10 hover:scale-110 transition-transform"
                style={{ background: c }}
              />
            ))}
            <button onClick={() => { editor.chain().focus().unsetHighlight().run(); setShowHighlightPicker(false) }} className="w-full text-xs text-gray-500 hover:text-gray-300 mt-1">Reset</button>
          </div>
        )}
      </div>
      <Divider />

      {/* Alignment */}
      <TBtn icon={<AlignLeft className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title="Align Left" />
      <TBtn icon={<AlignCenter className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title="Align Center" />
      <TBtn icon={<AlignRight className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title="Align Right" />
      <TBtn icon={<AlignJustify className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().setTextAlign('justify').run()} active={editor.isActive({ textAlign: 'justify' })} title="Justify" />
      <Divider />

      {/* Lists */}
      <TBtn icon={<List className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List" />
      <TBtn icon={<ListOrdered className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered List" />
      <TBtn icon={<CheckSquare className="w-3.5 h-3.5" />} onClick={() => editor.chain().focus().toggleTaskList().run()} active={editor.isActive('taskList')} title="Task List" />
      <Divider />

      {/* ── LINK with edit dialog ── */}
      <div className="relative shrink-0" data-toolbar-menu>
        <TBtn
          icon={<Link2 className="w-3.5 h-3.5" />}
          onClick={openLinkDialog}
          active={editor.isActive('link')}
          title="Link (Ctrl+K)"
        />
        {showLinkDialog && (
          <div className="absolute left-0 top-full mt-1 bg-[#1a1a1a] border border-white/10 rounded-lg shadow-2xl p-3 z-50 w-72">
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

      {/* Image upload via hidden file input */}
      <>
        <input
          ref={imageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          className="hidden"
          onChange={handleImageUpload}
        />
        <TBtn
          icon={
            isUploading
              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
              : <ImageIcon className="w-3.5 h-3.5" />
          }
          onClick={() => imageInputRef.current?.click()}
          disabled={isUploading}
          title={isUploading ? 'Uploading…' : 'Upload Image'}
        />
      </>

      <TBtn
        icon={<Video className="w-3.5 h-3.5" />}
        onClick={() => {
          const url = window.prompt('YouTube URL')
          if (url) editor.chain().focus().setYoutubeVideo({ src: url }).run()
        }}
        title="YouTube"
      />
      <TBtn
        icon={<TableIcon className="w-3.5 h-3.5" />}
        onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
        title="Table"
      />
      <TBtn
        icon={<Code className="w-3.5 h-3.5 text-purple-400" />}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        active={editor.isActive('codeBlock')}
        title="Code Block"
      />
      <TBtn
        icon={<Sigma className="w-3.5 h-3.5" />}
        onClick={() => editor.chain().focus().insertContent('$$math$$').run()}
        title="Block Math"
      />
      <Divider />

      {/* Table Context Controls — only visible when cursor is inside a table */}
      {editor.isActive('table') && (
        <>
          <TBtn
            icon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => editor.chain().focus().addRowAfter().run()}
            title="Add Row Below"
          />
          <TBtn
            icon={<span className="text-[10px] font-bold rotate-90 inline-block">+col</span>}
            onClick={() => editor.chain().focus().addColumnAfter().run()}
            title="Add Column Right"
          />
          <TBtn
            icon={<Trash2 className="w-3 h-3 text-yellow-400" />}
            onClick={() => editor.chain().focus().deleteRow().run()}
            title="Delete Row"
          />
          <TBtn
            icon={<Trash2 className="w-3 h-3 text-orange-400" />}
            onClick={() => editor.chain().focus().deleteColumn().run()}
            title="Delete Column"
          />
          <TBtn
            icon={<Trash2 className="w-3.5 h-3.5 text-red-400" />}
            onClick={() => editor.chain().focus().deleteTable().run()}
            title="Delete Table"
          />
          <Divider />
        </>
      )}

      {/* Theme */}
      <button
        onClick={onCycleTheme}
        className="h-7 px-2 rounded hover:bg-white/10 text-sm transition-colors shrink-0 text-gray-400"
        title="Switch Theme"
      >
        {themeIcons[theme]}
      </button>

      {/* Focus Mode */}
      <TBtn
        icon={<Maximize2 className="w-3.5 h-3.5" />}
        onClick={() => setFocusMode(!isFocusMode)}
        active={isFocusMode}
        title="Focus Mode (Ctrl+Shift+F)"
      />
    </div>
  )
}
