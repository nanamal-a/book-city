// 本文の取りちがえを確かめ、読了時間の目安を src/data/minutes.ts に書き出す。npm run build で毎回走る。
//   ・作品と、本文・くだけた訳のファイルが、1対1でそろっている
//   ・原文と訳、ふつうの訳とくだけた訳で、章と段落の数がそろっている
//   ・感想ページの冒頭の抜粋が、本文と合っている
import { readdirSync, writeFileSync } from 'node:fs'
import { books, type BookId } from '../../src/data/books'
import { storyPreviews } from '../../src/data/storyPreviews'
import type { CasualText, StoryData } from '../../src/data/storyTypes'
import { chapterMinutes } from '../../src/utils/minutes'

const errors: string[] = []

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

const isStory = (value: unknown): value is StoryData =>
  isRecord(value) &&
  typeof value.bookId === 'string' &&
  Array.isArray(value.chapters) &&
  value.chapters.every(
    (chapter: unknown) =>
      isRecord(chapter) && typeof chapter.id === 'string' && typeof chapter.title === 'string' && typeof chapter.content === 'string'
  )

const isCasual = (value: unknown): value is CasualText =>
  isRecord(value) && Object.values(value).every((text) => typeof text === 'string')

const count = (text: string) => text.replace(/\r\n?/g, '\n').split(/\n{2,}/).filter((p) => p.trim()).length

// ファイル名と名前つき export は <id>Story.ts / <id>StoryData、<id>CasualStory.ts / <id>Casual と決めてある
async function load<T>(id: BookId, module: Promise<unknown>, name: string, isValid: (value: unknown) => value is T) {
  const exported = await module
  const value = isRecord(exported) ? exported[name] : undefined
  if (isValid(value)) return value
  errors.push(`${id}: ${name} がないか、形が違う`)
  return null
}

const ids = new Set<string>(books.map((book) => book.id))
if (ids.size !== books.length) errors.push('books.ts の id が重なっている')
if (new Set(books.map((book) => book.path)).size !== books.length) errors.push('books.ts の path が重なっている')

function listIds(directory: string, suffix: string): Set<string> {
  const found = new Set<string>()
  for (const file of readdirSync(directory)) {
    const id = file.endsWith(suffix) ? file.slice(0, -suffix.length) : ''
    if (ids.has(id)) found.add(id)
    else errors.push(`${directory}/${file}: books.ts に対応する作品がない`)
  }
  return found
}
const storyIds = listIds('src/content/stories', 'Story.ts')
const casualIds = listIds('src/content/casual', 'CasualStory.ts')

const minutes: string[] = []
for (const { id, hasStory } of books) {
  if (!storyIds.has(id)) {
    if (hasStory) errors.push(`${id}: 本文がない`)
    minutes.push(`  ${id}: 0,`)
    continue
  }
  const story = await load(id, import(`../../src/content/stories/${id}Story.ts`), `${id}StoryData`, isStory)
  if (!story) continue
  if (story.bookId !== id) errors.push(`${id}: 本文の bookId が ${story.bookId}`)

  const chapters = new Map(story.chapters.map((chapter) => [chapter.id, chapter]))
  if (chapters.size !== story.chapters.length) errors.push(`${id}: 章の id が重なっている`)
  for (const { id: chapterId, content, original } of story.chapters) {
    if (original && count(original) !== count(content))
      errors.push(`${chapterId} の段落が、訳 ${count(content)}・原文 ${count(original)}`)
  }
  minutes.push(`  ${id}: ${story.chapters.reduce((sum, chapter) => sum + chapterMinutes(chapter.content), 0)},`)

  if (!casualIds.has(id)) continue
  const casual = await load(id, import(`../../src/content/casual/${id}CasualStory.ts`), `${id}Casual`, isCasual)
  for (const [chapterId, text] of Object.entries(casual ?? {})) {
    const chapter = chapters.get(chapterId)
    if (!chapter) errors.push(`${id} のくだけた訳: ${chapterId} という章がない`)
    else if (count(chapter.content) !== count(text))
      errors.push(`${chapterId} の段落が、ふつう ${count(chapter.content)}・くだけた ${count(text)}`)
  }
}

for (const [id, preview] of Object.entries(storyPreviews)) {
  const book = books.find((candidate) => candidate.id === id)
  const story = book && (await load(book.id, import(`../../src/content/stories/${book.id}Story.ts`), `${id}StoryData`, isStory))
  const first = story?.chapters[0]
  if (first?.title !== preview.firstChapterTitle || !first.content.startsWith(preview.previewText.replace(/(…|\.\.\.)$/, '')))
    errors.push(`${id}: storyPreviews.ts の抜粋が、本文の冒頭と違う`)
}

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}

writeFileSync(
  'src/data/minutes.ts',
  `// tools/stories/check.ts が書き出す。手で直さない
import type { BookId } from './books'

// 読了時間の目安（分）
export const bookMinutes: Record<BookId, number> = {
${minutes.join('\n')}
}
`
)
console.log(`本文 ${storyIds.size}作、くだけた訳 ${casualIds.size}作: そろっている`)
