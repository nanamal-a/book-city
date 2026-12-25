import { Link } from 'react-router-dom'
import { BookmarkIcon } from '../../components'

interface ReaderHeaderProps {
  title: string
  className: string
  hasSaved: boolean
  isBookmarkInfoOpen: boolean
  isSettingsOpen: boolean
  onToggleBookmarkInfo: () => void
  onToggleSettings: () => void
  onOpenSidebar: () => void
}

export function ReaderHeader({
  title,
  className,
  hasSaved,
  isBookmarkInfoOpen,
  isSettingsOpen,
  onToggleBookmarkInfo,
  onToggleSettings,
  onOpenSidebar
}: ReaderHeaderProps) {
  return (
    <header className={`fixed top-0 left-0 right-0 backdrop-blur border-b z-40 transition-colors ${className}`}>
      <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            to="/"
            className="p-2 -ml-2 shrink-0 hover:bg-ink/5 rounded-lg transition-colors"
            aria-label="Libraryに戻る"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="font-mincho text-lg truncate">{title}</h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onToggleBookmarkInfo}
            className="p-2 hover:bg-ink/5 rounded-lg transition-colors"
            aria-label="しおりについて"
            aria-expanded={isBookmarkInfoOpen}
          >
            <BookmarkIcon className="w-6 h-6" filled={hasSaved} />
          </button>
          <button
            onClick={onToggleSettings}
            className="p-2 hover:bg-ink/5 rounded-lg transition-colors"
            aria-label="読書設定"
            aria-expanded={isSettingsOpen}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          <button
            onClick={onOpenSidebar}
            className="p-2 hover:bg-ink/5 rounded-lg transition-colors"
            aria-label="目次を開く"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
