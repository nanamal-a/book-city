import type { Book } from '../data/books'
import { isInProgress, type Bookmarks } from '../utils/bookmark'
import { BookSpine } from './BookSpine'

interface ShelfProps {
  title: string
  books: readonly Book[]
  bookmarks: Bookmarks
  // 画面の最初に見えている棚か（画像を先に読む）
  first: boolean
  scrollLeft: number
  onScroll: (scrollLeft: number) => void
  onSelect: (book: Book) => void
}

export function Shelf({ title, books, bookmarks, first, scrollLeft, onScroll, onSelect }: ShelfProps) {
  return (
    <section aria-label={`${title}の棚`} className="mt-8">
      <div className="flex items-baseline gap-3">
        <h2 className="text-lg tracking-widest">{title}</h2>
        <span className="text-xs text-amber-200/60">{books.length}冊</span>
      </div>
      <div className="bookcase mt-3 -mx-6">
        <div
          ref={(el) => { if (el) el.scrollLeft = scrollLeft }}
          onScroll={(e) => onScroll(e.currentTarget.scrollLeft)}
          className="shelf px-6"
        >
          {books.map((book, index) => (
            <BookSpine
              key={book.id}
              book={book}
              onClick={() => onSelect(book)}
              inProgress={isInProgress(bookmarks[book.id])}
              finished={bookmarks[book.id]?.finished}
              first={first && index < 8}
            />
          ))}
        </div>
        <div className="shelf-board" />
      </div>
    </section>
  )
}
