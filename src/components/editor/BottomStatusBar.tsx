"use client"

import { Editor } from '@tiptap/react'

interface BottomStatusBarProps {
  editor: Editor | null
  isPublished: boolean
  saveStatus: 'idle' | 'unsaved' | 'saving' | 'saved' | 'error'
  lastSavedAt: Date | null
}

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 10) return 'just now'
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  return `${hours}h ago`
}

export function BottomStatusBar({ editor, isPublished, saveStatus, lastSavedAt }: BottomStatusBarProps) {
  const wordCount = editor?.storage.characterCount?.words?.() ?? 0
  const charCount = editor?.storage.characterCount?.characters?.() ?? 0
  const readingTime = Math.max(1, Math.ceil(wordCount / 200))

  const statusDot = isPublished
    ? <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 mr-1" />
    : <span className="inline-block w-1.5 h-1.5 rounded-full bg-gray-500 mr-1" />

  let saveLabel = ''
  if (saveStatus === 'saved' && lastSavedAt) saveLabel = `Saved ${timeAgo(lastSavedAt)}`
  else if (saveStatus === 'saving') saveLabel = 'Saving...'
  else if (saveStatus === 'unsaved') saveLabel = 'Unsaved'
  else if (saveStatus === 'error') saveLabel = 'Failed to save'

  return (
    <div className="h-[36px] shrink-0 flex items-center px-4 gap-3 bg-[#0a0a0a] border-t border-white/[0.06] w-full text-xs text-white/40 overflow-hidden">
      <span className="hidden sm:inline whitespace-nowrap">{wordCount.toLocaleString()} words</span>
      <span className="hidden sm:inline text-white/20">·</span>
      <span className="hidden sm:inline whitespace-nowrap">{readingTime} min read</span>
      <span className="hidden sm:inline text-white/20">·</span>
      <span className="hidden sm:inline whitespace-nowrap">{charCount.toLocaleString()} chars</span>
      <span className="hidden sm:inline text-white/20">·</span>
      <span className="flex items-center whitespace-nowrap">
        {statusDot}
        {isPublished ? 'Published' : 'Draft'}
      </span>
      {saveLabel && (
        <>
          <span className="text-white/20">·</span>
          <span className={`whitespace-nowrap ${saveStatus === 'unsaved' ? 'text-yellow-500/70' : saveStatus === 'error' ? 'text-red-400/70' : 'text-white/40'}`}>{saveLabel}</span>
        </>
      )}
    </div>
  )
}
