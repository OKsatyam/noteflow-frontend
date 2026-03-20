import { Editor } from '@tiptap/react'
import { ArrowLeft, Maximize2, Globe, Loader2, Minimize2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { motion, AnimatePresence } from 'framer-motion'

interface EditorToolbarProps {
  editor: Editor | null
  title: string
  setTitle: (val: string) => void
  folderName?: string
  saveStatus: 'idle' | 'unsaved' | 'saving' | 'saved' | 'error'
  isPublished: boolean
  isPublishing: boolean
  onTogglePublish: () => void
  isFocusMode: boolean
  setFocusMode: (val: boolean) => void
}

export const EditorToolbar = ({
  editor,
  title,
  setTitle,
  folderName,
  saveStatus,
  isPublished,
  isPublishing,
  onTogglePublish,
  isFocusMode,
  setFocusMode
}: EditorToolbarProps) => {
  const router = useRouter()

  const wordCount = editor?.storage.characterCount.words() || 0

  return (
    <AnimatePresence>
      {!isFocusMode && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="sticky top-0 z-50 flex flex-wrap items-center justify-between px-4 sm:px-6 py-4 bg-[#0f0f0f]/90 backdrop-blur-md border-b border-white/5 w-full"
        >
          {/* Left Side */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push('/dashboard')}
              className="text-gray-400 hover:text-white hover:bg-white/5 shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            
            <div className="flex flex-col min-w-0">
              {folderName && (
                <span className="text-xs text-gray-500 font-medium tracking-wide truncate">
                  {folderName}
                </span>
              )}
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Untitled"
                className="bg-transparent border-none text-base sm:text-lg font-semibold text-gray-200 placeholder-white/20 outline-none w-full max-w-[150px] sm:max-w-xs truncate focus:ring-0 px-0"
              />
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0 mt-2 sm:mt-0 ml-auto">
            <span className="text-xs sm:text-sm text-gray-500 hidden sm:inline-block">
              {wordCount} words
            </span>

            {/* Save Status */}
            <div className="text-xs sm:text-sm font-medium flex items-center min-w-[90px] justify-end">
              {saveStatus === 'unsaved' && (
                <span className="flex items-center text-yellow-500">
                  <span className="w-2 h-2 rounded-full bg-yellow-500 mr-2 animate-pulse" />
                  Unsaved
                </span>
              )}
              {saveStatus === 'saving' && <span className="text-gray-400">Saving...</span>}
              {saveStatus === 'saved' && <span className="text-green-400">Saved ✓</span>}
              {saveStatus === 'error' && <span className="text-red-400">Failed to save</span>}
              {saveStatus === 'idle' && <span className="text-transparent select-none">Idle</span>}
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setFocusMode(true)}
              className="text-gray-400 hover:text-white hover:bg-white/5"
              title="Focus Mode (Cmd+Shift+F)"
            >
              <Maximize2 className="w-4 h-4" />
            </Button>

            <Button
              size="sm"
              onClick={onTogglePublish}
              disabled={isPublishing || saveStatus === 'saving' || saveStatus === 'unsaved'}
              className={`text-white transition-colors h-8 text-xs sm:text-sm ${
                isPublished 
                  ? 'bg-transparent border border-white/10 hover:bg-white/5 text-gray-300'
                  : 'bg-purple-600 hover:bg-purple-700 border-none'
              }`}
            >
              {isPublishing && <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" />}
              {!isPublishing && (
                isPublished ? <Globe className="w-3.5 h-3.5 mr-2 text-green-400" /> : <Globe className="w-3.5 h-3.5 mr-2" />
              )}
              {isPublished ? 'Unpublish' : 'Publish'}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
