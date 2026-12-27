import type { Work } from '../data/books'
import { formatMinutes } from '../utils/minutes'
import { hasCasual, workMinutes } from '../utils/work'

// 開く前にわかる手がかり（読了時間の目安と、やさしい訳の有無）
export function BookFacts({ book, className = '' }: { book: Work; className?: string }) {
  return (
    <span className={`flex flex-wrap gap-x-3 text-xs leading-relaxed ${className}`}>
      {book.volumes.length > 1 && <span>全{book.volumes.length}冊</span>}
      <span>{formatMinutes(workMinutes(book))}</span>
      {hasCasual(book) && <span>やさしい訳あり</span>}
    </span>
  )
}
