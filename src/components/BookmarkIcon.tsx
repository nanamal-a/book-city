interface BookmarkIconProps {
  className?: string
  filled?: boolean
  lightFill?: boolean
}

export function BookmarkIcon({ className = 'w-6 h-6', filled = false, lightFill = false }: BookmarkIconProps) {
  const getFill = () => {
    if (filled) return 'currentColor'
    if (lightFill) return 'currentColor'
    return 'none'
  }

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* しおり本体（斜めの長方形） */}
      <path
        d="M8 3 L18 5 L16 21 L6 19 Z"
        fill={getFill()}
        fillOpacity={lightFill && !filled ? 0.3 : 1}
      />
      {/* 上部の穴 */}
      <circle cx="13" cy="5.5" r="1" fill="none" />
      {/* 紐 */}
      <path d="M13 4.5 Q15 2 17 3" />
      {/* リボン */}
      <path d="M17 3 Q19 1.5 20 3 Q19 4 17 3" />
      <path d="M17 3 Q18 4.5 17 6" />
    </svg>
  )
}
