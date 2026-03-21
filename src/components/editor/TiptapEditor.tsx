"use client"

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Focus from '@tiptap/extension-focus'
import CharacterCount from '@tiptap/extension-character-count'
import Underline from '@tiptap/extension-underline'
import { TextStyle } from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import TextAlign from '@tiptap/extension-text-align'
import FontFamily from '@tiptap/extension-font-family'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import { Table } from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Youtube from '@tiptap/extension-youtube'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import Mathematics from '@tiptap/extension-mathematics'
import { all, createLowlight } from 'lowlight'
import 'katex/dist/katex.min.css'
import { ReactNodeViewRenderer } from '@tiptap/react'
import ImageView from './ImageView'
import YoutubeView from './YoutubeView'

import { SlashCommand } from './extensions/SlashCommand'
import { SlashCommandsConfig } from './SlashCommands'
import { CalloutBlock } from './extensions/CalloutBlock'
import { ToggleBlock } from './extensions/ToggleBlock'
import { FloatingToolbar } from './FloatingToolbar'
import { EditorTopBar, SaveStatus } from './EditorTopBar'
import { DocToolbar } from './DocToolbar'
import { TocPanel } from './TocPanel'
import { BottomStatusBar } from './BottomStatusBar'
import { useEffect, useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Minimize2, Image as ImageIcon, X, Loader2 } from 'lucide-react'
import api from '@/lib/api'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import { toast } from 'sonner'
import { useImageUpload } from '@/hooks/useImageUpload'

const lowlight = createLowlight(all)

export type Theme = 'dark' | 'warm-dark' | 'sepia'

const THEMES: Theme[] = ['dark', 'warm-dark', 'sepia']

const themeStyles: Record<Theme, { bg: string; text: string; wrapper: string }> = {
  'dark': { bg: '#080808', text: '#E2E2E2', wrapper: 'theme-dark' },
  'warm-dark': { bg: '#1A1714', text: '#E8E3DC', wrapper: 'theme-warm-dark' },
  'sepia': { bg: '#F5F0E8', text: '#2C2416', wrapper: 'theme-sepia' },
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export interface TiptapEditorProps {
  pageId: string
  username: string
  slug: string
  initialTitle: string
  initialContent: any
  initialCoverImage?: string
  folderName?: string
  isPublished: boolean
  onTogglePublish: () => void
  isPublishing: boolean
}

export default function TiptapEditor({
  pageId,
  username,
  slug,
  initialTitle,
  initialContent,
  initialCoverImage,
  folderName,
  isPublished,
  onTogglePublish,
  isPublishing,
}: TiptapEditorProps) {
  const [title, setTitle] = useState(initialTitle)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)
  const [isFocusMode, setFocusMode] = useState(false)
  const [showMinimalBar, setShowMinimalBar] = useState(false)
  const [theme, setTheme] = useState<Theme>('dark')
  const [tocCollapsed, setTocCollapsed] = useState(false)
  const [coverImage, setCoverImage] = useState(initialCoverImage || '')

  const saveTimerRef = useRef<NodeJS.Timeout | null>(null)
  const mouseTimerRef = useRef<NodeJS.Timeout | null>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()

  const { uploadImage: uploadCover, isUploading: isCoverUploading } = useImageUpload()

  const cycleTheme = () => {
    setTheme(prev => {
      const idx = THEMES.indexOf(prev)
      return THEMES[(idx + 1) % THEMES.length]
    })
  }

  // Helper: upload image from File and insert into editor at current position
  const uploadAndInsertImage = useCallback(
    async (view: any, file: File) => {
      try {
        const formData = new FormData()
        formData.append('image', file)
        const response = await fetch(`${API_URL}/api/v1/upload`, {
          method: 'POST',
          body: formData,
        })
        const data = await response.json()
        if (data.success) {
          const { schema } = view.state
          const node = schema.nodes.image.create({ src: data.data.url })
          const transaction = view.state.tr.replaceSelectionWith(node)
          view.dispatch(transaction)
        }
      } catch {
        toast.error('Failed to upload image')
      }
    },
    []
  )

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [1, 2, 3] },
        blockquote: {},
      }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === 'heading') return 'Heading...'
          return "Type '/' for commands, or start writing..."
        },
      }),

      Focus.configure({ className: 'has-focus', mode: 'all' }),
      CharacterCount,
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      FontFamily,
      TaskList,
      TaskItem.configure({ nested: true }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Image.configure({ inline: false, allowBase64: true }).extend({
        addNodeView() {
          return ReactNodeViewRenderer(ImageView)
        },
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: {
          target: '_blank',
          rel: 'noopener noreferrer',
          class: 'editor-link',
        },
      }),
      Youtube.configure({ controls: true, nocookie: true, width: 800, height: 480 }).extend({
        addNodeView() {
          return ReactNodeViewRenderer(YoutubeView)
        },
      }),
      CodeBlockLowlight.configure({ lowlight, defaultLanguage: 'javascript' }),
      SlashCommand.configure(SlashCommandsConfig),
      CalloutBlock,
      ToggleBlock,
    ],
    content: initialContent || '',
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'tiptap-editor focus:outline-none min-h-[60vh]',
        spellcheck: 'true',
      },
      handleKeyDown: (view, event) => {
        if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'f') {
          event.preventDefault()
          setFocusMode(prev => !prev)
          return true
        }
        // Ctrl/Cmd+K → open link dialog in toolbar
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault()
          window.dispatchEvent(new CustomEvent('open-link-dialog'))
          return true
        }
        return false
      },
      // Drag and drop images into the editor
      handleDrop: (view, event, _slice, moved) => {
        if (!moved && event.dataTransfer?.files?.length) {
          const file = event.dataTransfer.files[0]
          if (!file.type.startsWith('image/')) return false

          void uploadAndInsertImage(view, file)
          return true
        }
        return false
      },
      // Paste images from clipboard
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items
        if (!items) return false

        for (const item of Array.from(items)) {
          if (item.type.startsWith('image/')) {
            event.preventDefault()
            const file = item.getAsFile()
            if (!file) continue
            void uploadAndInsertImage(view, file)
            return true
          }
        }
        return false
      },
    },
  })

  const triggerAutosave = useCallback((currentTitle: string) => {
    if (!editor) return
    setSaveStatus('unsaved')
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(async () => {
      setSaveStatus('saving')
      try {
        await api.patch(`/api/v1/pages/${pageId}`, {
          username,
          title: currentTitle,
          content: editor.getJSON(),
        })
        setSaveStatus('saved')
        setLastSavedAt(new Date())
        queryClient.invalidateQueries({ queryKey: queryKeys.pages(username) })
        setTimeout(() => setSaveStatus('idle'), 3000)
      } catch {
        setSaveStatus('error')
      }
    }, 2000)
  }, [editor, pageId, username, queryClient])

  useEffect(() => {
    if (!editor) return
    const updateHandler = () => triggerAutosave(title)
    editor.on('update', updateHandler)
    return () => {
      editor.off('update', updateHandler)
      // Final save on unmount if unsaved
      editor.on('destroy', () => {
        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current)
          api.patch(`/api/v1/pages/${pageId}`, {
            username,
            title,
            content: editor.getJSON(),
          }).catch(() => {})
        }
      })
    }
  }, [editor, triggerAutosave, title])

  useEffect(() => {
    if (title !== initialTitle) triggerAutosave(title)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title])

  // Focus Mode mouse hover bar
  useEffect(() => {
    if (!isFocusMode) return
    const handleMouseMove = (e: MouseEvent) => {
      if (e.clientY < 80) {
        setShowMinimalBar(true)
        if (mouseTimerRef.current) clearTimeout(mouseTimerRef.current)
        mouseTimerRef.current = setTimeout(() => setShowMinimalBar(false), 2000)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFocusMode(false)
    }
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isFocusMode])

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const result = await uploadCover(file)
      setCoverImage(result.url)
      // Persist to backend
      await api.patch(`/api/v1/pages/${pageId}`, {
        username,
        coverImage: result.url,
      })
    } catch {
      toast.error('Failed to upload cover image')
    }
    if (e.target) e.target.value = ''
  }

  const removeCoverImage = async () => {
    setCoverImage('')
    try {
      await api.patch(`/api/v1/pages/${pageId}`, {
        username,
        coverImage: '',
      })
    } catch {
      // Silent fail — UI already updated
    }
  }

  if (!editor) return null

  const { bg, text, wrapper } = themeStyles[theme]

  return (
    <div
      className={`flex flex-col h-screen w-full overflow-hidden ${wrapper}`}
      style={{ background: bg, color: text }}
    >
      {/* === TOP BAR === */}
      {!isFocusMode && (
        <EditorTopBar
          title={title}
          onTitleChange={setTitle}
          folderName={folderName}
          username={username}
          slug={slug}
          saveStatus={saveStatus}
          isPublished={isPublished}
          isPublishing={isPublishing}
          onTogglePublish={onTogglePublish}
        />
      )}

      {/* === DOC TOOLBAR === */}
      {!isFocusMode && (
        <DocToolbar
          editor={editor}
          isFocusMode={isFocusMode}
          setFocusMode={setFocusMode}
          theme={theme}
          onCycleTheme={cycleTheme}
        />
      )}

      {/* === MAIN AREA (TOC + Content) === */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* TOC Panel */}
        {!isFocusMode && (
          <TocPanel
            editor={editor}
            isCollapsed={tocCollapsed}
            onToggle={() => setTocCollapsed(v => !v)}
          />
        )}

        {/* === CONTENT AREA === */}
        <div className="flex-1 overflow-y-auto relative">
          <div className="max-w-[860px] w-full mx-auto px-8 sm:px-16 pt-8 pb-32">

            {/* === COVER IMAGE === */}
            <div className="relative group/cover w-full mb-6">
              {coverImage ? (
                <div className="relative w-full h-52 rounded-xl overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImage}
                    alt="Cover"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={removeCoverImage}
                    className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 p-1.5 rounded-full opacity-0 group-hover/cover:opacity-100 transition-opacity"
                    title="Remove cover"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => coverInputRef.current?.click()}
                  disabled={isCoverUploading}
                  className="w-full h-12 border border-dashed border-white/10 rounded-lg text-gray-600 hover:text-gray-400 hover:border-white/20 transition-colors text-sm flex items-center justify-center gap-2 opacity-0 group-hover/cover:opacity-100 disabled:cursor-not-allowed"
                  title="Add cover image"
                >
                  {isCoverUploading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <ImageIcon className="w-4 h-4" />
                      Add cover image
                    </>
                  )}
                </button>
              )}
              <input
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                className="hidden"
                onChange={handleCoverUpload}
              />
            </div>

            <FloatingToolbar editor={editor} />
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* === FOCUS MODE MINIMAL TOOLBAR === */}
        <AnimatePresence>
          {isFocusMode && showMinimalBar && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="fixed top-4 right-4 z-[110] flex items-center gap-3 bg-[#111] border border-white/10 rounded-full px-4 py-2 shadow-2xl backdrop-blur"
            >
              <span className="text-xs">
                {saveStatus === 'unsaved' && <span className="text-yellow-500">Unsaved</span>}
                {saveStatus === 'saving' && <span className="text-gray-400">Saving...</span>}
                {saveStatus === 'saved' && <span className="text-green-400">Saved ✓</span>}
              </span>
              <button onClick={() => setFocusMode(false)} className="text-gray-400 hover:text-white transition-colors">
                <Minimize2 className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* === BOTTOM STATUS BAR === */}
      {!isFocusMode && (
        <BottomStatusBar
          editor={editor}
          isPublished={isPublished}
          saveStatus={saveStatus}
          lastSavedAt={lastSavedAt}
        />
      )}

      {/* === GLOBAL EDITOR STYLES === */}
      <style>{`
        .tiptap-editor {
          font-size: 18px;
          line-height: 1.8;
          caret-color: #7c3aed;
          color: ${text};
        }
        .tiptap-editor p {
          margin: 0.5rem 0;
        }
        .tiptap-editor h1 {
          font-size: 2.5rem !important;
          font-weight: 800 !important;
          line-height: 1.2 !important;
          margin-top: 2rem !important;
          margin-bottom: 0.5rem !important;
          color: ${theme === 'sepia' ? '#1A1008' : '#ffffff'} !important;
        }
        .tiptap-editor h2 {
          font-size: 1.875rem !important;
          font-weight: 700 !important;
          line-height: 1.3 !important;
          margin-top: 1.5rem !important;
          margin-bottom: 0.5rem !important;
          color: ${theme === 'sepia' ? '#1A1008' : '#f0f0f0'} !important;
        }
        .tiptap-editor h3 {
          font-size: 1.5rem !important;
          font-weight: 600 !important;
          line-height: 1.4 !important;
          margin-top: 1.25rem !important;
          margin-bottom: 0.25rem !important;
          color: ${theme === 'sepia' ? '#2C2416' : '#e0e0e0'} !important;
        }
        .tiptap-editor blockquote {
          border-left: 4px solid #7c3aed !important;
          padding-left: 1rem !important;
          padding-top: 0.5rem !important;
          padding-bottom: 0.5rem !important;
          margin: 1rem 0 !important;
          margin-left: 0 !important;
          font-style: italic !important;
          background: rgba(124,58,237,0.06) !important;
          border-radius: 0 6px 6px 0 !important;
          display: block !important;
        }
        .tiptap-editor blockquote * {
          color: rgba(255,255,255,0.65) !important;
          margin: 0 !important;
        }
        .tiptap-editor ul {
          list-style-type: disc !important;
          padding-left: 1.5rem !important;
          margin: 0.5rem 0 !important;
        }
        .tiptap-editor ol {
          list-style-type: decimal !important;
          padding-left: 1.5rem !important;
          margin: 0.5rem 0 !important;
        }
        .tiptap-editor li {
          margin: 0.25rem 0 !important;
        }
        .tiptap-editor li p {
          margin: 0 !important;
        }
        .tiptap-editor ul[data-type="taskList"] {
          list-style: none !important;
          padding-left: 0 !important;
        }
        .tiptap-editor ul[data-type="taskList"] li {
          display: flex !important;
          align-items: flex-start !important;
          gap: 0.75rem !important;
        }
        .tiptap-editor ul[data-type="taskList"] li > label {
          flex-shrink: 0 !important;
          margin-top: 4px !important;
        }
        .tiptap-editor ul[data-type="taskList"] li > label input[type="checkbox"] {
          width: 16px !important;
          height: 16px !important;
          accent-color: #7c3aed !important;
          cursor: pointer !important;
        }
        .tiptap-editor ul[data-type="taskList"] li > div {
          flex: 1 !important;
          min-width: 0 !important;
        }
        /* Checked task item → strikethrough */
        .tiptap-editor ul[data-type="taskList"] li[data-checked="true"] > div {
          text-decoration: line-through !important;
          opacity: 0.5 !important;
        }
        .tiptap-editor ul[data-type="taskList"] li[data-checked="true"] > div p {
          text-decoration: line-through !important;
          opacity: 0.5 !important;
        }
        .tiptap-editor code {
          background: ${theme === 'sepia' ? 'rgba(44,36,22,0.1)' : '#1e1e1e'};
          color: ${theme === 'sepia' ? '#8B4513' : '#c084fc'};
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.875em;
          font-family: 'JetBrains Mono', monospace;
        }
        .tiptap-editor pre {
          background: ${theme === 'sepia' ? 'rgba(44,36,22,0.08)' : '#1a1a1a'};
          border: 1px solid ${theme === 'sepia' ? 'rgba(44,36,22,0.15)' : 'rgba(255,255,255,0.08)'};
          border-radius: 8px;
          padding: 1.25rem;
          overflow-x: auto;
          margin: 1rem 0;
        }
        .tiptap-editor pre code {
          background: none;
          color: ${theme === 'sepia' ? '#2C2416' : '#e5e5e5'};
          padding: 0;
          font-size: 14px;
        }
        .tiptap-editor hr {
          border: none;
          border-top: 2px solid ${theme === 'sepia'
            ? 'rgba(44,36,22,0.2)'
            : 'rgba(255,255,255,0.1)'} !important;
          margin: 2rem 0;
        }
        .tiptap-editor img {
          max-width: 100%;
          border-radius: 8px;
          margin: 1rem 0;
        }
        .tiptap-editor a {
          color: #a78bfa !important;
          text-decoration: underline !important;
          text-underline-offset: 3px !important;
          text-decoration-color: rgba(167,139,250,0.4) !important;
          transition: all 0.2s ease !important;
          cursor: pointer !important;
        }
        .tiptap-editor a:hover {
          color: #c4b5fd !important;
          text-decoration-color: rgba(196,181,253,0.8) !important;
        }
        .tiptap-editor div[data-youtube-video] {
          position: relative;
          padding-bottom: 56.25%;
          height: 0;
          overflow: hidden;
          border-radius: 8px;
          margin: 1rem 0;
        }
        .tiptap-editor div[data-youtube-video] iframe {
          position: absolute;
          top: 0; left: 0;
          width: 100% !important;
          height: 100% !important;
          border-radius: 8px;
        }
        /* Table */
        .tiptap-editor table {
          border-collapse: collapse;
          table-layout: fixed;
          width: 100%;
          overflow: hidden;
          margin: 1rem 0;
        }
        .tiptap-editor td, .tiptap-editor th {
          min-width: 80px;
          border: 1px solid ${theme === 'sepia'
            ? 'rgba(44,36,22,0.25)'
            : 'rgba(255,255,255,0.1)'} !important;
          padding: 10px 16px;
          vertical-align: top;
          box-sizing: border-box;
        }
        .tiptap-editor th {
          font-weight: 600;
          text-align: left;
          background: ${theme === 'sepia'
            ? 'rgba(44,36,22,0.06)'
            : 'rgba(255,255,255,0.04)'} !important;
        }
        .tiptap-editor tr:nth-child(even) {
          background: ${theme === 'sepia' ? 'rgba(44,36,22,0.04)' : 'rgba(255,255,255,0.02)'} !important;
        }
        /* Placeholder */
        .tiptap-editor p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: ${theme === 'sepia' ? 'rgba(44,36,22,0.3)' : 'rgba(255,255,255,0.2)'};
          pointer-events: none;
          height: 0;
          font-style: italic;
        }
        /* Selection */
        .tiptap-editor ::selection {
          background: rgba(139, 92, 246, 0.35);
        }
        /* KaTeX */
        .tiptap-editor .katex {
          font-size: 1em;
        }
        .tiptap-editor .Tiptap-mathematics-editor {
          background: rgba(124,58,237,0.1);
          border: 1px solid rgba(124,58,237,0.3);
          border-radius: 4px;
          padding: 2px 6px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9em;
          color: ${theme === 'sepia' ? '#2C2416' : '#E2E2E2'};
        }
        .tiptap-editor .Tiptap-mathematics-render {
          cursor: pointer;
          padding: 2px 4px;
          border-radius: 4px;
          transition: background 0.2s;
        }
        .tiptap-editor .Tiptap-mathematics-render:hover {
          background: rgba(124,58,237,0.1);
        }
        .tiptap-editor .Tiptap-mathematics-render--display {
          display: block;
          text-align: center;
          margin: 1.5rem 0;
          padding: 1rem;
          background: rgba(124,58,237,0.05);
          border-radius: 8px;
          border: 1px solid rgba(124,58,237,0.15);
          overflow-x: auto;
        }
        /* Scrollbar */
        .scrollbar-none::-webkit-scrollbar { display: none; }
        .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  )
}
