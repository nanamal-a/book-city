import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { storyLabel, type Book } from '../data/books'
import { isInProgress, type Bookmark } from '../utils/bookmark'
import { useFocusTrap } from '../utils/useFocusTrap'

interface BookSpreadProps {
  book: Book
  bookmark?: Bookmark
  onClose: () => void
}

// 左右のページ。天と地の縁は、のど（中央）へ向かって落ちる
const PAGE = 'M50 5 C43 0.5 22 0 1.5 2.5 V95 C22 92.5 43 93 50 97.5 Z'
const PAGES_BELOW = ['M1.5 95 V96.3 C22 93.8 43 94.3 50 98.8', 'M1.5 96.3 V97.6 C22 95.1 43 95.6 50 100']

// 題名は切れのよい所（中黒や「の」「と」のあと）で折り返す
function splitTitle(title: string): string[] {
  return title.match(/.+?(?:[・のと](?=.{2})|$)/g) ?? [title]
}

// 選んだ本のポップアップ。開いた本の形で、左に題名、右に紹介と入口
export function BookSpread({ book, bookmark, onClose }: BookSpreadProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inProgress = isInProgress(bookmark)
  const titleParts = splitTitle(book.title)
  const longest = Math.max(...titleParts.map((part) => part.length))

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [onClose])

  useFocusTrap(ref, true)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={book.title}
        tabIndex={-1}
        className="book-spread focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            {/* のどの陰。左右で共用し、右は裏返す */}
            <linearGradient id="book-gutter" x1="0" x2="1">
              <stop offset="0.62" stopColor="#000" stopOpacity="0" />
              <stop offset="0.9" stopColor="#000" stopOpacity="0.22" />
              <stop offset="1" stopColor="#000" stopOpacity="0.6" />
            </linearGradient>
          </defs>
          {[undefined, 'matrix(-1 0 0 1 100 0)'].map((transform) => (
            <g key={transform ?? 'left'} transform={transform} fill="none" stroke="#fde68a" strokeOpacity="0.28">
              {PAGES_BELOW.map((d) => (
                <path key={d} d={`${d} V90 H1.5 Z`} fill="#1c1917" stroke="none" />
              ))}
              {PAGES_BELOW.map((d) => (
                <path key={d} d={d} vectorEffect="non-scaling-stroke" />
              ))}
              <path d={PAGE} fill="#1c1917" vectorEffect="non-scaling-stroke" />
              <path d={PAGE} fill="url(#book-gutter)" stroke="none" />
            </g>
          ))}
        </svg>

        <button
          type="button"
          onClick={onClose}
          aria-label="閉じる"
          className="absolute -top-11 right-0 p-2.5 text-amber-200/60 hover:text-amber-200/90 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="book-page">
          <p className="text-amber-200/40 text-xs tracking-widest mb-4">{book.year}</p>
          <h2
            className="book-page-title text-amber-100 mb-2 font-mincho"
            style={{ '--longest': longest } as React.CSSProperties}
          >
            {titleParts.map((part, index) => (
              <span key={index} className="inline-block">{part}</span>
            ))}
          </h2>
          {book.subtitle && <p className="text-amber-200/40 text-sm mb-4">{book.subtitle}</p>}
          <p className="text-amber-200/60 text-sm">{book.author}</p>
        </div>

        <div className="book-page">
          <p className="text-amber-200/70 text-sm leading-relaxed">{book.description}</p>
          <div className="w-12 h-px bg-amber-200/20 my-5" />
          {book.implemented ? (
            <div className="flex flex-col items-center gap-2 w-full max-w-[200px]">
              {book.hasStory && (
                <Link
                  to={`${book.path}/story`}
                  state={inProgress ? { start: 'resume' } : undefined}
                  className="w-full px-1 py-3 whitespace-nowrap bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/50 text-amber-100 text-sm tracking-wider rounded-sm transition-all duration-300"
                >
                  {inProgress ? '続きから読む' : `${storyLabel(book)}を読む`}
                </Link>
              )}
              {inProgress && (
                <Link
                  to={`${book.path}/story`}
                  state={{ start: 'beginning' }}
                  className="px-2 py-2 text-amber-200/60 hover:text-amber-100 text-sm transition-colors"
                >
                  最初から読む
                </Link>
              )}
              {book.hasReview && (
                <Link to={book.path} className="px-2 py-2 text-amber-200/60 hover:text-amber-100 text-sm transition-colors">
                  <span className="inline-block">感想を読む</span>
                  <span className="inline-block">（ネタバレあり）</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="px-4 py-3 bg-amber-200/5 border border-amber-200/20 text-amber-200/50 text-sm tracking-wider rounded-sm">
              Coming Soon
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
