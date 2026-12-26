import { useRef } from 'react'
import { BookmarkIcon } from '../../components'
import { useFocusTrap } from '../../utils/useFocusTrap'

// ヘッダーのしおりを押したときの説明
export function BookmarkInfo({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, true)

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-label="しおりについて"
        className="fixed top-16 right-4 z-50 bg-panel text-ink rounded-2xl shadow-2xl border border-ink/10 p-5 w-72 focus:outline-none"
      >
        <div className="flex items-center gap-2 mb-3">
          <BookmarkIcon className="w-5 h-5 text-gold" filled />
          <h3 className="font-mincho text-sm text-ink/70">しおりについて</h3>
        </div>
        <p className="text-sm text-ink/70 leading-relaxed mb-3">
          最後に読んだページは<span className="text-gold-ink font-medium">自動で保存</span>されます。
          Libraryの「続きを読む」から、すぐに続きを開けます。
        </p>
        <p className="text-xs text-ink/70 leading-relaxed border-t border-ink/10 pt-3">
          ※しおりはこの端末のブラウザ内に保存されます。ブラウザのキャッシュ（サイトデータ）を削除すると消えてしまうためご注意ください。
        </p>
      </div>
    </>
  )
}
