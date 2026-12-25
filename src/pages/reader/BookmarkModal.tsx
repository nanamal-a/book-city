import { useRef } from 'react'
import { BookmarkIcon } from '../../components'
import { useFocusTrap } from '../../utils/useFocusTrap'

export function BookmarkModal({ onRestore, onClose }: { onRestore: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, true)

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="続きから読みますか？"
        className="bg-white text-ink rounded-2xl p-8 max-w-md w-11/12 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-gold/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookmarkIcon className="w-8 h-8 text-gold" filled />
          </div>
          <h3 className="font-mincho text-xl text-ink mb-2">
            続きから読みますか？
          </h3>
          <p className="text-ink/50 text-xs mb-6">読んだ場所は自動でしおりに保存されます</p>
          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-ink/20 text-ink rounded-full font-medium hover:bg-ink/5 transition-colors"
            >
              最初から
            </button>
            <button
              onClick={onRestore}
              autoFocus
              className="flex-1 px-6 py-3 bg-gold text-white rounded-full font-medium hover:bg-amber-600 transition-colors"
            >
              続きから
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
