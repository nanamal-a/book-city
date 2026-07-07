import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import type { StoryData, Section } from '../data/storyTypes'
import { getBookmark, saveBookmark, hasBookmark, type Bookmark } from '../utils/bookmark'
import {
  loadReaderSettings,
  saveReaderSettings,
  type ReaderSettings,
  type ReaderFontSize,
  type ReaderLineHeight,
  type ReaderTheme
} from '../utils/readerSettings'
import { BookmarkIcon } from '../components'

interface StoryReaderProps {
  storyData: StoryData
}

// 読書設定の適用値（Tailwind の purge を避けるため、サイズ・行間はインラインスタイル）
const FONT_SIZE_VALUES: Record<ReaderFontSize, string> = {
  sm: '1rem',
  md: '1.125rem',
  lg: '1.3125rem'
}

const LINE_HEIGHT_VALUES: Record<ReaderLineHeight, number> = {
  compact: 1.7,
  normal: 2,
  loose: 2.4
}

// 背景テーマ（クラスはリテラルで持つ）
const READER_THEMES: Record<ReaderTheme, { root: string; header: string; divider: string }> = {
  paper: { root: 'bg-paper text-ink', header: 'bg-paper/95 border-ink/10', divider: 'border-ink/20' },
  sepia: { root: 'bg-[#F2E5C9] text-[#4A3B28]', header: 'bg-[#F2E5C9]/95 border-[#4A3B28]/10', divider: 'border-[#4A3B28]/20' },
  dark: { root: 'bg-[#1B1712] text-[#D8CFC0]', header: 'bg-[#1B1712]/95 border-[#D8CFC0]/10', divider: 'border-[#D8CFC0]/20' }
}

const FONT_SIZE_LABELS: { value: ReaderFontSize; label: string }[] = [
  { value: 'sm', label: '小' },
  { value: 'md', label: '中' },
  { value: 'lg', label: '大' }
]

const LINE_HEIGHT_LABELS: { value: ReaderLineHeight; label: string }[] = [
  { value: 'compact', label: 'つめる' },
  { value: 'normal', label: '標準' },
  { value: 'loose', label: 'ゆったり' }
]

const THEME_LABELS: { value: ReaderTheme; label: string }[] = [
  { value: 'paper', label: '白' },
  { value: 'sepia', label: 'セピア' },
  { value: 'dark', label: '夜間' }
]

// 読了時間の目安（日本語の黙読はおおよそ500字/分）
const READING_CHARS_PER_MIN = 500

function chapterMinutes(content: string): number {
  return Math.max(1, Math.round(content.length / READING_CHARS_PER_MIN))
}

function formatMinutes(minutes: number): string {
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return m > 0 ? `約${h}時間${m}分` : `約${h}時間`
  }
  return `約${minutes}分`
}

// Group chapters into sections by their `section` field (preserves chapter order)
function buildSections(chapters: StoryData['chapters']): Section[] {
  const sections: Section[] = []
  for (const chapter of chapters) {
    if (!chapter.section) continue
    const last = sections[sections.length - 1]
    if (last && last.title === chapter.section) {
      last.chapters.push(chapter)
    } else {
      sections.push({ id: `section-${sections.length}`, title: chapter.section, chapters: [chapter] })
    }
  }
  return sections
}

// Parse dialogue content with **人物** markers
function parseDialogueContent(content: string) {
  const parts: { type: 'speaker' | 'text' | 'stage-direction'; content: string }[] = []
  const lines = content.replace(/\r\n?/g, '\n').split('\n')

  for (const line of lines) {
    const speakerMatch = line.match(/^\*\*([^*]+)\*\*$/)
    if (speakerMatch) {
      parts.push({ type: 'speaker', content: speakerMatch[1] })
    } else if (line.startsWith('登場人物：') || line.startsWith('場所：')) {
      parts.push({ type: 'stage-direction', content: line })
    } else if (line.trim()) {
      parts.push({ type: 'text', content: line })
    }
  }

  return parts
}

// Collapsible Section component
function CollapsibleSection({
  section,
  activeChapter,
  onChapterClick,
  defaultOpen = false
}: {
  section: Section
  activeChapter: string
  onChapterClick: (id: string) => void
  defaultOpen?: boolean
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const hasActiveChapter = section.chapters.some(c => c.id === activeChapter)

  // Auto-open if active chapter is in this section
  useEffect(() => {
    if (hasActiveChapter && !isOpen) {
      setIsOpen(true)
    }
  }, [hasActiveChapter])

  return (
    <div className="mb-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors text-sm font-medium ${
          hasActiveChapter
            ? 'bg-gold/10 text-gold'
            : 'bg-ink/5 text-ink/80 hover:bg-ink/10'
        }`}
      >
        <span>{section.title}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && (
        <ul className="mt-1 ml-2 space-y-0.5">
          {section.chapters.map((chapter) => (
            <li key={chapter.id}>
              <button
                onClick={() => onChapterClick(chapter.id)}
                className={`w-full text-left px-4 py-2 rounded-lg transition-colors text-sm ${
                  activeChapter === chapter.id
                    ? 'bg-gold/20 text-gold font-medium'
                    : 'hover:bg-ink/5 text-ink/60'
                }`}
              >
                {chapter.title.replace(section.title + ' ', '')}
                <span className="ml-1.5 text-xs text-ink/30">{formatMinutes(chapterMinutes(chapter.content))}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function StoryReader({ storyData }: StoryReaderProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [showExitModal, setShowExitModal] = useState(false)
  const [showBookmarkModal, setShowBookmarkModal] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showBookmarkInfo, setShowBookmarkInfo] = useState(false)
  const [settings, setSettings] = useState<ReaderSettings>(() => loadReaderSettings())
  const [pendingBookmark, setPendingBookmark] = useState<Bookmark | null>(null)
  const [activeChapter, setActiveChapter] = useState<string>(storyData.chapters[0]?.id || '')
  const chapterRefs = useRef<Record<string, HTMLElement | null>>({})
  // しおりの復元確認が済むまで自動保存を止める（保存済みしおりの上書き防止）
  const autoSaveAllowed = useRef(false)
  const navigate = useNavigate()
  const sections = useMemo(
    () => storyData.sections ?? buildSections(storyData.chapters),
    [storyData]
  )
  const totalMinutes = useMemo(
    () => storyData.chapters.reduce((sum, c) => sum + chapterMinutes(c.content), 0),
    [storyData]
  )
  const readerTheme = READER_THEMES[settings.theme]

  const updateSettings = useCallback((patch: Partial<ReaderSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...patch }
      saveReaderSettings(next)
      return next
    })
  }, [])

  // Check for existing bookmark on mount
  useEffect(() => {
    if (hasBookmark(storyData.bookId)) {
      setPendingBookmark(getBookmark(storyData.bookId))
      setShowBookmarkModal(true)
    } else {
      autoSaveAllowed.current = true
    }
  }, [storyData.bookId])

  // Disable scroll when modal is open
  useEffect(() => {
    if (showExitModal || showBookmarkModal) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [showExitModal, showBookmarkModal])

  const closeBookmarkModal = useCallback(() => {
    setShowBookmarkModal(false)
    setPendingBookmark(null)
    autoSaveAllowed.current = true
  }, [])

  // Restore bookmark position
  const restoreBookmark = useCallback(() => {
    if (pendingBookmark) {
      const element = chapterRefs.current[pendingBookmark.chapterId]
      let top: number
      if (element && typeof pendingBookmark.ratio === 'number') {
        // 章内割合から位置を再計算（レイアウト変更に強い）
        top = element.offsetTop + pendingBookmark.ratio * element.offsetHeight - 100
      } else {
        // 旧形式のしおり
        top = pendingBookmark.scrollY ?? 0
      }
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
    }
    closeBookmarkModal()
  }, [pendingBookmark, closeBookmarkModal])

  // 章検出＋自動しおり（スクロール停止後に chapterId＋章内割合を保存）
  useEffect(() => {
    let saveTimer: number | undefined

    const findChapterAt = (position: number) => {
      for (const chapter of storyData.chapters) {
        const element = chapterRefs.current[chapter.id]
        if (element) {
          const { offsetTop, offsetHeight } = element
          if (position >= offsetTop && position < offsetTop + offsetHeight) {
            return { chapter, offsetTop, offsetHeight }
          }
        }
      }
      return null
    }

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150

      const found = findChapterAt(scrollPosition)
      if (found) {
        setActiveChapter(found.chapter.id)
      }

      if (saveTimer) window.clearTimeout(saveTimer)
      saveTimer = window.setTimeout(() => {
        // ページ冒頭では保存しない（未読と区別がつかなくなるため）
        if (!autoSaveAllowed.current || window.scrollY < 200) return
        const pos = window.scrollY + 150
        const target = findChapterAt(pos)
        if (target) {
          const ratio = Math.min(1, Math.max(0, (pos - target.offsetTop) / target.offsetHeight))
          saveBookmark(storyData.bookId, { chapterId: target.chapter.id, ratio })
        }
      }, 800)
    }

    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (saveTimer) window.clearTimeout(saveTimer)
    }
  }, [storyData])

  const scrollToChapter = (chapterId: string) => {
    const element = chapterRefs.current[chapterId]
    if (element) {
      const offset = 100
      const elementPosition = element.offsetTop - offset
      window.scrollTo({ top: elementPosition, behavior: 'smooth' })
    }
    setIsSidebarOpen(false)
  }

  const handleExit = () => {
    setShowExitModal(true)
    setIsSidebarOpen(false)
  }

  const confirmExit = () => {
    navigate(storyData.backPath)
  }

  // Render content based on type
  const renderContent = (content: string) => {
    const contentStyle = {
      fontSize: FONT_SIZE_VALUES[settings.fontSize],
      lineHeight: LINE_HEIGHT_VALUES[settings.lineHeight]
    }

    if (storyData.isDialogue) {
      const parts = parseDialogueContent(content)
      return (
        <div className="space-y-4" style={contentStyle}>
          {parts.map((part, index) => {
            if (part.type === 'speaker') {
              return (
                <div key={index} className="mt-8 mb-4">
                  <span className="inline-block px-4 py-1.5 bg-gold/20 text-gold font-medium rounded-full text-sm leading-normal">
                    {part.content}
                  </span>
                </div>
              )
            } else if (part.type === 'stage-direction') {
              return (
                <p key={index} className={`opacity-60 text-sm italic pl-4 border-l-2 ${readerTheme.divider}`}>
                  {part.content}
                </p>
              )
            } else {
              return (
                <p key={index} className="opacity-80 pl-4">
                  {part.content}
                </p>
              )
            }
          })}
        </div>
      )
    }

    // Regular content
    return (
      <div className="max-w-none" style={contentStyle}>
        {content.replace(/\r\n?/g, '\n').split('\n\n').map((paragraph, index) => (
          <p key={index} className="mb-6 opacity-80 text-justify">
            {paragraph}
          </p>
        ))}
      </div>
    )
  }

  return (
    <div className={`min-h-screen font-serif-jp transition-colors ${readerTheme.root}`}>
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 backdrop-blur border-b z-40 transition-colors ${readerTheme.header}`}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="font-mincho text-lg truncate">{storyData.bookTitle}</h1>
          <div className="flex items-center gap-1">
            <button
              onClick={() => { setShowBookmarkInfo(!showBookmarkInfo); setShowSettings(false) }}
              className="p-2 hover:bg-ink/5 rounded-lg transition-colors"
              aria-label="しおりについて"
            >
              <BookmarkIcon className="w-6 h-6" />
            </button>
            <button
              onClick={() => { setShowSettings(!showSettings); setShowBookmarkInfo(false) }}
              className="p-2 hover:bg-ink/5 rounded-lg transition-colors"
              aria-label="読書設定"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-ink/5 rounded-lg transition-colors"
              aria-label="目次を開く"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Bookmark Info Popover */}
      {showBookmarkInfo && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowBookmarkInfo(false)} />
          <div className="fixed top-16 right-4 z-50 bg-white text-ink rounded-2xl shadow-2xl border border-ink/10 p-5 w-72">
            <div className="flex items-center gap-2 mb-3">
              <BookmarkIcon className="w-5 h-5 text-gold" lightFill />
              <h3 className="font-mincho text-sm text-ink/70">しおりについて</h3>
            </div>
            <p className="text-sm text-ink/70 leading-relaxed mb-3">
              読んだ場所は<span className="text-gold font-medium">自動でしおりに保存</span>されます。
              次にこの本を開いたとき「続きから読みますか？」と表示されます。
            </p>
            <p className="text-xs text-ink/45 leading-relaxed border-t border-ink/10 pt-3">
              ※しおりはこの端末のブラウザ内に保存されます。ブラウザのキャッシュ（サイトデータ）を削除すると消えてしまうためご注意ください。
            </p>
          </div>
        </>
      )}

      {/* Reader Settings Popover */}
      {showSettings && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowSettings(false)} />
          <div className="fixed top-16 right-4 z-50 bg-white text-ink rounded-2xl shadow-2xl border border-ink/10 p-5 w-72">
            <h3 className="font-mincho text-sm mb-4 text-ink/60">読書設定</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-ink/50 mb-2">文字サイズ</p>
                <div className="flex gap-2">
                  {FONT_SIZE_LABELS.map(({ value, label }) => (
                    <button
                      key={value}
                      onClick={() => updateSettings({ fontSize: value })}
                      className={`flex-1 py-2 rounded-lg text-sm transition-colors ${
                        settings.fontSize === value
                          ? 'bg-gold text-white font-medium'
                          : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-ink/50 mb-2">行間</p>
                <div className="flex gap-2">
                  {LINE_HEIGHT_LABELS.map(({ value, label }) => (
                    <button
                      key={value}
                      onClick={() => updateSettings({ lineHeight: value })}
                      className={`flex-1 py-2 rounded-lg text-sm transition-colors ${
                        settings.lineHeight === value
                          ? 'bg-gold text-white font-medium'
                          : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-ink/50 mb-2">背景</p>
                <div className="flex gap-2">
                  {THEME_LABELS.map(({ value, label }) => (
                    <button
                      key={value}
                      onClick={() => updateSettings({ theme: value })}
                      className={`flex-1 py-2 rounded-lg text-sm transition-colors ${
                        settings.theme === value
                          ? 'bg-gold text-white font-medium'
                          : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 right-0 h-full w-80 max-w-[85vw] bg-paper text-ink shadow-2xl z-50 transform transition-transform duration-300 ${
          isSidebarOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-ink/10 flex items-center justify-between">
            <div>
              <h2 className="font-mincho text-xl">目次</h2>
              <p className="text-xs text-ink/40 mt-1">読了目安 {formatMinutes(totalMinutes)}</p>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 hover:bg-ink/5 rounded-lg transition-colors"
              aria-label="閉じる"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-4">
            {sections.length > 0 ? (
              // Render collapsible sections
              <div className="space-y-1">
                {sections.map((section, index) => (
                  <CollapsibleSection
                    key={section.id}
                    section={section}
                    activeChapter={activeChapter}
                    onChapterClick={scrollToChapter}
                    defaultOpen={index === 0}
                  />
                ))}
              </div>
            ) : (
              // Flat list
              <ul className="space-y-1">
                {storyData.chapters.map((chapter) => (
                  <li key={chapter.id}>
                    <button
                      onClick={() => scrollToChapter(chapter.id)}
                      className={`w-full text-left px-4 py-3 rounded-lg transition-colors text-sm ${
                        activeChapter === chapter.id
                          ? 'bg-gold/20 text-gold font-medium'
                          : 'hover:bg-ink/5 text-ink/70'
                      }`}
                    >
                      {chapter.title}
                      <span className="ml-1.5 text-xs text-ink/30">{formatMinutes(chapterMinutes(chapter.content))}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </nav>

          <div className="p-4 border-t border-ink/10 space-y-2">
            <button
              onClick={handleExit}
              className="w-full px-4 py-3 border border-ink/20 rounded-lg text-ink/70 hover:bg-ink/5 transition-colors text-sm"
            >
              感想ページに戻る
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full px-4 py-3 bg-gold rounded-lg text-white hover:bg-amber-600 transition-colors text-sm"
            >
              Libraryに戻る
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="pt-20 pb-24">
        <div className="max-w-3xl mx-auto px-6">
          {storyData.chapters.map((chapter) => (
            <section
              key={chapter.id}
              id={chapter.id}
              ref={(el) => { chapterRefs.current[chapter.id] = el }}
              className="mb-16"
            >
              <h2 className={`font-mincho text-2xl md:text-3xl mb-8 pb-4 border-b ${readerTheme.divider}`}>
                {chapter.title}
              </h2>
              {renderContent(chapter.content)}
            </section>
          ))}
        </div>
      </main>

      {/* Back to Top Button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-6 right-6 w-12 h-12 bg-gold text-white rounded-full shadow-lg hover:bg-amber-600 transition-colors flex items-center justify-center z-30"
        aria-label="ページトップへ"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>

      {/* Exit Confirmation Modal */}
      {showExitModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
          onClick={() => setShowExitModal(false)}
        >
          <div
            className="bg-white text-ink rounded-2xl p-8 max-w-md w-11/12 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </div>
              <h3 className="font-mincho text-xl text-ink mb-2">
                感想ページへ戻ります
              </h3>
              <p className="text-ink/60 text-sm mb-6">よろしいですか？</p>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowExitModal(false)}
                  className="flex-1 px-6 py-3 border border-ink/20 text-ink rounded-full font-medium hover:bg-ink/5 transition-colors"
                >
                  キャンセル
                </button>
                <button
                  onClick={confirmExit}
                  className="flex-1 px-6 py-3 bg-gold text-white rounded-full font-medium hover:bg-amber-600 transition-colors"
                >
                  戻る
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bookmark Restoration Modal */}
      {showBookmarkModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
          onClick={closeBookmarkModal}
        >
          <div
            className="bg-white text-ink rounded-2xl p-8 max-w-md w-11/12 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookmarkIcon className="w-8 h-8 text-gold" lightFill />
              </div>
              <h3 className="font-mincho text-xl text-ink mb-2">
                続きから読みますか？
              </h3>
              <p className="text-ink/50 text-xs mb-6">読んだ場所は自動でしおりに保存されます</p>
              <div className="flex gap-4">
                <button
                  onClick={closeBookmarkModal}
                  className="flex-1 px-6 py-3 border border-ink/20 text-ink rounded-full font-medium hover:bg-ink/5 transition-colors"
                >
                  最初から
                </button>
                <button
                  onClick={restoreBookmark}
                  className="flex-1 px-6 py-3 bg-gold text-white rounded-full font-medium hover:bg-amber-600 transition-colors"
                >
                  続きから
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
