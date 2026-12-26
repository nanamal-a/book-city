import type { RefObject } from 'react'
import { Link } from 'react-router-dom'
import type { Book } from '../../data/books'
import type { StoryData } from '../../data/storyTypes'

interface StoryEndProps {
  storyData: StoryData
  book: Book | undefined
  nextBook: Book | undefined
  // 読み終えたかを見る目印
  endRef: RefObject<HTMLDivElement>
  dividerClass: string
}

export function StoryEnd({ storyData, book, nextBook, endRef, dividerClass }: StoryEndProps) {
  return (
    <div ref={endRef} className={`pt-12 border-t text-center text-base leading-relaxed ${dividerClass}`}>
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
            className="w-full px-6 py-3 border border-gold/60 text-gold-ink rounded-lg hover:bg-gold/10 transition-colors"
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
    </div>
  )
}
