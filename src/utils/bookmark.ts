export interface Bookmark {
  chapterId: string
  // 章内の読了位置 (0〜1)。フォントサイズ等でレイアウトが変わっても位置がズレない
  ratio?: number
  // 旧形式（絶対スクロール位置）。後方互換のため残す
  scrollY?: number
  // 本文データを読み込まずにロビーで表示するための章題
  chapterTitle?: string
  // 最後まで読み終えたか
  finished?: boolean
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

// 読みかけのしおりがあるか（読み終えた本は含めない）
export function isInProgress(bookmark: Bookmark | null | undefined): bookmark is Bookmark {
  if (!bookmark || bookmark.finished) return false
  if (typeof bookmark.ratio === 'number') return true
  // 旧形式
  return typeof bookmark.scrollY === 'number' && bookmark.scrollY > 100
}
