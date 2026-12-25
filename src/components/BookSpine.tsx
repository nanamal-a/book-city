import type { Book } from '../data/books'
import { getBinding } from '../data/bindings'

interface BookSpineProps {
  book: Book
  // 棚の中の位置。高さと幅を少しずつ変えるのに使う
  index: number
  onClick: () => void
  inProgress?: boolean
  finished?: boolean
}

// 題名と著者名が必ず収まる高さにする（縦書きなので文字数で決まる）
function spineHeight(book: Book, index: number, titleSize: number): number {
  const title = book.title.length
  if (book.genre === 'classic') return Math.max(228, 128 + title * 24) + ((index * 37) % 5) * 6
  if (book.genre === 'modern') return Math.max(238, 118 + title * 21) + ((index * 37) % 5) * 6
  return Math.max(262, 132 + title * titleSize * 1.09 + book.author.length * 10.6) + ((index * 37) % 4) * 4
}

export function BookSpine({ book, index, onClick, inProgress, finished }: BookSpineProps) {
  const { title, author, year, genre } = book
  const { color, emblem } = getBinding(book.id)
  const titleSize = genre === 'modern' ? 18 : title.length > 8 ? 15 : 17
  const state = `${finished ? '、読了' : ''}${inProgress ? '、読みかけ' : ''}`

  const emblemSvg = (
    <svg className="spine-emblem" viewBox="0 0 24 24" aria-hidden="true">
      <path d={emblem} />
    </svg>
  )
  const titleText = (
    <span className="spine-title" style={{ fontSize: titleSize }}>
      {title}
    </span>
  )
  const authorText = <span className="spine-author">{author}</span>

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${title}（${author}、${year}）${state}`}
      className={`spine spine-${genre} font-mincho`}
      style={{
        backgroundColor: color,
        width: 44 + ((index * 29) % 4) * 3,
        height: Math.round(spineHeight(book, index, titleSize)),
      }}
    >
      {genre === 'classic' && (
        <>
          {titleText}
          {emblemSvg}
          {authorText}
        </>
      )}
      {genre === 'modern' && (
        <>
          {emblemSvg}
          {titleText}
          {authorText}
        </>
      )}
      {genre === 'world' && (
        <>
          <span className="spine-band mt-[7px]" />
          {emblemSvg}
          <span className="spine-band" />
          <span className="spine-label">{titleText}</span>
          <span className="spine-band" />
          {authorText}
          <span className="spine-band mb-[9px]" />
        </>
      )}
      {inProgress && <span className="spine-ribbon" />}
      {finished && <span className="spine-seal">了</span>}
    </button>
  )
}
