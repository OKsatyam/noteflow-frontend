'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Sun, Moon, Twitter, Link2, X, Check } from 'lucide-react'
import { toast } from 'sonner'
import { analytics } from '@/lib/analytics'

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

interface PublicPageClientProps {
  page: PageData
  html: string
  username: string
  publishedDate: string
  readingTime: number
}

export default function PublicPageClient({
  page,
  html,
  username,
  publishedDate,
  readingTime,
}: PublicPageClientProps) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [showCTA, setShowCTA] = useState(false)
  const [ctaDismissed, setCtaDismissed] = useState(false)
  const [copied, setCopied] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const ctaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const ctaScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Theme init
  useEffect(() => {
    const stored = localStorage.getItem('public-theme')
    if (stored === 'dark' || stored === 'light') {
      setTheme(stored)
    } else {
      setTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    }
    const dismissed = localStorage.getItem('public-cta-dismissed')
    if (dismissed === '1') setCtaDismissed(true)
  }, [])

  // Theme effect
  useEffect(() => {
    localStorage.setItem('public-theme', theme)
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  // Analytics: page viewed
  useEffect(() => {
    analytics.publicPageViewed(username, page.slug)
  }, [username, page.slug])

  // Navbar scroll blur
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // CTA bar: show after 60% scroll OR 30s
  useEffect(() => {
    if (ctaDismissed) return

    const onScroll = () => {
      const scrolled = window.scrollY
      const total = document.body.scrollHeight - window.innerHeight
      if (total > 0 && scrolled / total >= 0.6) {
        setShowCTA(true)
        window.removeEventListener('scroll', onScroll)
      }
    }
    window.addEventListener('scroll', onScroll)

    ctaTimerRef.current = setTimeout(() => {
      if (!ctaDismissed) setShowCTA(true)
    }, 30000)

    return () => {
      window.removeEventListener('scroll', onScroll)
      if (ctaTimerRef.current) clearTimeout(ctaTimerRef.current)
    }
  }, [ctaDismissed])

  const dismissCTA = () => {
    setShowCTA(false)
    setCtaDismissed(true)
    localStorage.setItem('public-cta-dismissed', '1')
  }

  const currentUrl = typeof window !== 'undefined' ? window.location.href : ''
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(page.title)}&url=${encodeURIComponent(currentUrl)}`

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl)
      setCopied(true)
      toast.success('Link copied!')
      analytics.publicPageShared('copy_link')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy link')
    }
  }

  const isDark = theme === 'dark'

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{ background: isDark ? '#080808' : '#ffffff', color: isDark ? '#E2E2E2' : '#1a1a1a' }}
    >
      {/* ── NAVBAR ── */}
      <nav
        className="fixed top-0 left-0 right-0 z-40 transition-all duration-300"
        style={{
          background: scrolled
            ? isDark
              ? 'rgba(8,8,8,0.85)'
              : 'rgba(255,255,255,0.85)'
            : 'transparent',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          borderBottom: scrolled
            ? `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`
            : 'none',
        }}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 rounded-lg bg-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">N</span>
            </div>
            <span className="font-bold text-base" style={{ color: isDark ? '#fff' : '#1a1a1a' }}>
              NoteFlow
            </span>
          </Link>
          <button
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-lg transition-colors"
            style={{
              background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
              color: isDark ? '#aaa' : '#555',
            }}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* ── COVER IMAGE ── */}
      {page.coverImage && (
        <div className="w-full" style={{ height: 'clamp(200px, 30vw, 400px)' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={page.coverImage}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* ── MAIN CONTENT ── */}
      <main className="max-w-[740px] mx-auto px-4 sm:px-6 pt-24 pb-32">
        {/* Page icon */}
        {page.icon && (
          <div className="text-[4rem] leading-none mb-4 select-none">{page.icon}</div>
        )}

        {/* Title */}
        <h1
          className="font-extrabold leading-tight mb-6"
          style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            lineHeight: 1.2,
            color: isDark ? '#ffffff' : '#111111',
          }}
        >
          {page.title}
        </h1>

        {/* Author row */}
        <div className="flex flex-wrap items-center gap-2 mb-6 text-sm">
          <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {page.userId.name.charAt(0).toUpperCase()}
          </div>
          <span className="font-semibold" style={{ color: isDark ? '#E2E2E2' : '#1a1a1a' }}>
            {page.userId.name}
          </span>
          <span style={{ color: isDark ? '#666' : '#999' }}>·</span>
          <span style={{ color: isDark ? '#888' : '#666' }}>@{username}</span>
          <span style={{ color: isDark ? '#666' : '#999' }}>·</span>
          <span style={{ color: isDark ? '#888' : '#666' }}>{publishedDate}</span>
          <span style={{ color: isDark ? '#666' : '#999' }}>·</span>
          <span style={{ color: isDark ? '#888' : '#666' }}>{readingTime} min read</span>
        </div>

        {/* Divider */}
        <div
          className="mb-8"
          style={{ borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}` }}
        />

        {/* Content */}
        <div
          className={`public-content ${isDark ? 'public-content-dark' : 'public-content-light'}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />

        {/* Footer divider */}
        <div
          className="mt-12 mb-8"
          style={{ borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}` }}
        />

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/"
            className="text-sm transition-colors"
            style={{ color: isDark ? '#888' : '#666' }}
          >
            Written with ❤️ using{' '}
            <span className="text-purple-400 font-semibold hover:text-purple-300">NoteFlow</span>
          </Link>
          <div className="flex items-center gap-2">
            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => analytics.publicPageShared('twitter')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              style={{
                background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                color: isDark ? '#aaa' : '#555',
              }}
            >
              <Twitter className="w-3.5 h-3.5" />
              Share
            </a>
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              style={{
                background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                color: isDark ? '#aaa' : '#555',
              }}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Link2 className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy link'}
            </button>
          </div>
        </div>
      </main>

      {/* ── FLOATING CTA BAR ── */}
      {showCTA && !ctaDismissed && (
        <div
          className="fixed bottom-0 left-0 right-0 z-50 transition-all duration-300"
          style={{
            background: isDark ? '#111111' : '#ffffff',
            borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
            boxShadow: '0 -8px 40px rgba(0,0,0,0.3)',
          }}
        >
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-7 h-7 rounded-lg bg-purple-600 flex items-center justify-center flex-shrink-0 hidden sm:flex">
                <span className="text-white font-bold text-sm">N</span>
              </div>
              <div>
                <span className="font-bold text-sm" style={{ color: isDark ? '#fff' : '#1a1a1a' }}>
                  NoteFlow{' '}
                </span>
                <span className="text-sm" style={{ color: isDark ? '#888' : '#666' }}>
                  Like what you&apos;re reading? Create your own pages for free.
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Link
                href="/login"
                className="text-sm px-3 py-2 rounded-lg transition-colors"
                style={{ color: isDark ? '#aaa' : '#666' }}
              >
                Login
              </Link>
              <Link
                href="/signup"
                onClick={() => analytics.publicPageCTAClicked('signup')}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-full text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Start Writing Free →
              </Link>
              <button
                onClick={dismissCTA}
                className="p-1.5 rounded-lg transition-colors"
                style={{ color: isDark ? '#666' : '#aaa' }}
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── INLINE CSS ── */}
      <style>{`
        .public-content {
          font-size: 18px;
          line-height: 1.8;
          max-width: 680px;
          margin: 0 auto;
        }
        .public-content-dark { color: #E2E2E2; }
        .public-content-light { color: #1a1a1a; }

        .public-content h1 { font-size: 2.25rem; font-weight: 800; margin: 2rem 0 0.5rem; line-height: 1.2; }
        .public-content h2 { font-size: 1.75rem; font-weight: 700; margin: 1.5rem 0 0.5rem; line-height: 1.3; }
        .public-content h3 { font-size: 1.4rem; font-weight: 600; margin: 1.25rem 0 0.25rem; line-height: 1.4; }

        .public-content p { margin: 0.75rem 0; }

        .public-content blockquote {
          border-left: 4px solid #7c3aed;
          padding: 0.75rem 1rem;
          margin: 1rem 0;
          font-style: italic;
          background: rgba(124,58,237,0.06);
          border-radius: 0 6px 6px 0;
        }

        .public-content ul { list-style: disc; padding-left: 1.5rem; margin: 0.5rem 0; }
        .public-content ol { list-style: decimal; padding-left: 1.5rem; margin: 0.5rem 0; }
        .public-content li { margin: 0.25rem 0; }

        .public-content ul[data-type="taskList"] { list-style: none; padding-left: 0; }
        .public-content ul[data-type="taskList"] li { display: flex; gap: 0.75rem; align-items: flex-start; }
        .public-content ul[data-type="taskList"] li[data-checked="true"] > div { text-decoration: line-through; opacity: 0.5; }

        .public-content code { background: #1e1e1e; color: #c084fc; padding: 2px 6px; border-radius: 4px; font-size: 0.875em; font-family: monospace; }
        .public-content pre { background: #1a1a1a; border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 1.25rem; overflow-x: auto; margin: 1rem 0; }
        .public-content pre code { background: none; color: #e5e5e5; padding: 0; font-size: 14px; }

        .public-content table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
        .public-content td, .public-content th { border: 1px solid rgba(255,255,255,0.1); padding: 8px 16px; }
        .public-content th { font-weight: 600; background: rgba(255,255,255,0.04); }

        .public-content img { max-width: 100%; border-radius: 8px; margin: 1rem 0; }
        .public-content a {
          color: #a78bfa;
          text-decoration: underline;
          text-underline-offset: 3px;
          text-decoration-color: rgba(167,139,250,0.4);
          transition: all 0.2s ease;
          word-break: break-word;
        }
        .public-content a:hover {
          color: #c4b5fd;
          text-decoration-color: rgba(196,181,253,0.8);
        }
        .public-content-light a {
          color: #7c3aed;
          text-decoration-color: rgba(124,58,237,0.4);
        }
        .public-content-light a:hover {
          color: #6d28d9;
          text-decoration-color: rgba(109,40,217,0.8);
        }

        .public-content div[data-youtube-video] { position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 8px; margin: 1rem 0; }
        .public-content div[data-youtube-video] iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }

        .public-content hr { border: none; border-top: 1px solid rgba(255,255,255,0.1); margin: 2rem 0; }

        @media (max-width: 640px) {
          .public-content { font-size: 16px; }
          .public-content h1 { font-size: 1.75rem; }
          .public-content h2 { font-size: 1.4rem; }
          .public-content h3 { font-size: 1.2rem; }
        }
      `}</style>
    </div>
  )
}
