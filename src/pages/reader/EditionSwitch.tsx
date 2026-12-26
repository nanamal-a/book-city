interface EditionSwitchProps {
  casual: boolean
  hasFailed: boolean
  onSelect: (casual: boolean) => void
}

// ふつうの訳とやさしい訳の切り替え
export function EditionSwitch({ casual: current, hasFailed, onSelect }: EditionSwitchProps) {
  return (
    <div className="mt-4 mb-12 text-sm leading-relaxed">
      <div className="flex gap-6" role="group" aria-label="訳の文体">
        {[false, true].map((casual) => (
          <button
            key={String(casual)}
            type="button"
            onClick={() => onSelect(casual)}
            aria-pressed={current === casual}
            className={`py-2 border-b-2 transition-colors ${
              current === casual ? 'border-gold' : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            {casual ? 'やさしい訳' : 'ふつうの訳'}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs opacity-75" role="status">
        {current && hasFailed
          ? 'やさしい訳を読み込めませんでした。電波のよい所で開き直してください。'
          : current
            ? null
            : 'むずかしく感じたら「やさしい訳」へ。いつでも切り替えられます。'}
      </p>
    </div>
  )
}
