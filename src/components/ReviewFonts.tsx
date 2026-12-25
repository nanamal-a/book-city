import { useEffect } from 'react'

const HREF =
  'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Noto+Serif+JP:wght@600;700&family=Shippori+Mincho:wght@500;600;700&family=Zen+Kaku+Gothic+New:wght@400;500&display=swap'

// 感想ページだけで使う書体。初めて開いたときに一度だけ足す
export function ReviewFonts() {
  useEffect(() => {
    if (document.querySelector(`link[href="${HREF}"]`)) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = HREF
    document.head.appendChild(link)
  }, [])
  return null
}
