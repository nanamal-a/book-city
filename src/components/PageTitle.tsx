import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { books } from '../data/books'
import { SITE_TITLE, pageTitle } from '../utils/pageTitle'

// タブ・履歴・ホーム画面で作品を見分けられるようにする
export function PageTitle() {
  const { pathname } = useLocation()

  useEffect(() => {
    const path = pathname.replace(/\/$/, '')
    const isStory = path.endsWith('/story')
    const book = books.find(b => b.path === (isStory ? path.slice(0, -'/story'.length) : path))
    document.title = book ? pageTitle(book, isStory) : SITE_TITLE
  }, [pathname])

  return null
}
