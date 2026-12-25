import type { StoryData } from '../../data/storyTypes'

type Chapters = StoryData['chapters']

// 長い作品は全章を一度に組むと何秒も固まるので、読む所のまわりから順に足していく
export type Range = { from: number; to: number }
const CHARS_PER_STEP = 4000

export function extendDown(chapters: Chapters, to: number): number {
  let next = to
  for (let chars = 0; next < chapters.length - 1 && chars < CHARS_PER_STEP; ) chars += chapters[++next]?.content.length ?? 0
  return next
}

export function extendUp(chapters: Chapters, from: number): number {
  let next = from
  for (let chars = 0; next > 0 && chars < CHARS_PER_STEP; ) chars += chapters[--next]?.content.length ?? 0
  return next
}

// index の章を読み始めるのに要る範囲。手前も入れて、先頭の段落でも同じ高さに置けるようにする
export function rangeAround(chapters: Chapters, index: number): Range {
  return { from: extendUp(chapters, index), to: extendDown(chapters, index) }
}
