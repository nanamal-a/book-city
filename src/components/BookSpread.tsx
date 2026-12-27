import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { storyLabel, volumeTitle, type Work } from '../data/books'
import { BookFacts } from './BookFacts'
import { currentVolume, isInProgress, isWorkInProgress, type Bookmarks } from '../utils/bookmark'
import { useFocusTrap } from '../utils/useFocusTrap'

interface BookSpreadProps {
  book: Work
  bookmarks: Bookmarks
  onClose: () => void
}

// 題名は切れのよい所（中黒や「の」「と」のあと、かっこの前）で折り返す
function splitTitle(title: string): string[] {
  return title.match(/（[^）]*）|[^（]+?(?:[・のと](?=.{2})|(?=（)|$)/g) ?? [title]
}

// 選んだ本のポップアップ。開いた本の形で、左に題名、右に紹介と入口
export function BookSpread({ book, bookmarks, onClose }: BookSpreadProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inProgress = isWorkInProgress(book, bookmarks)
  const current = currentVolume(book, bookmarks)
  const isSet = book.volumes.length > 1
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
      <div className="absolute inset-0 bg-black/75" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={book.title}
        tabIndex={-1}
        className="book-spread focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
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
          <p className="text-[#553a1c] text-xs tracking-widest mb-4">{book.year}</p>
          <h2
            className="book-page-title text-[#24170b] font-mincho"
            style={{ '--longest': longest }}
          >
            {titleParts.map((part, index) => (
              <span key={index} className="inline-block">{part}</span>
            ))}
          </h2>
          <span className="book-page-ornament" aria-hidden="true" />
          {book.subtitle && <p className="text-[#553a1c] text-sm mb-1.5">{book.subtitle}</p>}
          <p className="text-[#452e17] text-sm">{book.author}</p>
        </div>

        <div className="book-page">
          <p className="text-[#3a2612] text-sm leading-relaxed text-balance [word-break:auto-phrase]">{book.description}</p>
          <BookFacts book={book} className="mt-3 justify-center text-[#553a1c]" />
          <div className="w-12 h-px bg-[#5b3a1a]/50 my-4" />
          {book.implemented ? (
            <div className="flex flex-col items-center gap-2 w-full max-w-[200px]">
              {book.hasStory && (
                <Link
                  to={`${current.path}/story`}
                  state={isInProgress(bookmarks[current.id]) ? { start: 'resume' } : undefined}
                  className="w-full px-1 py-3 whitespace-nowrap text-sm tracking-wider book-page-cta transition-all duration-300"
                >
                  {inProgress ? '続きから読む' : `${storyLabel(book)}を読む`}
                </Link>
              )}
              {isSet && (
                <ul aria-label="巻をえらぶ" className="book-page-volumes">
                  {book.volumes.map((volume) => (
                    <li key={volume.id}>
                      <Link
                        to={`${volume.path}/story`}
                        state={isInProgress(bookmarks[volume.id]) ? { start: 'resume' } : undefined}
                        className="flex items-baseline justify-between gap-2 py-2.5 text-[#452e17] hover:text-[#24170b] text-sm transition-colors"
                      >
                        <span>{volumeTitle(volume)}</span>
                        <span className="shrink-0 text-xs">
                          {isInProgress(bookmarks[volume.id]) ? '読みかけ' : bookmarks[volume.id]?.finished ? '読了' : ''}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {inProgress && !isSet && (
                <Link
                  to={`${book.path}/story`}
                  state={{ start: 'beginning' }}
                  className="px-2 py-2 text-[#553a1c] hover:text-[#24170b] text-sm transition-colors"
                >
                  最初から読む
                </Link>
              )}
              {book.hasReview && (
                <Link to={book.path} className="px-2 py-2 text-[#553a1c] hover:text-[#24170b] text-sm transition-colors">
                  <span className="inline-block">感想を読む</span>
                  <span className="inline-block">（ネタバレあり）</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="px-4 py-3 border border-[#8a6a3c]/50 text-[#553a1c] text-sm tracking-wider rounded-sm">
              Coming Soon
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
