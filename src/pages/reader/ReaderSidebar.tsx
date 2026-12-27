import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Book } from '../../data/books'
import type { Section, StoryData } from '../../data/storyTypes'
import { chapterMinutes, formatMinutes } from '../../utils/minutes'
import { useFocusTrap } from '../../utils/useFocusTrap'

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
        aria-expanded={isOpen}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors text-sm font-medium ${
          hasActiveChapter
            ? 'bg-gold/10 text-gold-ink'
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
                aria-current={activeChapter === chapter.id ? 'true' : undefined}
                className={`w-full text-left px-4 py-2 rounded-lg transition-colors text-sm ${
                  activeChapter === chapter.id
                    ? 'bg-gold/15 text-gold-ink font-medium'
                    : 'hover:bg-ink/5 text-ink/60'
                }`}
              >
                {chapter.title.startsWith(section.title) ? chapter.title.slice(section.title.length).trim() || chapter.title : chapter.title}
                <span className="ml-1.5 text-xs text-ink/60">{formatMinutes(chapterMinutes(chapter.content))}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

interface ReaderSidebarProps {
  storyData: StoryData
  book: Book | undefined
  activeChapter: string
  isOpen: boolean
  onClose: () => void
  onChapterClick: (chapterId: string) => void
}

export function ReaderSidebar({ storyData, book, activeChapter, isOpen, onClose, onChapterClick }: ReaderSidebarProps) {
  const ref = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const sections = useMemo(() => storyData.sections ?? buildSections(storyData.chapters), [storyData])
  const totalMinutes = useMemo(
    () => storyData.chapters.reduce((sum, c) => sum + chapterMinutes(c.content), 0),
    [storyData]
  )
  useFocusTrap(ref, isOpen)

  // 章の多い作品でも、開いたときに、いま読んでいる章が見えるようにする
  useEffect(() => {
    const nav = navRef.current
    const current = isOpen && nav?.querySelector('[aria-current]')
    if (!nav || !current) return
    const top = current.getBoundingClientRect().top - nav.getBoundingClientRect().top
    if (top < 0 || top > nav.clientHeight - 60) nav.scrollTop += top - nav.clientHeight / 3
  }, [isOpen])

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50"
          onClick={onClose}
        />
      )}

      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="目次"
        tabIndex={-1}
        className={`fixed top-0 right-0 h-full w-80 max-w-[85vw] bg-paper text-ink shadow-2xl z-50 focus:outline-none transform duration-300 ${
          // 開くときは即座に visible にする（フォーカスを移すため）。閉じるときだけ visibility も遅らせる
          isOpen ? 'transition-transform translate-x-0 visible' : 'transition-[transform,visibility] translate-x-full invisible'
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-ink/10 flex items-center justify-between">
            <div>
              <h2 className="font-mincho text-xl">目次</h2>
              <p className="text-xs text-ink/70 mt-1">読了目安 {formatMinutes(totalMinutes)}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-ink/5 rounded-lg transition-colors"
              aria-label="閉じる"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <nav ref={navRef} className="flex-1 overflow-y-auto overscroll-contain p-4">
            {sections.length > 0 ? (
              // Render collapsible sections
              <div className="space-y-1">
                {sections.map((section, index) => (
                  <CollapsibleSection
                    key={section.id}
                    section={section}
                    activeChapter={activeChapter}
                    onChapterClick={onChapterClick}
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
                      onClick={() => onChapterClick(chapter.id)}
                      aria-current={activeChapter === chapter.id ? 'true' : undefined}
                      className={`w-full text-left px-4 py-3 rounded-lg transition-colors text-sm ${
                        activeChapter === chapter.id
                          ? 'bg-gold/15 text-gold-ink font-medium'
                          : 'hover:bg-ink/5 text-ink/70'
                      }`}
                    >
                      {chapter.title}
                      <span className="ml-1.5 text-xs text-ink/60">{formatMinutes(chapterMinutes(chapter.content))}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </nav>

          <div className="p-4 border-t border-ink/10 space-y-2">
            {book?.hasReview && (
              <Link
                to={book.path}
                className="block w-full px-4 py-3 border border-ink/20 rounded-lg text-center text-ink/70 hover:bg-ink/5 transition-colors text-sm"
              >
                感想を読む（ネタバレあり）
              </Link>
            )}
            <button
              onClick={() => navigate('/')}
              className="w-full px-4 py-3 bg-gold rounded-lg text-white hover:bg-amber-600 transition-colors text-sm"
            >
              Libraryに戻る
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
