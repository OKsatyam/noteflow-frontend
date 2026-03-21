"use client"

import { Editor } from '@tiptap/react'
import { ArrowLeft, Globe, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { AnimatePresence, motion } from 'framer-motion'
import React from 'react'

export type SaveStatus = 'idle' | 'unsaved' | 'saving' | 'saved' | 'error'

interface EditorTopBarProps {
  title: string
  onTitleChange: (val: string) => void
  folderName?: string
  username: string
  slug: string
  saveStatus: SaveStatus
  isPublished: boolean
  isPublishing: boolean
  onTogglePublish: () => void
}

export function EditorTopBar({
  title,
  onTitleChange,
  folderName,
  username,
  slug,
  saveStatus,
  isPublished,
  isPublishing,
  onTogglePublish,
}: EditorTopBarProps) {
  const router = useRouter()

  return (
    <div className="h-[56px] flex items-center px-4 gap-3 bg-[#0f0f0f] border-b border-white/[0.06] w-full shrink-0 z-50">
      {/* Left */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => router.push('/dashboard')}
        className="text-gray-400 hover:text-white hover:bg-white/5 shrink-0 h-8 w-8"
      >
        <ArrowLeft className="w-4 h-4" />
      </Button>

      <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
        {folderName && (
          <>
            <span className="text-gray-500 text-sm truncate max-w-[100px]">{folderName}</span>
            <span className="text-gray-600 text-sm shrink-0">›</span>
          </>
        )}
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Untitled"
          className="bg-transparent border-none text-sm font-medium text-gray-200 placeholder-white/20 outline-none min-w-0 flex-1 focus:ring-0 px-0 truncate"
        />
      </div>

      {/* Right */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-xs font-medium hidden sm:flex items-center min-w-[80px] justify-end">
          {saveStatus === 'unsaved' && (
            <span className="flex items-center text-yellow-500">
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 mr-1.5 animate-pulse" />
              Unsaved
            </span>
          )}
          {saveStatus === 'saving' && <span className="text-gray-500">Saving...</span>}
          {saveStatus === 'saved' && <span className="text-green-400">Saved ✓</span>}
          {saveStatus === 'error' && <span className="text-red-400">Failed to save</span>}
        </div>

        {isPublished && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const url = `${window.location.origin}/${username}/${slug}`
              navigator.clipboard.writeText(url)
              // Optionally you could add toast here, but we don't have it imported.
              // We'll trust the brower's silent copy for now or import sonner toast.
              import('sonner').then((mod) => mod.toast.success('Public link copied!'))
            }}
            className="h-7 text-xs px-3 border-white/10 hover:bg-white/5 text-gray-300"
          >
            Copy Link
          </Button>
        )}

        <Button
          size="sm"
          onClick={onTogglePublish}
          disabled={isPublishing || saveStatus === 'saving' || saveStatus === 'unsaved'}
          className={`h-7 text-xs px-3 text-white transition-colors ${
            isPublished
              ? 'bg-transparent border border-white/10 hover:bg-white/5 text-gray-300'
              : 'bg-purple-600 hover:bg-purple-700 border-none'
          }`}
        >
          {isPublishing && <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />}
          {!isPublishing && (
            <Globe className={`w-3 h-3 mr-1.5 ${isPublished ? 'text-green-400' : ''}`} />
          )}
          {isPublished ? 'Unpublish' : 'Publish'}
        </Button>
      </div>
    </div>
  )
}
