import { Link } from 'react-router-dom'
import type { Book } from '../data/books'
import { BookmarkIcon } from './BookmarkIcon'

interface BookItemProps {
  book: Book
  onClick: () => void
  inProgress?: boolean
  finished?: boolean
}

export function BookItem({ book, onClick, inProgress, finished }: BookItemProps) {
  const { number, title, subtitle, author, year } = book

  return (
    <div className="group relative flex items-center border border-amber-200/10 rounded-lg hover:border-amber-200/30 hover:bg-amber-200/5 transition-all duration-300">
      <button onClick={onClick} className="flex-1 min-w-0 text-left p-6 rounded-lg">
        <div className="flex items-baseline gap-3 mb-2">
          <span className="text-amber-200/30 text-sm">{number}</span>
          <h2 className="text-xl text-amber-100/90 group-hover:text-amber-100 transition-colors">
            {title}
          </h2>
          {subtitle && (
            <span className="text-amber-200/30 text-xs hidden sm:inline">
              {subtitle}
            </span>
          )}
        </div>
        <p className="text-amber-200/50 text-sm pl-8">
          {author} · {year}
          {finished && <span className="ml-3 text-amber-400/70">読了</span>}
        </p>
      </button>
      {inProgress && (
        <Link
          to={`${book.path}/story`}
          state={{ start: 'resume' }}
          className="p-2 rounded-lg text-amber-400 hover:bg-amber-200/10 transition-colors"
          aria-label={`${title}の続きを読む`}
          title="続きを読む"
        >
          <BookmarkIcon className="w-6 h-6" filled />
        </Link>
      )}
      <svg
        className="w-5 h-5 ml-2 mr-6 shrink-0 text-amber-200/20 group-hover:text-amber-200/50 group-hover:translate-x-1 transition-all pointer-events-none"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
      </svg>
    </div>
  )
}
