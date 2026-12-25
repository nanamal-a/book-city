export type ReaderFontSize = 'sm' | 'md' | 'lg'
export type ReaderLineHeight = 'compact' | 'normal' | 'loose'
export type ReaderTheme = 'paper' | 'sepia' | 'dark'

export interface ReaderSettings {
  fontSize: ReaderFontSize
  lineHeight: ReaderLineHeight
  theme: ReaderTheme
  // 対訳のある作品で、原文を最初からすべて開いておくか
  showOriginal: boolean
  // くだけた訳のある作品で、そちらを読むか
  casual: boolean
}

const SETTINGS_KEY = 'readerSettings'

export const defaultReaderSettings: ReaderSettings = {
  fontSize: 'md',
  lineHeight: 'normal',
  theme: 'paper',
  showOriginal: false,
  casual: false
}

const FONT_SIZES: ReaderFontSize[] = ['sm', 'md', 'lg']
const LINE_HEIGHTS: ReaderLineHeight[] = ['compact', 'normal', 'loose']
const THEMES: ReaderTheme[] = ['paper', 'sepia', 'dark']

export function loadReaderSettings(): ReaderSettings {
  try {
    const parsed = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
    if (!parsed || typeof parsed !== 'object') return { ...defaultReaderSettings }
    return {
      fontSize: FONT_SIZES.includes(parsed.fontSize) ? parsed.fontSize : defaultReaderSettings.fontSize,
      lineHeight: LINE_HEIGHTS.includes(parsed.lineHeight) ? parsed.lineHeight : defaultReaderSettings.lineHeight,
      theme: THEMES.includes(parsed.theme) ? parsed.theme : defaultReaderSettings.theme,
      showOriginal: parsed.showOriginal === true,
      casual: parsed.casual === true
    }
  } catch {
    return { ...defaultReaderSettings }
  }
}

export function saveReaderSettings(settings: ReaderSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // プライベートモード等で保存できなくても読書は継続できる
  }
}
