import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react'
import { flushSync } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { StoryData, Section } from '../data/storyTypes'
import { books } from '../data/books'
import { casualEditions, type CasualText } from '../data/casual'
import { getBookmark, saveBookmark, isInProgress, type Bookmark } from '../utils/bookmark'
import {
  loadReaderSettings,
  saveReaderSettings,
  type ReaderSettings,
  type ReaderFontSize,
  type ReaderLineHeight,
  type ReaderTheme
} from '../utils/readerSettings'
import { chapterMinutes, formatMinutes } from '../utils/minutes'
import { BookmarkIcon } from '../components'
import { ChapterBody } from '../components/ChapterBody'
import { useFocusTrap } from '../utils/useFocusTrap'

interface StoryReaderProps {
  storyData: StoryData
}

// 「いま読んでいる行」とみなす画面上端からの距離。保存と復元で必ず同じ値を使う
const READING_LINE = 150

// ロビーから渡される開き方。指定がなければ、しおりがあるときに確認する
type StartMode = 'resume' | 'beginning'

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

// 「いま読んでいる行」にある段落を探す（段落は上から順に並んでいるので二分探索）
function findReadingParagraph(root: ParentNode): { element: Element; index: number; ratio: number } | null {
  const paragraphs = root.querySelectorAll('[data-p]')
  let low = 0
  let high = paragraphs.length - 1
  let index = -1
  while (low <= high) {
    const middle = (low + high) >> 1
    if (paragraphs[middle].getBoundingClientRect().top <= READING_LINE) {
      index = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  if (index < 0) return null
  const element = paragraphs[index]
  const { top, height } = element.getBoundingClientRect()
  return { element, index, ratio: height > 0 ? Math.min(1, (READING_LINE - top) / height) : 0 }
}

// ふつうの訳とくだけた訳に共通の段落（data-b）の、上端と高さ
function measureBlock(section: ParentNode, block: number): { top: number; height: number } | null {
  const lines = section.querySelectorAll(`[data-b="${block}"]`)
  if (lines.length === 0) return null
  const { top } = lines[0].getBoundingClientRect()
  return { top, height: lines[lines.length - 1].getBoundingClientRect().bottom - top }
}

// 読んでいる行が、共通の段落のどのあたりか
function findReadingBlock(element: Element): { section: Element; block: number; ratio: number } | null {
  const section = element.closest('section')
  const block = Number(element.getAttribute('data-b'))
  const box = section && measureBlock(section, block)
  if (!box) return null
  return { section, block, ratio: box.height > 0 ? Math.min(1, (READING_LINE - box.top) / box.height) : 0 }
}

// 組み直したあとに、同じ所が読書位置からどれだけ離れたかを返す関数を作る
type Anchor = () => number

function anchorToParagraph(): Anchor | null {
  const found = findReadingParagraph(document)
  return found && (() => {
    const { top, height } = found.element.getBoundingClientRect()
    return top + found.ratio * height - READING_LINE
  })
}

// 訳を切り替えると行数が変わるので、両方の訳に共通の段落で合わせる
function anchorToBlock(): Anchor | null {
  const found = findReadingParagraph(document)
  const place = found && findReadingBlock(found.element)
  if (!place) return anchorToParagraph()
  return () => {
    const box = measureBlock(place.section, place.block)
    return box ? box.top + place.ratio * box.height - READING_LINE : 0
  }
}

// 長い作品は全章を一度に組むと何秒も固まるので、読む所のまわりから順に足していく
type Range = { from: number; to: number }
const CHARS_PER_STEP = 4000

function extendDown(chapters: StoryData['chapters'], to: number): number {
  let next = to
  for (let chars = 0; next < chapters.length - 1 && chars < CHARS_PER_STEP; ) chars += chapters[++next].content.length
  return next
}

function extendUp(chapters: StoryData['chapters'], from: number): number {
  let next = from
  for (let chars = 0; next > 0 && chars < CHARS_PER_STEP; ) chars += chapters[--next].content.length
  return next
}

// index の章を読み始めるのに要る範囲。手前も入れて、先頭の段落でも同じ高さに置けるようにする
function rangeAround(chapters: StoryData['chapters'], index: number): Range {
  return { from: extendUp(chapters, index), to: extendDown(chapters, index) }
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
                <span className="ml-1.5 text-xs text-ink/60">{formatMinutes(chapterMinutes(chapter.content))}</span>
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
  const [showBookmarkModal, setShowBookmarkModal] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showBookmarkInfo, setShowBookmarkInfo] = useState(false)
  const [settings, setSettings] = useState<ReaderSettings>(() => loadReaderSettings())
  const [hasSaved, setHasSaved] = useState(() => isInProgress(getBookmark(storyData.bookId)))
  const [activeChapter, setActiveChapter] = useState<string>(storyData.chapters[0]?.id || '')
  const chapters = storyData.chapters
  const location = useLocation()
  const startMode = (location.state as { start?: StartMode } | null)?.start
  const [range, setRange] = useState<Range>(() => {
    const bookmark = startMode === 'resume' ? getBookmark(storyData.bookId) : null
    return rangeAround(chapters, Math.max(0, chapters.findIndex((c) => c.id === bookmark?.chapterId)))
  })
  const isComplete = range.from === 0 && range.to === chapters.length - 1
  const rangeRef = useRef(range)
  rangeRef.current = range
  const lastScrollAt = useRef(0)
  // 「上へ戻る」は、読み進めている間は文字に重なるので隠し、上へ動かしたときだけ出す
  const [showBackToTop, setShowBackToTop] = useState(false)
  const lastScrollY = useRef(0)
  const scrollRemainder = useRef(0)
  // しおりへ移った直後の位置。読者が動かしたかどうかを見分ける
  const restoredAt = useRef<number | null>(null)
  const chapterRefs = useRef<Record<string, HTMLElement | null>>({})
  // しおりの復元確認が済むまで自動保存を止める（保存済みしおりの上書き防止）
  const autoSaveAllowed = useRef(false)
  // まだ保存していない最新の読書位置
  const unsaved = useRef<Bookmark | null>(null)
  const mounted = useRef(true)
  // 開いた時点ですでに読み終えていたか、いま読み終えたか
  const finished = useRef({ before: !!getBookmark(storyData.bookId)?.finished, now: false })
  const sidebarRef = useRef<HTMLElement>(null)
  const bookmarkModalRef = useRef<HTMLDivElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  // 設定変更の前に読んでいた段落（変更後に同じ位置へ戻すため）
  const anchor = useRef<Anchor | null>(null)
  const navigate = useNavigate()
  const { book, nextBook } = useMemo(() => {
    const readable = books.filter(b => b.hasStory)
    const index = readable.findIndex(b => b.id === storyData.bookId)
    return { book: readable[index], nextBook: readable[(index + 1) % readable.length] }
  }, [storyData.bookId])
  const hasOriginal = useMemo(() => storyData.chapters.some(c => c.original), [storyData])
  const sections = useMemo(
    () => storyData.sections ?? buildSections(storyData.chapters),
    [storyData]
  )
  const totalMinutes = useMemo(
    () => storyData.chapters.reduce((sum, c) => sum + chapterMinutes(c.content), 0),
    [storyData]
  )
  const readerTheme = READER_THEMES[settings.theme]

  // くだけた訳。選んだときに読み込み、届くまではふつうの訳を出しておく
  const casualEdition = casualEditions[storyData.bookId]
  const [casualText, setCasualText] = useState<CasualText | null>(null)
  const [casualFailed, setCasualFailed] = useState(false)
  const showCasual = settings.casual && !!casualText
  const showCasualRef = useRef(showCasual)
  showCasualRef.current = showCasual

  const updateSettings = useCallback((patch: Partial<ReaderSettings>) => {
    // 読書位置の行にある段落を覚えておく
    anchor.current = 'casual' in patch ? anchorToBlock() : anchorToParagraph()
    setSettings(prev => {
      const next = { ...prev, ...patch }
      saveReaderSettings(next)
      return next
    })
  }, [])

  useEffect(() => {
    if (!settings.casual || !casualEdition || casualText) return
    let cancelled = false
    setCasualFailed(false)
    casualEdition.load().then(
      (text) => {
        if (cancelled) return
        anchor.current = anchorToBlock()
        setCasualText(text)
      },
      () => !cancelled && setCasualFailed(true)
    )
    return () => {
      cancelled = true
    }
  }, [settings.casual, casualEdition, casualText])

  // レイアウトが変わっても、読んでいた段落を同じ高さに保つ（Safari は scroll anchoring 非対応）
  useLayoutEffect(() => {
    if (!anchor.current) return
    const distance = anchor.current
    anchor.current = null
    // スクロール位置は丸められるので、残った端数を次に持ち越す（章を足すたびにずれていくのを防ぐ）
    window.scrollBy(0, distance() + scrollRemainder.current)
    scrollRemainder.current += distance()
    if (Math.abs(scrollRemainder.current) > 1) scrollRemainder.current = 0
    if (restoredAt.current !== null) restoredAt.current = window.scrollY
  }, [settings, casualText, range])

  // 手が空いたときに、残りの章を下、上の順に足す
  useEffect(() => {
    if (isComplete) return
    const grow = () => {
      if (range.to < chapters.length - 1) {
        setRange({ from: range.from, to: extendDown(chapters, range.to) })
      } else if (Date.now() - lastScrollAt.current < 250) {
        // 上に足すと位置を直すことになるので、スクロールが止まるのを待つ
        timer = window.setTimeout(grow, 250)
      } else {
        anchor.current = anchorToParagraph()
        setRange({ from: extendUp(chapters, range.from), to: range.to })
      }
    }
    let timer = window.setTimeout(grow, 50)
    return () => window.clearTimeout(timer)
  }, [range, isComplete, chapters])

  // まだ組んでいない章へ移るときは、そのまわりを先に組む。組み直したら true
  const ensureChapter = useCallback(
    (chapterId: string) => {
      const index = chapters.findIndex((c) => c.id === chapterId)
      const { from, to } = rangeRef.current
      if (index < 0 || (index >= from && index <= to)) return false
      anchor.current = null
      flushSync(() => setRange(rangeAround(chapters, index)))
      return true
    },
    [chapters]
  )

  const scrollToBookmark = useCallback((bookmark: Bookmark) => {
    ensureChapter(bookmark.chapterId)
    const locate = () => {
      const chapter = chapterRefs.current[bookmark.chapterId]
      const block =
        chapter && typeof bookmark.block === 'number' && !!bookmark.casual !== showCasualRef.current
          ? measureBlock(chapter, bookmark.block)
          : null
      if (block) return window.scrollY + block.top + (bookmark.blockRatio ?? 0) * block.height - READING_LINE
      const paragraph =
        typeof bookmark.paragraph === 'number' ? chapter?.querySelectorAll('[data-p]')[bookmark.paragraph] : undefined
      if (paragraph) {
        const { top, height } = paragraph.getBoundingClientRect()
        return window.scrollY + top + (bookmark.paragraphRatio ?? 0) * height - READING_LINE
      }
      if (chapter && typeof bookmark.ratio === 'number') {
        // 段落の記録がないしおり
        return chapter.offsetTop + bookmark.ratio * chapter.offsetHeight - READING_LINE
      }
      // 旧形式のしおり
      return bookmark.scrollY ?? 0
    }
    window.scrollTo(0, Math.max(0, locate()))

    // あとからフォントが届くと行送りが変わる。まだ動かしていなければ合わせ直す
    restoredAt.current = window.scrollY
    document.fonts?.ready.then(() => {
      const expected = restoredAt.current
      restoredAt.current = null
      if (!mounted.current || expected === null || Math.abs(window.scrollY - expected) > 1) return
      window.scrollTo(0, Math.max(0, locate()))
    })
  }, [ensureChapter])

  // 開いたときの位置を決める
  useEffect(() => {
    const bookmark = getBookmark(storyData.bookId)
    if (startMode) {
      // 再読み込みで同じ指定が繰り返されないよう、履歴から消しておく
      window.history.replaceState({ ...window.history.state, usr: null }, '')
    }
    if (isInProgress(bookmark) && startMode !== 'beginning') {
      if (startMode !== 'resume') {
        setShowBookmarkModal(true)
        return
      }
      scrollToBookmark(bookmark)
    }
    autoSaveAllowed.current = true
  }, [storyData.bookId, startMode, scrollToBookmark])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useFocusTrap(sidebarRef, isSidebarOpen)
  useFocusTrap(bookmarkModalRef, showBookmarkModal)

  // Disable scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = showBookmarkModal ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [showBookmarkModal])

  const closeBookmarkModal = useCallback(() => {
    setShowBookmarkModal(false)
    autoSaveAllowed.current = true
  }, [])

  const restoreBookmark = useCallback(() => {
    const bookmark = getBookmark(storyData.bookId)
    if (bookmark) scrollToBookmark(bookmark)
    closeBookmarkModal()
  }, [storyData.bookId, scrollToBookmark, closeBookmarkModal])

  // Escape で開いているものを閉じる
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setIsSidebarOpen(false)
      setShowSettings(false)
      setShowBookmarkInfo(false)
      if (showBookmarkModal) closeBookmarkModal()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [showBookmarkModal, closeBookmarkModal])

  // 章検出＋自動しおり（スクロール停止後と、ページを離れるときに保存）
  useEffect(() => {
    let saveTimer: number | undefined

    // 章間の余白では直前の章の末尾とみなす
    const findChapterAt = (position: number) => {
      let found: { chapter: StoryData['chapters'][number]; element: HTMLElement } | null = null
      for (const chapter of storyData.chapters) {
        const element = chapterRefs.current[chapter.id]
        if (!element) continue
        if (found && element.offsetTop > position) break
        found = { chapter, element }
      }
      return found
    }

    const flush = () => {
      window.clearTimeout(saveTimer)
      if (!unsaved.current) return
      saveBookmark(storyData.bookId, unsaved.current)
      setHasSaved(isInProgress(unsaved.current))
      unsaved.current = null
    }

    const handleScroll = () => {
      lastScrollAt.current = Date.now()
      const moved = window.scrollY - lastScrollY.current
      if (Math.abs(moved) > 8) {
        lastScrollY.current = window.scrollY
        setShowBackToTop(moved < 0 && window.scrollY > window.innerHeight)
      }
      const position = window.scrollY + READING_LINE
      const found = findChapterAt(position)
      if (!found) return
      const { chapter, element } = found
      setActiveChapter(chapter.id)

      window.clearTimeout(saveTimer)
      if (!autoSaveAllowed.current) return
      // ページ冒頭では保存しない（未読と区別がつかなくなるため）
      if (window.scrollY < 200 && rangeRef.current.from === 0) {
        unsaved.current = null
        return
      }
      const end = endRef.current
      if (end && window.scrollY + window.innerHeight >= end.offsetTop + 80) finished.current.now = true
      const paragraph = findReadingParagraph(element)
      const block = paragraph && findReadingBlock(paragraph.element)
      unsaved.current = {
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        ratio: Math.min(1, Math.max(0, (position - element.offsetTop) / element.offsetHeight)),
        paragraph: paragraph?.index,
        paragraphRatio: paragraph?.ratio,
        casual: showCasualRef.current,
        block: block?.block,
        blockRatio: block?.ratio,
        // 一度読み終えたら、上へ戻っても読了のままにする
        finished: finished.current.before || finished.current.now,
        rereading: finished.current.before && !finished.current.now
      }
      saveTimer = window.setTimeout(flush, 800)
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flush()
    }

    window.addEventListener('scroll', handleScroll)
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      flush()
    }
  }, [storyData])

  const scrollToChapter = (chapterId: string) => {
    const rebuilt = ensureChapter(chapterId)
    const element = chapterRefs.current[chapterId]
    if (element) {
      const offset = 100
      const elementPosition = element.offsetTop - offset
      window.scrollTo({ top: elementPosition, behavior: rebuilt ? 'auto' : 'smooth' })
    }
    setIsSidebarOpen(false)
  }

  return (
    <div className={`min-h-screen font-serif-jp transition-colors ${readerTheme.root}`}>
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 backdrop-blur border-b z-40 transition-colors ${readerTheme.header}`}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              to="/"
              className="p-2 -ml-2 shrink-0 hover:bg-ink/5 rounded-lg transition-colors"
              aria-label="Libraryに戻る"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="font-mincho text-lg truncate">{storyData.bookTitle}</h1>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => { setShowBookmarkInfo(!showBookmarkInfo); setShowSettings(false) }}
              className="p-2 hover:bg-ink/5 rounded-lg transition-colors"
              aria-label="しおりについて"
              aria-expanded={showBookmarkInfo}
            >
              <BookmarkIcon className="w-6 h-6" filled={hasSaved} />
            </button>
            <button
              onClick={() => { setShowSettings(!showSettings); setShowBookmarkInfo(false) }}
              className="p-2 hover:bg-ink/5 rounded-lg transition-colors"
              aria-label="読書設定"
              aria-expanded={showSettings}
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
              <BookmarkIcon className="w-5 h-5 text-gold" filled />
              <h3 className="font-mincho text-sm text-ink/70">しおりについて</h3>
            </div>
            <p className="text-sm text-ink/70 leading-relaxed mb-3">
              最後に読んだページは<span className="text-gold font-medium">自動で保存</span>されます。
              Libraryの「続きを読む」から、すぐに続きを開けます。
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
              {casualEdition && (
                <div>
                  <p className="text-xs text-ink/50 mb-2">訳</p>
                  <div className="flex gap-2">
                    {[false, true].map((casual) => (
                      <button
                        key={String(casual)}
                        onClick={() => updateSettings({ casual })}
                        aria-pressed={settings.casual === casual}
                        className={`flex-1 py-2 rounded-lg text-sm transition-colors ${
                          settings.casual === casual
                            ? 'bg-gold text-white font-medium'
                            : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
                        }`}
                      >
                        {casual ? 'くだけた' : 'ふつう'}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <p className="text-xs text-ink/50 mb-2">文字サイズ</p>
                <div className="flex gap-2">
                  {FONT_SIZE_LABELS.map(({ value, label }) => (
                    <button
                      key={value}
                      onClick={() => updateSettings({ fontSize: value })}
                      aria-pressed={settings.fontSize === value}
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
                      aria-pressed={settings.lineHeight === value}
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
                      aria-pressed={settings.theme === value}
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
              {hasOriginal && (
                <label className="flex items-center justify-between text-sm text-ink/70 pt-1 cursor-pointer">
                  原文をすべて表示
                  <input
                    type="checkbox"
                    checked={settings.showOriginal}
                    onChange={(e) => updateSettings({ showOriginal: e.target.checked })}
                    className="w-5 h-5 accent-gold"
                  />
                </label>
              )}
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
        ref={sidebarRef}
        role="dialog"
        aria-modal="true"
        aria-label="目次"
        tabIndex={-1}
        className={`fixed top-0 right-0 h-full w-80 max-w-[85vw] bg-paper text-ink shadow-2xl z-50 focus:outline-none transform duration-300 ${
          // 開くときは即座に visible にする（フォーカスを移すため）。閉じるときだけ visibility も遅らせる
          isSidebarOpen ? 'transition-transform translate-x-0 visible' : 'transition-[transform,visibility] translate-x-full invisible'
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

          <nav className="flex-1 overflow-y-auto overscroll-contain p-4">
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

      {/* Main Content */}
      <main className="pt-20 pb-24">
        <div
          className="max-w-3xl mx-auto px-6"
          style={{ fontSize: FONT_SIZE_VALUES[settings.fontSize], lineHeight: LINE_HEIGHT_VALUES[settings.lineHeight] }}
        >
          {casualEdition && (
            <div className="mt-4 mb-12 text-sm leading-relaxed">
              <div className="flex gap-6" role="group" aria-label="訳の文体">
                {[false, true].map((casual) => (
                  <button
                    key={String(casual)}
                    type="button"
                    onClick={() => updateSettings({ casual })}
                    aria-pressed={settings.casual === casual}
                    className={`py-2 border-b-2 transition-colors ${
                      settings.casual === casual ? 'border-gold' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    {casual ? 'くだけた訳' : 'ふつうの訳'}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs opacity-60" role="status">
                {settings.casual && casualFailed
                  ? 'くだけた訳を読み込めませんでした。電波のよい所で開き直してください。'
                  : settings.casual
                    ? casualEdition.note
                    : 'むずかしく感じたら「くだけた訳」へ。いつでも切り替えられます。'}
              </p>
            </div>
          )}
          {chapters.slice(range.from, range.to + 1).map((chapter) => (
            <section
              key={chapter.id}
              id={chapter.id}
              ref={(el) => { chapterRefs.current[chapter.id] = el }}
              className="mb-16"
            >
              <h2 className={`font-mincho text-2xl md:text-3xl mb-8 pb-4 border-b ${readerTheme.divider}`}>
                {chapter.title}
              </h2>
              <ChapterBody
                content={(showCasual && casualText[chapter.id]) || chapter.content}
                original={chapter.original}
                originalLang={storyData.originalLang}
                isDialogue={storyData.isDialogue}
                isVerse={storyData.isVerse}
                showOriginal={settings.showOriginal}
                dividerClass={readerTheme.divider}
              />
            </section>
          ))}

          {/* 読了 */}
          {range.to === chapters.length - 1 && <div ref={endRef} className={`pt-12 border-t text-center text-base leading-relaxed ${readerTheme.divider}`}>
            <p className="font-mincho text-xl mb-2">おわり</p>
            <p className="text-sm opacity-60 mb-8">最後までお読みいただき、ありがとうございました。</p>
            <div className="flex flex-col items-center gap-3 max-w-xs mx-auto text-sm">
              {book?.hasReview && (
                <Link to={book.path} className="w-full px-6 py-3 bg-gold text-white rounded-lg hover:bg-amber-600 transition-colors">
                  感想を読む
                </Link>
              )}
              {nextBook && nextBook.id !== storyData.bookId && (
                <Link
                  to={`${nextBook.path}/story`}
                  className="w-full px-6 py-3 border border-gold/60 text-gold rounded-lg hover:bg-gold/10 transition-colors"
                >
                  次の一冊：{nextBook.title}
                </Link>
              )}
              <Link to="/" className="px-6 py-2 opacity-60 hover:opacity-100 transition-opacity">
                Libraryに戻る
              </Link>
            </div>
            {storyData.source && (
              <p className="mt-12 text-xs leading-relaxed text-left opacity-60">
                {storyData.source.text}
                {storyData.source.url && (
                  <>
                    {' '}
                    <a href={storyData.source.url} target="_blank" rel="noopener noreferrer" className="underline">
                      {storyData.source.urlLabel ?? storyData.source.url}
                    </a>
                  </>
                )}
              </p>
            )}
          </div>}
        </div>
      </main>

      {/* Back to Top Button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: ensureChapter(chapters[0].id) ? 'auto' : 'smooth' })}
        className={`fixed bottom-6 right-4 w-11 h-11 bg-gold text-white rounded-full shadow-lg hover:bg-amber-600 transition-[opacity,visibility,background-color] flex items-center justify-center z-30 ${
          showBackToTop ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        aria-label="ページトップへ"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>

      {/* Bookmark Restoration Modal */}
      {showBookmarkModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
          onClick={closeBookmarkModal}
        >
          <div
            ref={bookmarkModalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="続きから読みますか？"
            className="bg-white text-ink rounded-2xl p-8 max-w-md w-11/12 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookmarkIcon className="w-8 h-8 text-gold" filled />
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
                  autoFocus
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
