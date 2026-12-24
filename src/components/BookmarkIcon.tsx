interface BookmarkIconProps {
  className?: string
  // 読みかけ（しおりあり）は塗り、しおりなしは線だけ
  filled?: boolean
}

// ひもを1本結んだしおり。20px 前後でも潰れないよう要素は2つだけにしている
export function BookmarkIcon({ className = 'w-6 h-6', filled = false }: BookmarkIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* しおり本体（下端に切り込み） */}
      <path d="M7 6.5 H17 V22 L12 18 L7 22 Z" fill={filled ? 'currentColor' : 'none'} />
      {/* ひも */}
      <path d="M12 6.5 C12 3.5 13.5 2 16.5 2" />
    </svg>
  )
}
