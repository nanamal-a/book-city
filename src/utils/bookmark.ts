import type { Book, BookId, Work } from '../data/books'
import { isRecord, readJson, writeJson } from './storage'

export interface Bookmark {
  chapterId: string
  // 章内の読了位置 (0〜1)。フォントサイズ等でレイアウトが変わっても位置がズレない
  ratio?: number | undefined
  // 章内の何番目の段落の、どのあたりか (0〜1)。原文の開閉で章の高さが変わってもズレない
  paragraph?: number | undefined
  paragraphRatio?: number | undefined
  // 台本形式の本文は行で数えているので、訳を切り替えると番号が変わる。
  // どちらの訳で読んだかと、両方の訳に共通する段落での位置も残す
  casual?: boolean | undefined
  block?: number | undefined
  blockRatio?: number | undefined
  // 旧形式（絶対スクロール位置）。後方互換のため残す
  scrollY?: number | undefined
  // 本文データを読み込まずにロビーで表示するための章題
  chapterTitle?: string | undefined
  // 最後まで読み終えたか
  finished?: boolean | undefined
  // 読み終えた本を読み返している途中か（読了の記録は残す）
  rereading?: boolean | undefined
  // 最後に読んだ時刻（ロビーの「続きを読む」の選定に使う）
  updatedAt?: number | undefined
}

export type Bookmarks = Partial<Record<string, Bookmark>>

const BOOKMARKS_KEY = 'bookmarks'

const optionalNumber = (value: unknown) => (typeof value === 'number' ? value : undefined)
const optionalBoolean = (value: unknown) => (typeof value === 'boolean' ? value : undefined)

// 形の合わない項目だけを捨てる（しおり全体は捨てない）
function parseBookmark(value: unknown): Bookmark | null {
  if (!isRecord(value)) return null
  return {
    chapterId: typeof value.chapterId === 'string' ? value.chapterId : '',
    ratio: optionalNumber(value.ratio),
    paragraph: optionalNumber(value.paragraph),
    paragraphRatio: optionalNumber(value.paragraphRatio),
    casual: optionalBoolean(value.casual),
    block: optionalNumber(value.block),
    blockRatio: optionalNumber(value.blockRatio),
    scrollY: optionalNumber(value.scrollY),
    chapterTitle: typeof value.chapterTitle === 'string' ? value.chapterTitle : undefined,
    finished: optionalBoolean(value.finished),
    rereading: optionalBoolean(value.rereading),
    updatedAt: optionalNumber(value.updatedAt)
  }
}

export function getBookmarks(): Bookmarks {
  const saved = readJson(BOOKMARKS_KEY)
  if (!isRecord(saved)) return {}
  const bookmarks: Bookmarks = {}
  for (const [bookId, value] of Object.entries(saved)) {
    const bookmark = parseBookmark(value)
    if (bookmark) bookmarks[bookId] = bookmark
  }
  return bookmarks
}

export function getBookmark(bookId: BookId): Bookmark | null {
  return getBookmarks()[bookId] ?? null
}

export function saveBookmark(bookId: BookId, bookmark: Bookmark): void {
  writeJson(BOOKMARKS_KEY, { ...getBookmarks(), [bookId]: { ...bookmark, updatedAt: Date.now() } })
}

// 読みかけのしおりがあるか（読み終えた本は、読み返している間だけ含める）
export function isInProgress(bookmark: Bookmark | null | undefined): bookmark is Bookmark {
  if (!bookmark || (bookmark.finished && !bookmark.rereading)) return false
  if (typeof bookmark.ratio === 'number') return true
  // 旧形式
  return typeof bookmark.scrollY === 'number' && bookmark.scrollY > 100
}

export const isWorkFinished = (work: Work, bookmarks: Bookmarks): boolean =>
  work.volumes.every((volume) => bookmarks[volume.id]?.finished)

// 巻に分けた作品は、読み終えた巻があって、まだ残りがあるときも読みかけとする
export const isWorkInProgress = (work: Work, bookmarks: Bookmarks): boolean =>
  work.volumes.some((volume) => isInProgress(bookmarks[volume.id])) ||
  (!isWorkFinished(work, bookmarks) && work.volumes.some((volume) => bookmarks[volume.id]?.finished))

// 続きを読むときに開く巻。最後に読んでいた途中の巻か、まだ読んでいない最初の巻
export function currentVolume(work: Work, bookmarks: Bookmarks): Book {
  const [latest] = work.volumes
    .filter((volume) => isInProgress(bookmarks[volume.id]))
    .sort((a, b) => (bookmarks[b.id]?.updatedAt ?? 0) - (bookmarks[a.id]?.updatedAt ?? 0))
  return latest ?? work.volumes.find((volume) => !bookmarks[volume.id]?.finished) ?? work
}
