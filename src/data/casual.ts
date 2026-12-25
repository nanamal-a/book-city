import { books, type BookId } from './books'
import type { CasualText } from './storyTypes'

// src/content/casual にファイルを置けば、くだけた訳のある作品になる。選んだときに読み込む
const modules = import.meta.glob<Record<string, CasualText>>('../content/casual/*CasualStory.ts')

export const casualEditions: Partial<Record<BookId, () => Promise<CasualText>>> = {}

for (const { id } of books) {
  const load = modules[`../content/casual/${id}CasualStory.ts`]
  if (!load) continue
  casualEditions[id] = async () => {
    const text = (await load())[`${id}Casual`]
    if (!text) throw new Error(`${id}: くだけた訳がない`)
    return text
  }
}
