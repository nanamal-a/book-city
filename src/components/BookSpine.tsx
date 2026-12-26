import { useState } from 'react'
import type { Book } from '../data/books'
import { spineSizes } from '../data/spines'

interface BookSpineProps {
  book: Book
  onClick: () => void
  inProgress: boolean
  finished: boolean | undefined
  // 棚の最初に見えている本か（画像を先に読む）
  first?: boolean
  // 画像を読んでよいか
  load: boolean
}

// 棚に立てた本の背表紙。画像は tools/spines で作る
export function BookSpine({ book, onClick, inProgress, finished, first, load }: BookSpineProps) {
  const { id, title, author, year } = book
  const size = spineSizes[id]
  const [failed, setFailed] = useState(false)
  const state = `${finished ? '、読了' : ''}${inProgress ? '、読みかけ' : ''}`

  return (
    <button type="button" onClick={onClick} aria-label={`${title}（${author}、${year}）${state}`} className="spine">
      {!load ? (
        <span className="block" style={{ width: size[0], height: size[1] }} />
      ) : !failed ? (
        <img
          src={`/images/spines/${id}.webp`}
          width={size[0]}
          height={size[1]}
          alt=""
          loading="lazy"
          {...{ fetchpriority: first ? 'high' : 'low' }}
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
        />
      ) : (
        // 画像をまだ作っていない作品、オフラインで画像を読めなかった作品
        <span className="spine-plain">
          <span>{title}</span>
          <span className="text-[10px]">{author}</span>
        </span>
      )}
      {inProgress && <span className="spine-ribbon" />}
      {finished && <span className="spine-seal">読了</span>}
    </button>
  )
}
