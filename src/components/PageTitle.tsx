import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { books, storyLabel } from '../data/books'

const SITE_TITLE = document.title

// タブ・履歴・ホーム画面で作品を見分けられるようにする
export function PageTitle() {
  const { pathname } = useLocation()

  useEffect(() => {
    const path = pathname.replace(/\/$/, '')
    const isStory = path.endsWith('/story')
    const book = books.find(b => b.path === (isStory ? path.slice(0, -'/story'.length) : path))
    document.title = book ? `${book.title} ${isStory ? storyLabel(book) : '感想'} | Library` : SITE_TITLE
  }, [pathname])

  return null
}
