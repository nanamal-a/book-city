import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    // ロビーに帰ったときの位置は、ブラウザか Library が元に戻す
    if (pathname === '/') return
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}
