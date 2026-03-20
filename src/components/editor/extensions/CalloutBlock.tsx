import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent, NodeViewProps } from '@tiptap/react'
import { Info, AlertTriangle, XCircle, CheckCircle2, ChevronDown } from 'lucide-react'
import React, { useState } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export interface CalloutOptions {
  HTMLAttributes: Record<string, any>
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    callout: {
      setCallout: (type?: 'info' | 'warning' | 'error' | 'success') => ReturnType
    }
  }
}

const CalloutComponent = (props: NodeViewProps) => {
  const type = props.node.attrs.type as 'info' | 'warning' | 'error' | 'success'

  const styles = {
    info: "bg-[#1e3a5f] border-blue-500/50 text-blue-100",
    warning: "bg-[#3d2e00] border-yellow-500/50 text-yellow-100",
    error: "bg-[#3d0000] border-red-500/50 text-red-100",
    success: "bg-[#003d1a] border-green-500/50 text-green-100",
  }

  const icons = {
    info: <Info className="w-5 h-5 text-blue-400" />,
    warning: <AlertTriangle className="w-5 h-5 text-yellow-400" />,
    error: <XCircle className="w-5 h-5 text-red-400" />,
    success: <CheckCircle2 className="w-5 h-5 text-green-400" />,
  }

  return (
    <NodeViewWrapper className={`flex items-start p-4 my-4 rounded-lg border ${styles[type]} transition-colors group relative`}>
      {/* Delete button */}
      <button
        contentEditable={false}
        onClick={() => props.deleteNode()}
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded"
      >
        <XCircle className="w-3.5 h-3.5 text-gray-400" />
      </button>
      <div className="flex-shrink-0 mt-0.5" contentEditable={false}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-1 hover:bg-white/10 p-1 rounded transition-colors cursor-pointer outline-none">
              {icons[type]}
              <ChevronDown className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="bg-[#1f1f1f] border-white/10 text-gray-200">
            <DropdownMenuItem onClick={() => props.updateAttributes({ type: 'info' })}>Info</DropdownMenuItem>
            <DropdownMenuItem onClick={() => props.updateAttributes({ type: 'warning' })}>Warning</DropdownMenuItem>
            <DropdownMenuItem onClick={() => props.updateAttributes({ type: 'error' })}>Error</DropdownMenuItem>
            <DropdownMenuItem onClick={() => props.updateAttributes({ type: 'success' })}>Success</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <NodeViewContent className="ml-3 flex-1 min-w-0 prose-p:my-0 focus:outline-none" />
    </NodeViewWrapper>
  )
}


export const CalloutBlock = Node.create<CalloutOptions>({
  name: 'callout',
  group: 'block',
  content: 'inline*',
  defining: true,

  addOptions() {
    return {
      HTMLAttributes: {},
    }
  },

  addAttributes() {
    return {
      type: {
        default: 'info',
        parseHTML: element => element.getAttribute('data-type') || 'info',
        renderHTML: attributes => {
          return {
            'data-type': attributes.type,
          }
        },
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type]',
        getAttrs: (node) => (node as HTMLElement).getAttribute('data-type') ? {} : false,
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0]
  },

  addCommands() {
    return {
      setCallout: (type = 'info') => ({ commands }) => {
        return commands.setNode(this.name, { type })
      },
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(CalloutComponent)
  },
})
