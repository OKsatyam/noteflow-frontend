import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { generateHTML } from '@tiptap/html'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import { TextStyle } from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import TextAlign from '@tiptap/extension-text-align'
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
import { all, createLowlight } from 'lowlight'
import PublicPageClient from './PublicPageClient'

const lowlight = createLowlight(all)

interface PageData {
  _id: string
  title: string
  content: any
  status: 'draft' | 'published'
  coverImage?: string
  icon?: string
  slug: string
  createdAt: string
  updatedAt: string
  userId: {
    name: string
    username: string
  }
}

function extractTextFromTiptap(content: any): string {
  if (!content || !content.content) return ''
  return content.content
    .flatMap((node: any) => node.content || [])
    .filter((node: any) => node.type === 'text')
    .map((node: any) => node.text)
    .join(' ')
}

async function fetchPublicPage(username: string, slug: string): Promise<PageData | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL
    const res = await fetch(`${baseUrl}/api/v1/public/${username}/${slug}`, {
      next: { revalidate: 60 },
    })
    if (!res.ok) return null
    const data = await res.json()
    return data?.data ?? null
  } catch {
    return null
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string; slug: string }>
}): Promise<Metadata> {
  const { username, slug } = await params
  const page = await fetchPublicPage(username, slug)
  if (!page) {
    return { title: 'Page Not Found | NoteFlow' }
  }
  const description = page.content
    ? extractTextFromTiptap(page.content).slice(0, 160)
    : `Read ${page.title} on NoteFlow`

  return {
    title: `${page.title} by @${username} | NoteFlow`,
    description,
    openGraph: {
      title: page.title,
      description,
      type: 'article',
      authors: [username],
      images: page.coverImage ? [page.coverImage] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: page.title,
      description,
      images: page.coverImage ? [page.coverImage] : [],
    },
  }
}

export default async function PublicPage({
  params,
}: {
  params: Promise<{ username: string; slug: string }>
}) {
  const { username, slug } = await params
  const page = await fetchPublicPage(username, slug)

  if (!page) {
    notFound()
  }

  if (page.status !== 'published') {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <p className="text-5xl mb-6">🔒</p>
          <h1 className="text-2xl font-bold text-white mb-3">This page is not published</h1>
          <p className="text-gray-400 text-sm">
            The author hasn&apos;t made this page public yet.
          </p>
        </div>
      </div>
    )
  }

  // Generate HTML from Tiptap JSON on the server
  let html = ''
  if (page.content) {
    try {
      const rawHtml = generateHTML(page.content, [
        StarterKit,
        Underline,
        TextStyle,
        Color,
        Highlight.configure({ multicolor: true }),
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        TaskList,
        TaskItem.configure({ nested: true }),
        Table,
        TableRow,
        TableCell,
        TableHeader,
        Image,
        Link.configure({
          openOnClick: false,
          autolink: true,
          linkOnPaste: true,
        }),
        Youtube,
        CodeBlockLowlight.configure({ lowlight }),
      ])
      // Ensure every link opens in a new tab
      html = rawHtml.replace(
        /<a(?=\s)/g,
        '<a target="_blank" rel="noopener noreferrer"'
      )
    } catch {
      html = '<p>Could not render content.</p>'
    }
  }

  // Calculate reading time
  const wordCount = extractTextFromTiptap(page.content).split(/\s+/).filter(Boolean).length
  const readingTime = Math.max(1, Math.round(wordCount / 200))

  // Format date
  const publishedDate = new Date(page.updatedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <PublicPageClient
      page={page}
      html={html}
      username={username}
      publishedDate={publishedDate}
      readingTime={readingTime}
    />
  )
}
