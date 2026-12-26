import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react'
import { flushSync } from 'react-dom'
import { useLocation } from 'react-router-dom'
import type { CasualText, StoryData } from '../../data/storyTypes'
import { books } from '../../data/books'
import { casualEditions } from '../../data/casual'
import { getBookmark, saveBookmark, isInProgress, type Bookmark } from '../../utils/bookmark'
import { loadReaderSettings, saveReaderSettings, type ReaderSettings } from '../../utils/readerSettings'
import { isRecord } from '../../utils/storage'
import { FONT_SIZE_VALUES, LINE_HEIGHT_VALUES, READER_THEMES } from './appearance'
import { BookmarkInfo } from './BookmarkInfo'
import { BookmarkModal } from './BookmarkModal'
import { ChapterBody } from './ChapterBody'
import { extendDown, extendUp, rangeAround, type Range } from './chapterRange'
import { EditionSwitch } from './EditionSwitch'
import {
  READING_LINE,
  anchorToBlock,
  anchorToParagraph,
  findReadingBlock,
  findReadingParagraph,
  measureBlock,
  type Anchor
} from './position'
import { ReaderHeader } from './ReaderHeader'
import { ReaderSettingsPanel } from './ReaderSettingsPanel'
import { ReaderSidebar } from './ReaderSidebar'
import { StoryEnd } from './StoryEnd'

interface StoryReaderProps {
  storyData: StoryData
}

// ロビーから渡される開き方。指定がなければ、しおりがあるときに確認する
type StartMode = 'resume' | 'beginning'

function getStartMode(state: unknown): StartMode | null {
  const start = isRecord(state) ? state.start : null
  return start === 'resume' || start === 'beginning' ? start : null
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
  const location: { state: unknown } = useLocation()
  const startMode = getStartMode(location.state)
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
  const endRef = useRef<HTMLDivElement>(null)
  // 設定変更の前に読んでいた段落（変更後に同じ位置へ戻すため）
  const anchor = useRef<Anchor | null>(null)
  const { book, nextBook } = useMemo(() => {
    const readable = books.filter(b => b.hasStory)
    const index = readable.findIndex(b => b.id === storyData.bookId)
    return { book: readable[index], nextBook: readable[(index + 1) % readable.length] }
  }, [storyData.bookId])
  const hasOriginal = useMemo(() => storyData.chapters.some(c => c.original), [storyData])
  const readerTheme = READER_THEMES[settings.theme]

  // やさしい訳。選んだときに読み込み、届くまではふつうの訳を出しておく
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
    casualEdition().then(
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
    // 位置の直しは、読者が動かしたことに数えない（ブラウザが先に直していることもある）
    lastScrollY.current = window.scrollY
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
      const current: { state: unknown } = window.history
      window.history.replaceState({ ...(isRecord(current.state) ? current.state : {}), usr: null }, '')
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
      <ReaderHeader
        title={storyData.bookTitle}
        className={readerTheme.header}
        hasSaved={hasSaved}
        isBookmarkInfoOpen={showBookmarkInfo}
        isSettingsOpen={showSettings}
        onToggleBookmarkInfo={() => { setShowBookmarkInfo(!showBookmarkInfo); setShowSettings(false) }}
        onToggleSettings={() => { setShowSettings(!showSettings); setShowBookmarkInfo(false) }}
        onOpenSidebar={() => setIsSidebarOpen(true)}
      />
      {showBookmarkInfo && <BookmarkInfo onClose={() => setShowBookmarkInfo(false)} />}
      {showSettings && (
        <ReaderSettingsPanel
          settings={settings}
          hasCasual={!!casualEdition}
          hasOriginal={hasOriginal}
          onChange={updateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
      <ReaderSidebar
        storyData={storyData}
        book={book}
        activeChapter={activeChapter}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onChapterClick={scrollToChapter}
      />

      {/* Main Content */}
      <main className="pt-20 pb-24">
        <div
          className="max-w-3xl mx-auto px-6"
          style={{ fontSize: FONT_SIZE_VALUES[settings.fontSize], lineHeight: LINE_HEIGHT_VALUES[settings.lineHeight] }}
        >
          {casualEdition && (
            <EditionSwitch casual={settings.casual} hasFailed={casualFailed} onSelect={(casual) => updateSettings({ casual })} />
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

          {range.to === chapters.length - 1 && (
            <StoryEnd storyData={storyData} book={book} nextBook={nextBook} endRef={endRef} dividerClass={readerTheme.divider} />
          )}
        </div>
      </main>

      {/* Back to Top Button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: ensureChapter(chapters[0]?.id ?? '') ? 'auto' : 'smooth' })}
        className={`fixed bottom-6 right-4 w-11 h-11 bg-gold text-white rounded-full shadow-lg hover:bg-amber-600 transition-[opacity,visibility,background-color] flex items-center justify-center z-30 ${
          showBackToTop ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        aria-label="ページトップへ"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>

      {showBookmarkModal && <BookmarkModal onRestore={restoreBookmark} onClose={closeBookmarkModal} />}
    </div>
  )
}
