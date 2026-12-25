// 読書位置の計算。画面の上の「いま読んでいる行」と、段落の対応を扱う

// 「いま読んでいる行」とみなす画面上端からの距離。保存と復元で必ず同じ値を使う
export const READING_LINE = 150

// 「いま読んでいる行」にある段落を探す（段落は上から順に並んでいるので二分探索）
export function findReadingParagraph(root: ParentNode): { element: Element; index: number; ratio: number } | null {
  const paragraphs = root.querySelectorAll('[data-p]')
  let low = 0
  let high = paragraphs.length - 1
  let index = -1
  while (low <= high) {
    const middle = (low + high) >> 1
    const paragraph = paragraphs[middle]
    if (paragraph && paragraph.getBoundingClientRect().top <= READING_LINE) {
      index = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  const element = paragraphs[index]
  if (!element) return null
  const { top, height } = element.getBoundingClientRect()
  return { element, index, ratio: height > 0 ? Math.min(1, (READING_LINE - top) / height) : 0 }
}

// ふつうの訳とやさしい訳に共通の段落（data-b）の、上端と高さ
export function measureBlock(section: ParentNode, block: number): { top: number; height: number } | null {
  const lines = section.querySelectorAll(`[data-b="${block}"]`)
  const first = lines[0]
  const last = lines[lines.length - 1]
  if (!first || !last) return null
  const { top } = first.getBoundingClientRect()
  return { top, height: last.getBoundingClientRect().bottom - top }
}

// 読んでいる行が、共通の段落のどのあたりか
export function findReadingBlock(element: Element): { section: Element; block: number; ratio: number } | null {
  const section = element.closest('section')
  const block = Number(element.getAttribute('data-b'))
  const box = section && measureBlock(section, block)
  if (!box) return null
  return { section, block, ratio: box.height > 0 ? Math.min(1, (READING_LINE - box.top) / box.height) : 0 }
}

// 組み直したあとに、同じ所が読書位置からどれだけ離れたかを返す関数を作る
export type Anchor = () => number

export function anchorToParagraph(): Anchor | null {
  const found = findReadingParagraph(document)
  return found && (() => {
    const { top, height } = found.element.getBoundingClientRect()
    return top + found.ratio * height - READING_LINE
  })
}

// 訳を切り替えると行数が変わるので、両方の訳に共通の段落で合わせる
export function anchorToBlock(): Anchor | null {
  const found = findReadingParagraph(document)
  const place = found && findReadingBlock(found.element)
  if (!place) return anchorToParagraph()
  return () => {
    const box = measureBlock(place.section, place.block)
    return box ? box.top + place.ratio * box.height - READING_LINE : 0
  }
}
