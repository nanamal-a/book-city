import type { Book } from '../data/books'
import { casualEditions } from '../data/casual'
import { bookMinutes } from '../data/minutes'
import { formatMinutes } from '../utils/minutes'

// 開く前にわかる手がかり（読了時間の目安と、くだけた訳の有無）
export function BookFacts({ book, className = '' }: { book: Book; className?: string }) {
  const minutes = bookMinutes[book.id]
  if (!minutes) return null
  return (
    <span className={`flex flex-wrap gap-x-3 text-xs leading-relaxed ${className}`}>
      <span>{formatMinutes(minutes)}</span>
      {casualEditions[book.id] && <span>くだけた訳あり</span>}
    </span>
  )
}
