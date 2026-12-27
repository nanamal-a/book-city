import { Link } from 'react-router-dom'
import type { Work } from '../data/books'
import { BookFacts } from './BookFacts'
import { BookmarkIcon } from './BookmarkIcon'
import { currentVolume, type Bookmarks } from '../utils/bookmark'

interface BookItemProps {
  book: Work
  bookmarks: Bookmarks
  onClick: () => void
  inProgress: boolean
  finished: boolean
}

// 目次の1行。箱で囲まず、細い罫線だけで区切る
export function BookItem({ book, bookmarks, onClick, inProgress, finished }: BookItemProps) {
  const { title, author, year, description } = book

  return (
    <div className="group flex items-center border-b border-amber-200/10 hover:border-amber-200/30 transition-colors">
      <button type="button" onClick={onClick} className="flex-1 min-w-0 text-left py-5">
        <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-2">
          <span className="flex items-baseline gap-3">
            <h2 className="text-xl tracking-wider text-amber-100/90 group-hover:text-amber-100 transition-colors">
              {title}
            </h2>
            {finished && <span className="text-xs tracking-widest text-amber-400">読了</span>}
          </span>
          <span className="text-sm text-amber-200/60">
            {author}
            <span className="ml-3">{year}</span>
          </span>
        </span>
        <span className="block text-sm text-amber-200/60">{description}</span>
        <BookFacts book={book} className="mt-2 text-amber-200/60" />
      </button>
      {inProgress && (
        <Link
          to={`${currentVolume(book, bookmarks).path}/story`}
          state={{ start: 'resume' }}
          className="shrink-0 p-3 -mr-3 text-amber-400 hover:text-amber-300 transition-colors"
          aria-label={`${title}の続きを読む`}
          title="続きを読む"
        >
          <BookmarkIcon className="w-6 h-6" filled />
        </Link>
      )}
    </div>
  )
}
