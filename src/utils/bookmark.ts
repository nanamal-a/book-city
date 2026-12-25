export interface Bookmark {
  chapterId: string
  // 章内の読了位置 (0〜1)。フォントサイズ等でレイアウトが変わっても位置がズレない
  ratio?: number
  // 章内の何番目の段落の、どのあたりか (0〜1)。原文の開閉で章の高さが変わってもズレない
  paragraph?: number
  paragraphRatio?: number
  // 台本形式の本文は行で数えているので、訳を切り替えると番号が変わる。
  // どちらの訳で読んだかと、両方の訳に共通する段落での位置も残す
  casual?: boolean
  block?: number
  blockRatio?: number
  // 旧形式（絶対スクロール位置）。後方互換のため残す
  scrollY?: number
  // 本文データを読み込まずにロビーで表示するための章題
  chapterTitle?: string
  // 最後まで読み終えたか
  finished?: boolean
  // 読み終えた本を読み返している途中か（読了の記録は残す）
  rereading?: boolean
  // 最後に読んだ時刻（ロビーの「続きを読む」の選定に使う）
  updatedAt?: number
}

export type Bookmarks = Record<string, Bookmark>

const BOOKMARKS_KEY = 'bookmarks'

export function getBookmarks(): Bookmarks {
  try {
    const parsed = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '{}')
    // JSON.parse('null') や '"text"' は throw せずに通るため、オブジェクト以外は捨てる
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed
    }
    return {}
  } catch {
    return {}
  }
}

export function getBookmark(bookId: string): Bookmark | null {
  const bookmarks = getBookmarks()
  return bookmarks[bookId] || null
}

export function saveBookmark(bookId: string, bookmark: Bookmark): void {
  const bookmarks = getBookmarks()
  bookmarks[bookId] = { ...bookmark, updatedAt: Date.now() }
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks))
  } catch {
    // プライベートモード等で保存できなくても読書は継続できる
  }
}

// 読みかけのしおりがあるか（読み終えた本は、読み返している間だけ含める）
export function isInProgress(bookmark: Bookmark | null | undefined): bookmark is Bookmark {
  if (!bookmark || (bookmark.finished && !bookmark.rereading)) return false
  if (typeof bookmark.ratio === 'number') return true
  // 旧形式
  return typeof bookmark.scrollY === 'number' && bookmark.scrollY > 100
}
