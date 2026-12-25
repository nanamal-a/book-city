import { books, type BookId } from './books'
import type { StoryData } from './storyTypes'

// 本文は重いので、開いたときに読み込む（作品ごとに別のファイルになる）
const modules = import.meta.glob<Record<string, StoryData>>('../content/stories/*Story.ts')

async function loadStory(id: BookId): Promise<StoryData> {
  const story = (await modules[`../content/stories/${id}Story.ts`]?.())?.[`${id}StoryData`]
  if (!story) throw new Error(`${id}: 本文がない`)
  return story
}

export const stories = books
  .filter((book) => book.hasStory)
  .map((book) => ({ path: `${book.path}/story`, load: () => loadStory(book.id) }))
