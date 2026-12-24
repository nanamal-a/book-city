import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

export function ScrollToTop() {
  const { pathname } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    // 「戻る」でロビーに帰ったときは、ブラウザが元の位置を復元する
    if (navigationType === 'POP' && pathname === '/') return
    window.scrollTo(0, 0)
  }, [pathname, navigationType])

  return null
}
