import { useEffect, type RefObject } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, [tabindex]:not([tabindex="-1"])'

// 開いている間はフォーカスを中に留め、閉じたら元の要素へ戻す
export function useFocusTrap(ref: RefObject<HTMLElement>, active: boolean) {
  useEffect(() => {
    const container = ref.current
    if (!active || !container) return
    const previous = document.activeElement
    if (!container.contains(previous)) container.focus({ preventScroll: true })

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const items = container.querySelectorAll<HTMLElement>(FOCUSABLE)
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      const current = document.activeElement
      const isOutside = !container.contains(current) || current === container
      if (e.shiftKey && (isOutside || current === first)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (isOutside || current === last)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
    }
  }, [ref, active])
}
