'use client'

import { NodeViewWrapper } from '@tiptap/react'
import { X } from 'lucide-react'

export default function YoutubeView({ node, deleteNode }: any) {
  // node.attrs.src may be a full URL — extract the video ID
  const src = node.attrs.src as string
  let videoId = src
  try {
    const url = new URL(src)
    videoId = url.searchParams.get('v') ?? url.pathname.split('/').pop() ?? src
  } catch {
    // Already a video ID or embed URL — use as-is
  }

  return (
    <NodeViewWrapper className="my-4 relative group">
      <div
        className="relative rounded-lg overflow-hidden"
        style={{ paddingBottom: '56.25%', height: 0 }}
      >
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          className="absolute inset-0 w-full h-full rounded-lg border-0"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
        <button
          contentEditable={false}
          onClick={deleteNode}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-black/60 hover:bg-black/80 transition-all p-1.5 rounded-full z-10"
        >
          <X className="w-4 h-4 text-white" />
        </button>
      </div>
    </NodeViewWrapper>
  )
}
