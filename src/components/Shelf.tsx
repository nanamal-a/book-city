import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Work } from '../data/books'
import { isWorkFinished, isWorkInProgress, type Bookmarks } from '../utils/bookmark'
import { BookSpine } from './BookSpine'

interface ShelfProps {
  title: string
  books: readonly Work[]
  bookmarks: Bookmarks
  // 画面の最初に見えている棚か（画像を先に読む）
  first: boolean
  scrollLeft: number
  onScroll: (scrollLeft: number) => void
  onSelect: (book: Work) => void
  // 棚の本を一覧で見る
  onShowList: (() => void) | undefined
}

// 見えている所から、この幅だけ先の本まで画像を読んでおく（px）
const AHEAD = 300

export function Shelf({ title, books, bookmarks, first, scrollLeft, onScroll, onSelect, onShowList }: ShelfProps) {
  // 横に長い棚の奥の画像は、近くへ来るまで読まない
  const [loaded, setLoaded] = useState(0)
  const shelf = useRef<HTMLDivElement>(null)
  const load = useCallback(() => {
    const el = shelf.current
    if (!el) return
    const edge = el.getBoundingClientRect().right + AHEAD
    const next = [...el.children].findIndex((spine) => spine.getBoundingClientRect().left > edge)
    setLoaded((now) => Math.max(now, next === -1 ? el.children.length : next))
  }, [])
  // 開いたときだけ、前に見ていた所へ戻す
  useLayoutEffect(() => {
    if (shelf.current) shelf.current.scrollLeft = scrollLeft
  }, [])
  useEffect(() => {
    load()
    window.addEventListener('resize', load)
    return () => window.removeEventListener('resize', load)
  }, [load, books])

  return (
    <section aria-label={`${title}の棚`} className="mt-8">
      <div className="flex items-baseline gap-3">
        <h2 className="text-lg tracking-widest">{title}</h2>
        <span className="text-xs text-amber-200/60">{books.length}冊</span>
        {onShowList && (
          <button
            type="button"
            onClick={onShowList}
            aria-label={`${title}の本を一覧で見る`}
            className="ml-auto -my-3 py-3 text-sm text-amber-400/90 hover:text-amber-300 transition-colors"
          >
            一覧で見る
          </button>
        )}
      </div>
      <div className="bookcase mt-3 -mx-6">
        <div
          ref={shelf}
          onScroll={(e) => {
            onScroll(e.currentTarget.scrollLeft)
            load()
          }}
          className="shelf px-6"
        >
          {books.map((book, index) => (
            <BookSpine
              key={book.id}
              book={book}
              onClick={() => onSelect(book)}
              inProgress={isWorkInProgress(book, bookmarks)}
              finished={isWorkFinished(book, bookmarks)}
              first={first && index < 8}
              load={index < loaded}
            />
          ))}
        </div>
        <div className="shelf-board" />
      </div>
    </section>
  )
}
