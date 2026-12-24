import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { BookItem, BookmarkIcon, Modal } from '../components'
import { books, storyLabel, GENRE_LABELS, type Book, type Genre } from '../data/books'
import { getBookmarks, isInProgress } from '../utils/bookmark'

type SortType = 'number' | 'title' | 'year'
type SortOrder = 'asc' | 'desc'

// 検索用に表記をそろえる（全角半角・大文字小文字・カタカナひらがな・空白や中黒）
function normalize(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s・.=＝-]/g, '')
}

// 本から戻ってきたときに絞り込みが消えないよう、タブを閉じるまで覚えておく
function useSessionState<T extends string>(key: string, initial: T, isValid: (value: string) => boolean) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = sessionStorage.getItem(key)
      return saved !== null && isValid(saved) ? (saved as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      sessionStorage.setItem(key, value)
    } catch {
      // 保存できなくても絞り込みは使える
    }
  }, [key, value])
  return [value, setValue] as const
}

export function Library() {
  const [selectedBook, setSelectedBook] = useState<Book | null>(null)
  const [searchQuery, setSearchQuery] = useSessionState<string>('library.query', '', () => true)
  const [sortType, setSortType] = useSessionState<SortType>('library.sort', 'number', (v) => ['number', 'title', 'year'].includes(v))
  const [sortOrder, setSortOrder] = useSessionState<SortOrder>('library.order', 'asc', (v) => v === 'asc' || v === 'desc')
  const [genre, setGenre] = useSessionState<Genre | 'all'>('library.genre', 'all', (v) => v === 'all' || v in GENRE_LABELS)
  const [bookmarks, setBookmarks] = useState(getBookmarks)

  // リーダーは閉じるときにしおりを保存する。それは最初の描画より後なので読み直す
  useEffect(() => {
    setBookmarks(getBookmarks())
  }, [])

  // 最後に読んでいた読みかけの1冊
  const current = useMemo(
    () =>
      books
        .filter((book) => book.hasStory && isInProgress(bookmarks[book.id]))
        .sort((a, b) => (bookmarks[b.id].updatedAt ?? 0) - (bookmarks[a.id].updatedAt ?? 0))[0],
    [bookmarks]
  )
  const selectedInProgress = !!selectedBook && isInProgress(bookmarks[selectedBook.id])

  const filteredAndSortedBooks = useMemo(() => {
    let result = books.filter((book) => genre === 'all' || book.genre === genre)

    const query = normalize(searchQuery)
    if (query) {
      result = result.filter((book) =>
        [
          book.title,
          book.author,
          book.subtitle ?? '',
          book.reading.title.hiragana,
          book.reading.title.romaji,
          book.reading.author.hiragana,
          book.reading.author.romaji,
          book.reading.subtitle?.hiragana ?? '',
          book.reading.subtitle?.romaji ?? '',
          ...(book.aliases ?? []),
        ].some((text) => normalize(text).includes(query))
      )
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0
      if (sortType === 'number') {
        comparison = parseInt(a.number) - parseInt(b.number)
      } else if (sortType === 'year') {
        comparison = (a.sortYear ?? parseInt(a.year)) - (b.sortYear ?? parseInt(b.year))
      } else {
        comparison = a.title.localeCompare(b.title, 'ja')
      }
      return sortOrder === 'asc' ? comparison : -comparison
    })

    return result
  }, [genre, searchQuery, sortType, sortOrder])

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
  }

  return (
    <div className="bg-stone-950 text-amber-100 min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[70vh] overflow-hidden">
        <div className="hero-image absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/60 via-transparent to-stone-950/60" />

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <p className="text-amber-200/50 text-sm tracking-[0.3em] uppercase mb-4">
            Classics in Modern Japanese
          </p>
          <h1 className="text-5xl md:text-7xl text-amber-100/90 tracking-wider mb-6 font-mincho">
            Library
          </h1>
          <p className="text-amber-200/60 text-sm max-w-md leading-relaxed">
            読みにくかったあの名作を、いまの言葉で。
            <br />
            時を越えて読み継がれる物語を、現代語訳で。
          </p>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="text-amber-200/30 text-xs tracking-widest">scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-amber-200/30 to-transparent" />
        </div>
      </section>

      {/* Book List */}
      <section className="max-w-2xl mx-auto px-6 py-20">
        {/* Continue Reading */}
        {current && (
          <Link
            to={`${current.path}/story`}
            state={{ start: 'resume' }}
            className="mb-12 flex items-center gap-4 p-5 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/40 rounded-lg transition-all duration-300"
          >
            <BookmarkIcon className="w-7 h-7 shrink-0 text-amber-400" filled />
            <span className="min-w-0">
              <span className="block text-amber-200/60 text-xs tracking-wider mb-1">続きを読む</span>
              <span className="block text-amber-100 truncate">
                {current.title}
                {bookmarks[current.id].chapterTitle && (
                  <span className="ml-3 text-sm text-amber-200/60">{bookmarks[current.id].chapterTitle}</span>
                )}
              </span>
            </span>
          </Link>
        )}

        {/* Search and Sort Controls */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-200/40"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              aria-label="タイトル・著者名で検索"
              placeholder="タイトル・著者名で検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-amber-200/5 border border-amber-200/20 rounded-lg text-amber-100 placeholder-amber-200/30 focus:outline-none focus:border-amber-200/40 transition-colors"
            />
          </div>

          {/* Genre Filter */}
          <div className="flex flex-wrap gap-2" role="group" aria-label="ジャンルで絞り込む">
            {(['all', 'classic', 'modern', 'world'] as const).map((value) => (
              <button
                key={value}
                onClick={() => setGenre(value)}
                aria-pressed={genre === value}
                className={`px-4 py-2 text-sm rounded-full border transition-all ${
                  genre === value
                    ? 'bg-amber-200/20 border-amber-200/40 text-amber-100'
                    : 'bg-transparent border-amber-200/20 text-amber-200/50 hover:border-amber-200/30'
                }`}
              >
                {value === 'all' ? 'すべて' : GENRE_LABELS[value]}
              </button>
            ))}
          </div>

          {/* Sort Controls */}
          <div className="flex items-center gap-3">
            <span className="text-amber-200/40 text-sm">並び替え:</span>

            {/* Mobile: Dropdown */}
            <select
              value={sortType}
              onChange={(e) => setSortType(e.target.value as SortType)}
              className="sm:hidden h-11 px-4 bg-amber-200/5 border border-amber-200/20 rounded-lg text-amber-100 text-sm focus:outline-none focus:border-amber-200/40 transition-colors"
            >
              <option value="number" className="bg-stone-900 text-amber-100">No順</option>
              <option value="title" className="bg-stone-900 text-amber-100">タイトル順</option>
              <option value="year" className="bg-stone-900 text-amber-100">年代順</option>
            </select>

            {/* Desktop: Buttons */}
            <div className="hidden sm:flex gap-2">
              <button
                onClick={() => setSortType('number')}
                aria-pressed={sortType === 'number'}
                className={`px-4 py-2 text-sm rounded-lg border transition-all ${
                  sortType === 'number'
                    ? 'bg-amber-200/20 border-amber-200/40 text-amber-100'
                    : 'bg-transparent border-amber-200/20 text-amber-200/50 hover:border-amber-200/30'
                }`}
              >
                No順
              </button>
              <button
                onClick={() => setSortType('title')}
                aria-pressed={sortType === 'title'}
                className={`px-4 py-2 text-sm rounded-lg border transition-all ${
                  sortType === 'title'
                    ? 'bg-amber-200/20 border-amber-200/40 text-amber-100'
                    : 'bg-transparent border-amber-200/20 text-amber-200/50 hover:border-amber-200/30'
                }`}
              >
                タイトル順
              </button>
              <button
                onClick={() => setSortType('year')}
                aria-pressed={sortType === 'year'}
                className={`px-4 py-2 text-sm rounded-lg border transition-all ${
                  sortType === 'year'
                    ? 'bg-amber-200/20 border-amber-200/40 text-amber-100'
                    : 'bg-transparent border-amber-200/20 text-amber-200/50 hover:border-amber-200/30'
                }`}
              >
                年代順
              </button>
            </div>

            <button
              onClick={toggleSortOrder}
              className="ml-auto flex items-center gap-1 px-3 py-2 text-sm text-amber-200/50 hover:text-amber-200/80 transition-colors"
              title={sortOrder === 'asc' ? '昇順' : '降順'}
            >
              <svg
                className={`w-4 h-4 transition-transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 15l7-7 7 7"
                />
              </svg>
              <span>{sortOrder === 'asc' ? '昇順' : '降順'}</span>
            </button>
          </div>
        </div>

        {/* Book List */}
        <div className="space-y-4">
          {filteredAndSortedBooks.length > 0 ? (
            filteredAndSortedBooks.map((book) => (
              <BookItem
                key={book.id}
                book={book}
                onClick={() => setSelectedBook(book)}
                inProgress={isInProgress(bookmarks[book.id])}
                finished={bookmarks[book.id]?.finished}
              />
            ))
          ) : (
            <div className="text-center py-12 text-amber-200/40">
              <p>該当する本が見つかりませんでした</p>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 text-center border-t border-amber-200/10">
        <p className="text-amber-200/20 text-xs tracking-widest">
          — and the story continues —
        </p>
      </footer>

      {/* Book Modal */}
      <Modal isOpen={!!selectedBook} onClose={() => setSelectedBook(null)} label={selectedBook?.title ?? ''}>
        {selectedBook && (
          <div className="text-center">
            <p className="text-amber-200/40 text-xs tracking-widest mb-4">
              {selectedBook.year}
            </p>
            <h2 className="text-3xl text-amber-100 mb-2 font-mincho">
              {selectedBook.title}
            </h2>
            {selectedBook.subtitle && (
              <p className="text-amber-200/40 text-sm mb-4">
                {selectedBook.subtitle}
              </p>
            )}
            <p className="text-amber-200/60 text-sm mb-2">
              {selectedBook.author}
            </p>
            <div className="w-12 h-px bg-amber-200/20 mx-auto my-6" />
            <p className="text-amber-200/70 text-sm leading-relaxed mb-8">
              {selectedBook.description}
            </p>
            {selectedBook.implemented ? (
              <div className="flex flex-col items-center gap-3 max-w-[240px] mx-auto">
                {selectedBook.hasStory && (
                  <Link
                    to={`${selectedBook.path}/story`}
                    state={selectedInProgress ? { start: 'resume' } : undefined}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 whitespace-nowrap bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/50 text-amber-100 text-sm tracking-wider rounded-lg transition-all duration-300"
                  >
                    {selectedInProgress ? '続きから読む' : `${storyLabel(selectedBook)}を読む`}
                  </Link>
                )}
                {selectedInProgress && (
                  <Link
                    to={`${selectedBook.path}/story`}
                    state={{ start: 'beginning' }}
                    className="px-4 py-2 text-amber-200/60 hover:text-amber-100 text-sm transition-colors"
                  >
                    最初から読む
                  </Link>
                )}
                {selectedBook.hasReview && (
                  <Link
                    to={selectedBook.path}
                    className="px-4 py-2 text-amber-200/60 hover:text-amber-100 text-sm transition-colors"
                  >
                    感想を読む（ネタバレあり）
                  </Link>
                )}
              </div>
            ) : (
              <div className="inline-block px-8 py-3 bg-amber-200/5 border border-amber-200/20 text-amber-200/50 text-sm tracking-wider rounded-lg">
                Coming Soon
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
