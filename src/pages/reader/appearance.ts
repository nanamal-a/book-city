import type { ReaderFontSize, ReaderLineHeight, ReaderTheme } from '../../utils/readerSettings'

// 読書設定の適用値（Tailwind の purge を避けるため、サイズ・行間はインラインスタイル）
export const FONT_SIZE_VALUES: Record<ReaderFontSize, string> = {
  sm: '1rem',
  md: '1.125rem',
  lg: '1.3125rem'
}

export const LINE_HEIGHT_VALUES: Record<ReaderLineHeight, number> = {
  compact: 1.7,
  normal: 2,
  loose: 2.4
}

// 背景テーマ（クラスはリテラルで持つ）
export const READER_THEMES: Record<ReaderTheme, { root: string; header: string; divider: string }> = {
  paper: { root: 'bg-paper text-ink', header: 'bg-paper/95 border-ink/10', divider: 'border-ink/20' },
  sepia: { root: 'bg-[#F2E5C9] text-[#4A3B28]', header: 'bg-[#F2E5C9]/95 border-[#4A3B28]/10', divider: 'border-[#4A3B28]/20' },
  dark: { root: 'reader-dark bg-[#1B1712] text-[#D8CFC0]', header: 'bg-[#1B1712]/95 border-[#D8CFC0]/10', divider: 'border-[#D8CFC0]/20' }
}
