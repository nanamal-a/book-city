import { useState, useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Link, useNavigationType } from 'react-router-dom'
import { BookItem, BookmarkIcon, BookSpread, Shelf } from '../components'
import { bookYear, books, GENRE_LABELS, REGIONS, works, type Genre, type Region, type Work } from '../data/books'
import { picks } from '../data/picks'
import { getBookmarks, isInProgress, isWorkFinished, isWorkInProgress } from '../utils/bookmark'
import { hasCasual, workMinutes } from '../utils/work'

const SORT_LABELS = { year: '年代順', length: '長さ順', title: '題名順', number: '追加順' }
type SortType = keyof typeof SORT_LABELS
type SortOrder = 'asc' | 'desc'

const GENRES: Genre[] = ['classic', 'modern', 'world']
// 「短い作品」とする読了時間の目安（分）
const SHORT_MINUTES = 10

const PICKED = picks.flatMap((id) => works.filter((book) => book.id === id))

// 作家でさがす欄に出すのは、3作以上ある作家
const AUTHORS = [...new Set(works.map((book) => book.author))]
  .filter((author) => author !== '作者不詳')
  .map((author) => ({ author, count: works.filter((book) => book.author === author).length }))
  .filter(({ count }) => count >= 3)
  .sort((a, b) => b.count - a.count)

// 作品のある土地だけを、絞り込みに出す
const FOLKLORE_REGIONS = REGIONS.filter((region) => works.some((book) => book.folklore === region))

// 検索用に表記をそろえる（全角半角・大文字小文字・カタカナひらがな・空白や中黒）
function normalize(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s・.=＝-]/g, '')
}

// 本から戻ってきたときに絞り込みが消えないよう、タブを閉じるまで覚えておく
function useSessionState<T extends string>(key: string, initial: T, isValid: (value: string) => value is T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = sessionStorage.getItem(key)
      return saved !== null && isValid(saved) ? saved : initial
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

const isSortType = (value: string): value is SortType => value in SORT_LABELS
const isSortOrder = (value: string): value is SortOrder => value === 'asc' || value === 'desc'
const isGenre = (value: string): value is Genre | 'all' => value === 'all' || value in GENRE_LABELS
const isSwitch = (value: string): value is '' | 'on' => value === '' || value === 'on'
const isFolklore = (value: string): value is '' | 'on' | Region => isSwitch(value) || REGIONS.some((region) => region === value)
const isAuthor = (value: string): value is string => value === '' || AUTHORS.some(({ author }) => author === value)
const isText = (value: string): value is string => typeof value === 'string'

// 本から戻ってきたときに、ページと各棚を元の位置に戻す（再読み込みしたら忘れる）
const lastPosition: { page: number; shelves: Partial<Record<string, number>> } = { page: 0, shelves: {} }

export function Library() {
  const [selectedBook, setSelectedBook] = useState<Work | null>(null)
  const [searchQuery, setSearchQuery] = useSessionState<string>('library.query', '', isText)
  const [sortType, setSortType] = useSessionState<SortType>('library.sort', 'year', isSortType)
  const [sortOrder, setSortOrder] = useSessionState<SortOrder>('library.order', 'asc', isSortOrder)
  const [genre, setGenre] = useSessionState<Genre | 'all'>('library.genre', 'all', isGenre)
  const [short, setShort] = useSessionState<'' | 'on'>('library.short', '', isSwitch)
  const [casual, setCasual] = useSessionState<'' | 'on'>('library.casual', '', isSwitch)
  const [folklore, setFolklore] = useSessionState<'' | 'on' | Region>('library.folklore', '', isFolklore)
  const [author, setAuthor] = useSessionState<string>('library.author', '', isAuthor)
  const [bookmarks, setBookmarks] = useState(getBookmarks)
  const [searchOpen, setSearchOpen] = useState(searchQuery !== '')
  const searchRef = useRef<HTMLInputElement>(null)
  const controlsRef = useRef<HTMLDivElement>(null)

  // 本を選んだときにすぐ開くよう、手が空いてから見開きの画像を読んでおく
  useEffect(() => {
    const timer = window.setTimeout(() => {
      new Image().src = window.matchMedia('(min-width: 700px)').matches
        ? '/images/book-open.webp'
        : '/images/book-open-tall.webp'
    }, 3000)
    return () => window.clearTimeout(timer)
  }, [])

  const navigationType = useNavigationType()
  useLayoutEffect(() => {
    // ブラウザの「戻る」では、ページの位置はブラウザが戻す
    if (navigationType !== 'POP') window.scrollTo(0, lastPosition.page)
    const remember = () => {
      lastPosition.page = window.scrollY
    }
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [])

  // リーダーは閉じるときにしおりを保存する。それは最初の描画より後なので読み直す
  useEffect(() => {
    setBookmarks(getBookmarks())
  }, [])

  // 最後に読んでいた読みかけの1冊
  const current = useMemo(
    () =>
      books
        .filter((book) => book.hasStory && isInProgress(bookmarks[book.id]))
        .sort((a, b) => (bookmarks[b.id]?.updatedAt ?? 0) - (bookmarks[a.id]?.updatedAt ?? 0))[0],
    [bookmarks]
  )
  const closeBook = useCallback(() => setSelectedBook(null), [])

  const filteredAndSortedBooks = useMemo(() => {
    let result = works.filter((book) => genre === 'all' || book.genre === genre)

    if (short) result = result.filter((book) => workMinutes(book) <= SHORT_MINUTES)
    if (casual) result = result.filter(hasCasual)
    if (folklore) result = result.filter((book) => (folklore === 'on' ? book.folklore : book.folklore === folklore))
    if (author) result = result.filter((book) => book.author === author)

    const query = normalize(searchQuery)
    if (query) {
      result = result.filter((book) =>
        [book, ...book.volumes].flatMap((volume) => [
          volume.title,
          volume.author,
          volume.subtitle ?? '',
          volume.description,
          volume.reading.title.hiragana,
          volume.reading.title.romaji,
          volume.reading.author.hiragana,
          volume.reading.author.romaji,
          volume.reading.subtitle?.hiragana ?? '',
          volume.reading.subtitle?.romaji ?? '',
          ...(volume.aliases ?? []),
        ]).some((text) => normalize(text).includes(query))
      )
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0
      if (sortType === 'number') {
        comparison = parseInt(a.number) - parseInt(b.number)
      } else if (sortType === 'year') {
        comparison = bookYear(a) - bookYear(b)
      } else if (sortType === 'length') {
        comparison = workMinutes(a) - workMinutes(b)
      } else {
        comparison = a.reading.title.hiragana.localeCompare(b.reading.title.hiragana, 'ja')
      }
      return sortOrder === 'asc' ? comparison : -comparison
    })

    return result
  }, [genre, short, casual, folklore, author, searchQuery, sortType, sortOrder])

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
  }

  // 眺めるときは本棚、探すとき（絞り込み・検索）は目次
  const showShelves = genre === 'all' && !short && !casual && !folklore && !author && normalize(searchQuery) === ''
  const shelves = [
    { title: 'まずはこの10冊', items: PICKED, showList: undefined },
    { title: `${SHORT_MINUTES}分で読める`, items: filteredAndSortedBooks.filter((book) => workMinutes(book) <= SHORT_MINUTES), showList: () => setShort('on') },
    { title: '民間伝承', items: filteredAndSortedBooks.filter((book) => book.folklore), showList: () => setFolklore('on') },
    ...GENRES.map((value) => ({
      title: GENRE_LABELS[value],
      items: filteredAndSortedBooks.filter((book) => book.genre === value),
      showList: () => setGenre(value),
    })),
  ]
  const showAll = () => {
    setGenre('all')
    setShort('')
    setCasual('')
    setFolklore('')
    setAuthor('')
    setSearchQuery('')
    setSearchOpen(false)
  }

  const showAuthor = (name: string) => {
    setAuthor(name)
    controlsRef.current?.scrollIntoView()
  }

  const toggleSearch = () => {
    if (searchOpen) setSearchQuery('')
    setSearchOpen(!searchOpen)
  }
  // 開いたときだけ入力欄へ移る（検索中に本から戻ったときはキーボードを出さない）
  const wasSearchOpen = useRef(searchOpen)
  useEffect(() => {
    if (searchOpen && !wasSearchOpen.current) searchRef.current?.focus()
    wasSearchOpen.current = searchOpen
  }, [searchOpen])

  return (
    <div className="bg-stone-950 text-amber-100 min-h-screen font-mincho">
      {/* Hero Section */}
      <section className="relative h-[44vh] min-h-[320px] overflow-hidden">
        <div className="hero-image absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-stone-950/40" />

        <div className="absolute inset-x-0 bottom-8 text-center px-6">
          <p className="text-amber-200/60 text-[10px] sm:text-xs tracking-[0.3em] uppercase whitespace-nowrap">
            Classics in Modern Japanese
          </p>
          <h1 className="text-5xl md:text-6xl text-amber-100/90 tracking-wider my-3">Library</h1>
          <p className="text-amber-200/70 text-sm tracking-wider">一千年前の物語を、いまの言葉で。</p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-6 pb-20">
        {/* Continue Reading */}
        {current && (
          <Link
            to={`${current.path}/story`}
            state={{ start: 'resume' }}
            className="group mt-2 mb-6 flex items-center gap-4 py-5 border-y border-amber-400/40 hover:border-amber-400/70 transition-colors"
          >
            <BookmarkIcon className="w-7 h-7 shrink-0 text-amber-400" filled />
            <span className="min-w-0 flex-1">
              <span className="block text-amber-400/90 text-xs tracking-widest mb-1">続きを読む</span>
              <span className="block text-lg text-amber-100 truncate">
                {current.title}
                {bookmarks[current.id]?.chapterTitle && (
                  <span className="ml-3 text-sm text-amber-200/60">{bookmarks[current.id]?.chapterTitle}</span>
                )}
              </span>
            </span>
            <span aria-hidden="true" className="text-amber-400/80 group-hover:translate-x-1 transition-transform">
              →
            </span>
          </Link>
        )}

        {/* 絞り込み・並び替え・検索 */}
        <div ref={controlsRef} className="flex items-center justify-between gap-2 border-b border-amber-200/15">
          <div className="flex gap-4 sm:gap-6" role="group" aria-label="ジャンルで絞り込む">
            {(['all', ...GENRES] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setGenre(value)}
                aria-pressed={genre === value}
                className={`py-3 -mb-px border-b tracking-wider whitespace-nowrap transition-colors ${
                  genre === value
                    ? 'border-amber-400 text-amber-100'
                    : 'border-transparent text-amber-200/60 hover:text-amber-100'
                }`}
              >
                {value === 'all' ? 'すべて' : GENRE_LABELS[value]}
              </button>
            ))}
          </div>
          <div className="flex items-center text-amber-200/70">
            <select
              value={sortType}
              onChange={(e) => { if (isSortType(e.target.value)) setSortType(e.target.value) }}
              aria-label="並び替え"
              className="h-11 appearance-none bg-transparent text-sm text-right cursor-pointer hover:text-amber-100 transition-colors"
            >
              {Object.entries(SORT_LABELS).map(([value, label]) => (
                <option key={value} value={value} className="bg-stone-900 text-amber-100">{label}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={toggleSortOrder}
              aria-label={sortOrder === 'asc' ? '昇順（押すと降順）' : '降順（押すと昇順）'}
              className="h-11 px-2 hover:text-amber-100 transition-colors"
            >
              <svg
                className={`w-4 h-4 transition-transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M12 4v16M6 14l6 6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={toggleSearch}
              aria-expanded={searchOpen}
              aria-label={searchOpen ? '検索を閉じる' : '検索を開く'}
              className="h-11 pl-2 -mr-1 pr-1 hover:text-amber-100 transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d={searchOpen ? 'M6 18L18 6M6 6l12 12' : 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'} />
              </svg>
            </button>
          </div>
        </div>
        {searchOpen && (
          <input
            ref={searchRef}
            type="text"
            aria-label="題名・著者・ことばで検索"
            placeholder="題名・著者・ことばで検索"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full py-4 bg-transparent border-b border-amber-200/15 rounded-none text-amber-100 placeholder-amber-200/50 focus:outline-none focus:border-amber-400 transition-colors"
          />
        )}

        <div className="flex flex-wrap gap-2 pt-4 text-sm" role="group" aria-label="さらに絞り込む">
          {(
            [
              [`${SHORT_MINUTES}分以内`, short, setShort],
              ['やさしい訳あり', casual, setCasual],
              ['民間伝承', folklore, setFolklore],
            ] as const
          ).map(([label, value, setValue]) => (
            <button
              key={label}
              type="button"
              onClick={() => setValue(value ? '' : 'on')}
              aria-pressed={value !== ''}
              className={`px-3.5 py-2.5 border rounded-sm tracking-wider transition-colors ${
                value ? 'border-amber-400 text-amber-100' : 'border-amber-200/20 text-amber-200/60 hover:text-amber-100'
              }`}
            >
              {label}
            </button>
          ))}
          {folklore && (
            <div className="basis-full flex flex-wrap gap-x-4" role="group" aria-label="土地で絞り込む">
              {FOLKLORE_REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setFolklore(folklore === region ? 'on' : region)}
                  aria-pressed={folklore === region}
                  className={`py-2.5 border-b tracking-wider transition-colors ${
                    folklore === region ? 'border-amber-400 text-amber-100' : 'border-transparent text-amber-200/60 hover:text-amber-100'
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          )}
          {author && (
            <button
              type="button"
              onClick={() => setAuthor('')}
              aria-label={`作家「${author}」の絞り込みをやめる`}
              className="px-3.5 py-2.5 border border-amber-400 rounded-sm tracking-wider text-amber-100"
            >
              {author} ×
            </button>
          )}
        </div>

        {showShelves ? (
          <>
            {shelves.map(({ title, items, showList }, index) => (
              <Shelf
                key={title}
                title={title}
                books={items}
                bookmarks={bookmarks}
                first={index === 0}
                scrollLeft={lastPosition.shelves[title] ?? 0}
                onScroll={(scrollLeft) => { lastPosition.shelves[title] = scrollLeft }}
                onSelect={setSelectedBook}
                onShowList={showList && (() => {
                  showList()
                  controlsRef.current?.scrollIntoView()
                })}
              />
            ))}
            <section aria-label="作家でさがす" className="mt-12">
              <h2 className="text-lg tracking-widest">作家でさがす</h2>
              <div className="flex flex-wrap gap-2 mt-4 text-sm">
                {AUTHORS.map(({ author: name, count }) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => showAuthor(name)}
                    className="px-3.5 py-2.5 border border-amber-200/20 rounded-sm tracking-wider text-amber-200/70 hover:text-amber-100 transition-colors"
                  >
                    {name}
                    <span className="ml-2 text-xs text-amber-200/60">{count}</span>
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : filteredAndSortedBooks.length > 0 ? (
          <>
            <p role="status" className="pt-5 text-xs text-amber-200/60">{filteredAndSortedBooks.length}冊</p>
            {filteredAndSortedBooks.map((book) => (
            <BookItem
              key={book.id}
              book={book}
              bookmarks={bookmarks}
              onClick={() => setSelectedBook(book)}
              inProgress={isWorkInProgress(book, bookmarks)}
              finished={isWorkFinished(book, bookmarks)}
            />
            ))}
          </>
        ) : (
          <div className="text-center py-12 text-amber-200/60">
            <p>該当する本が見つかりませんでした</p>
            <p className="mt-2 text-sm">まだ棚にない作品かもしれません</p>
            <button type="button" onClick={showAll} className="mt-4 p-2 text-amber-400 hover:text-amber-300 transition-colors">
              すべての棚を見る
            </button>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="py-12 text-center border-t border-amber-200/10">
        <p className="text-amber-200/20 text-xs tracking-widest">
          — and the story continues —
        </p>
      </footer>

      {selectedBook && (
        <BookSpread book={selectedBook} bookmarks={bookmarks} onClose={closeBook} />
      )}
    </div>
  )
}
