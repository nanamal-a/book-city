import { isRecord, readJson, writeJson } from './storage'

export type ReaderFontSize = 'sm' | 'md' | 'lg'
export type ReaderLineHeight = 'compact' | 'normal' | 'loose'
export type ReaderTheme = 'paper' | 'sepia' | 'dark'

export interface ReaderSettings {
  fontSize: ReaderFontSize
  lineHeight: ReaderLineHeight
  theme: ReaderTheme
  // 対訳のある作品で、原文を最初からすべて開いておくか
  showOriginal: boolean
  // やさしい訳のある作品で、そちらを読むか
  casual: boolean
}

const SETTINGS_KEY = 'readerSettings'

const DEFAULTS: ReaderSettings = {
  fontSize: 'md',
  lineHeight: 'normal',
  theme: 'paper',
  showOriginal: false,
  casual: false
}

const FONT_SIZES: readonly ReaderFontSize[] = ['sm', 'md', 'lg']
const LINE_HEIGHTS: readonly ReaderLineHeight[] = ['compact', 'normal', 'loose']
const THEMES: readonly ReaderTheme[] = ['paper', 'sepia', 'dark']

// 保存されていた値が選択肢にあればそれを、なければ初期値を使う
function pick<T>(options: readonly T[], saved: unknown, fallback: T): T {
  return options.find((option) => option === saved) ?? fallback
}

export function loadReaderSettings(): ReaderSettings {
  const saved = readJson(SETTINGS_KEY)
  if (!isRecord(saved)) return DEFAULTS
  return {
    fontSize: pick(FONT_SIZES, saved.fontSize, DEFAULTS.fontSize),
    lineHeight: pick(LINE_HEIGHTS, saved.lineHeight, DEFAULTS.lineHeight),
    theme: pick(THEMES, saved.theme, DEFAULTS.theme),
    showOriginal: saved.showOriginal === true,
    casual: saved.casual === true
  }
}

export function saveReaderSettings(settings: ReaderSettings): void {
  writeJson(SETTINGS_KEY, settings)
}
