import { ReactRenderer } from '@tiptap/react'
import tippy, { Instance } from 'tippy.js'
import { Extension } from '@tiptap/core'
import Suggestion from '@tiptap/suggestion'
import {
  Heading1, Heading2, Heading3, Quote, List, ListOrdered, CheckSquare, Image as ImageIcon,
  Minus, Code, Type, Table as TableIcon, Video, Info, AlertTriangle, XCircle, CheckCircle2, Sigma, ChevronRight, PenTool
} from 'lucide-react'
import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Editor } from '@tiptap/core'

interface CommandItemProps {
  title: string
  description: string
  icon: React.ReactNode
  command: (props: { editor: Editor; range: any }) => void
}

const getCommandItems = (query: string) => {
  return [
    {
      title: 'Basic Blocks',
      items: [
        {
          title: 'Text',
          description: 'Just start typing with plain text.',
          icon: <Type className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).setNode('paragraph').run()
          },
        },
        {
          title: 'Heading 1',
          description: 'Big section heading.',
          icon: <Heading1 className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).setNode('heading', { level: 1 }).run()
          },
        },
        {
          title: 'Heading 2',
          description: 'Medium section heading.',
          icon: <Heading2 className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).setNode('heading', { level: 2 }).run()
          },
        },
        {
          title: 'Heading 3',
          description: 'Small section heading.',
          icon: <Heading3 className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).setNode('heading', { level: 3 }).run()
          },
        },
        {
          title: 'Quote',
          description: 'Capture a quote.',
          icon: <Quote className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).toggleBlockquote().run()
          },
        },
        {
          title: 'Divider',
          description: 'Visually divide blocks.',
          icon: <Minus className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).setHorizontalRule().run()
          },
        },
      ]
    },
    {
      title: 'Lists',
      items: [
        {
          title: 'Bullet List',
          description: 'Create a simple bulleted list.',
          icon: <List className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).toggleBulletList().run()
          },
        },
        {
          title: 'Numbered List',
          description: 'Create a numbered list.',
          icon: <ListOrdered className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).toggleOrderedList().run()
          },
        },
        {
          title: 'Task List',
          description: 'Track tasks with a to-do list.',
          icon: <CheckSquare className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).toggleTaskList().run()
          },
        },
        {
          title: 'Toggle',
          description: 'Toggles can hide and show content inside.',
          icon: <ChevronRight className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor
              .chain()
              .focus()
              .deleteRange(range)
              .insertContent({
                type: 'toggleBlock',
                attrs: { isOpen: true },
                content: [{ type: 'paragraph', content: [] }],
              })
              .run()
          },
        },
      ]
    },
    {
      title: 'Media',
      items: [
        {
          title: 'Image',
          description: 'Upload an image from your device.',
          icon: <ImageIcon className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            // Create a temporary hidden file input and trigger it
            const input = document.createElement('input')
            input.type = 'file'
            input.accept = 'image/jpeg,image/png,image/gif,image/webp'
            input.onchange = async (e) => {
              const file = (e.target as HTMLInputElement).files?.[0]
              if (!file) {
                editor.chain().focus().deleteRange(range).run()
                return
              }

              try {
                const formData = new FormData()
                formData.append('image', file)
                const response = await fetch(
                  `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/upload`,
                  { method: 'POST', body: formData }
                )
                const data = await response.json()
                if (data.success) {
                  editor
                    .chain()
                    .focus()
                    .deleteRange(range)
                    .setImage({ src: data.data.url })
                    .run()
                } else {
                  editor.chain().focus().deleteRange(range).run()
                }
              } catch {
                editor.chain().focus().deleteRange(range).run()
              }
            }
            input.click()
          },
        },
        {
          title: 'YouTube',
          description: 'Embed a YouTube video.',
          icon: <Video className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            const url = window.prompt('Enter YouTube URL')
            if (url) {
              editor.chain().focus().deleteRange(range).setYoutubeVideo({ src: url }).run()
            } else {
              editor.chain().focus().deleteRange(range).run()
            }
          },
        },
        {
          title: 'Table',
          description: 'Add simple tabular content.',
          icon: <TableIcon className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          },
        },
      ]
    },
    {
      title: 'Code & Math',
      items: [
        {
          title: 'Code Block',
          description: 'Capture a code snippet.',
          icon: <Code className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).toggleCodeBlock().run()
          },
        },
        {
          title: 'Inline Math',
          description: 'Write an inline math expression.',
          icon: <Sigma className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            // Note: relies on the mathematics plugin intercepting `$` normally, or we force it:
            editor.chain().focus().deleteRange(range).insertContent('$$math$$').run()
          },
        },
        {
          title: 'Block Math',
          description: 'Write a block math equation.',
          icon: <PenTool className="w-5 h-5 text-gray-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).insertContent('$$math$$').run()
          },
        },
      ]
    },
    {
      title: 'Callouts',
      items: [
        {
          title: 'Info Callout',
          description: 'Make a piece of info pop.',
          icon: <Info className="w-5 h-5 text-blue-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).setCallout('info').run()
          },
        },
        {
          title: 'Warning Callout',
          description: 'Highlight a warning.',
          icon: <AlertTriangle className="w-5 h-5 text-yellow-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).setCallout('warning').run()
          },
        },
        {
          title: 'Error Callout',
          description: 'Highlight an error.',
          icon: <XCircle className="w-5 h-5 text-red-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).setCallout('error').run()
          },
        },
        {
          title: 'Success Callout',
          description: 'Highlight a success.',
          icon: <CheckCircle2 className="w-5 h-5 text-green-400" />,
          command: ({ editor, range }: any) => {
            editor.chain().focus().deleteRange(range).setCallout('success').run()
          },
        },
      ]
    }
  ].map(group => ({
    ...group,
    items: group.items.filter(item => item.title.toLowerCase().includes(query.toLowerCase()))
  })).filter(group => group.items.length > 0)
}

const CommandList = forwardRef((props: any, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0)

  // flattened list for keyboard nav
  const flatItems = props.items.flatMap((group: any) => group.items)

  useEffect(() => {
    setSelectedIndex(0)
  }, [props.items])

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }: any) => {
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setSelectedIndex((selectedIndex + flatItems.length - 1) % flatItems.length)
        return true
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setSelectedIndex((selectedIndex + 1) % flatItems.length)
        return true
      }
      if (event.key === 'Enter') {
        event.preventDefault()
        const selected = flatItems[selectedIndex]
        if (selected) {
          selected.command(props)
        }
        return true
      }
      return false
    },
  }))

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-[320px] max-h-[400px] overflow-y-auto bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl z-50 py-2 scrollbar-thin scrollbar-thumb-white/10"
      >
        {props.items.length ? (
          props.items.map((group: any, groupIndex: number) => {
            // Calculate global index offset for this group
            let offset = 0
            for (let i = 0; i < groupIndex; i++) {
              offset += props.items[i].items.length
            }

            return (
              <div key={group.title} className="mb-2 px-2">
                <div className="px-2 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {group.title}
                </div>
                {group.items.map((item: any, itemIndex: number) => {
                  const isSelected = selectedIndex === offset + itemIndex
                  return (
                    <button
                      key={item.title}
                      className={`flex items-center w-full px-2 py-2 gap-3 text-left rounded-lg transition-colors ${isSelected ? 'bg-white/10' : 'hover:bg-white/5'
                        }`}
                      onClick={() => item.command(props)}
                    >
                      <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 bg-white/5 rounded-md border border-white/5 shadow-sm">
                        {item.icon}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-200">{item.title}</span>
                        <span className="text-xs text-gray-500">{item.description}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )
          })
        ) : (
          <div className="p-4 text-center text-gray-500 text-sm">No results</div>
        )}
      </motion.div>
    </AnimatePresence>
  )
})
CommandList.displayName = 'CommandList'

export const SlashCommandsConfig = {
  suggestion: {
    items: ({ query }: { query: string }) => getCommandItems(query),
    render: () => {
      let reactRenderer: ReactRenderer
      let popup: Instance[]

      return {
        onStart: (props: any) => {
          reactRenderer = new ReactRenderer(CommandList, {
            props,
            editor: props.editor,
          })

          popup = tippy('body', {
            getReferenceClientRect: props.clientRect,
            appendTo: () => document.body,
            content: reactRenderer.element,
            showOnCreate: true,
            interactive: true,
            trigger: 'manual',
            placement: 'bottom-start',
            theme: 'dark',
            animation: 'scale',
          })
        },
        onUpdate: (props: any) => {
          reactRenderer.updateProps(props)

          popup[0].setProps({
            getReferenceClientRect: props.clientRect,
          })
        },
        onKeyDown: (props: any) => {
          if (props.event.key === 'Escape') {
            popup[0].hide()
            return true
          }
          return (reactRenderer.ref as any)?.onKeyDown(props)
        },
        onExit: () => {
          popup[0].destroy()
          reactRenderer.destroy()
        },
      }
    },
  },
}
