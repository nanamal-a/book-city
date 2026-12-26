import { useRef } from 'react'
import { useFocusTrap } from '../../utils/useFocusTrap'
import type { ReaderFontSize, ReaderLineHeight, ReaderSettings, ReaderTheme } from '../../utils/readerSettings'

interface Option<T> {
  value: T
  label: string
}

const EDITIONS: Option<boolean>[] = [
  { value: false, label: 'ふつう' },
  { value: true, label: 'やさしい' }
]

const FONT_SIZES: Option<ReaderFontSize>[] = [
  { value: 'sm', label: '小' },
  { value: 'md', label: '中' },
  { value: 'lg', label: '大' }
]

const LINE_HEIGHTS: Option<ReaderLineHeight>[] = [
  { value: 'compact', label: 'つめる' },
  { value: 'normal', label: '標準' },
  { value: 'loose', label: 'ゆったり' }
]

const THEMES: Option<ReaderTheme>[] = [
  { value: 'paper', label: '白' },
  { value: 'sepia', label: 'セピア' },
  { value: 'dark', label: '夜間' }
]

function OptionGroup<T extends string | boolean>({ title, options, value, onSelect }: {
  title: string
  options: Option<T>[]
  value: T
  onSelect: (value: T) => void
}) {
  return (
    <div>
      <p className="text-xs text-ink/70 mb-2">{title}</p>
      <div className="flex gap-2">
        {options.map((option) => (
          <button
            key={option.label}
            onClick={() => onSelect(option.value)}
            aria-pressed={value === option.value}
            className={`flex-1 py-2 rounded-lg text-sm transition-colors ${
              value === option.value ? 'bg-gold text-white font-medium' : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

interface ReaderSettingsPanelProps {
  settings: ReaderSettings
  hasCasual: boolean
  hasOriginal: boolean
  onChange: (patch: Partial<ReaderSettings>) => void
  onClose: () => void
}

export function ReaderSettingsPanel({ settings, hasCasual, hasOriginal, onChange, onClose }: ReaderSettingsPanelProps) {
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, true)

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-label="読書設定"
        className="fixed top-16 right-4 z-50 bg-panel text-ink rounded-2xl shadow-2xl border border-ink/10 p-5 w-72 focus:outline-none"
      >
        <h3 className="font-mincho text-sm mb-4 text-ink/70">読書設定</h3>
        <div className="space-y-4">
          {hasCasual && (
            <OptionGroup title="訳" options={EDITIONS} value={settings.casual} onSelect={(casual) => onChange({ casual })} />
          )}
          <OptionGroup title="文字サイズ" options={FONT_SIZES} value={settings.fontSize} onSelect={(fontSize) => onChange({ fontSize })} />
          <OptionGroup title="行間" options={LINE_HEIGHTS} value={settings.lineHeight} onSelect={(lineHeight) => onChange({ lineHeight })} />
          <OptionGroup title="背景" options={THEMES} value={settings.theme} onSelect={(theme) => onChange({ theme })} />
          {hasOriginal && (
            <label className="flex items-center justify-between text-sm text-ink/70 pt-1 cursor-pointer">
              原文をすべて表示
              <input
                type="checkbox"
                checked={settings.showOriginal}
                onChange={(e) => onChange({ showOriginal: e.target.checked })}
                className="w-5 h-5 accent-gold"
              />
            </label>
          )}
        </div>
      </div>
    </>
  )
}
