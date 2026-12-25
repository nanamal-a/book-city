// 本文の取りちがえを確かめ、読了時間の目安を src/data/minutes.ts に書き出す。ビルドの前に毎回走る。
//   ・books.ts の作品に本文があり、背表紙の寸法がある
//   ・原文と訳、ふつうの訳とくだけた訳で、章と段落の数がそろっている
import { build } from 'esbuild'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const DATA = 'src/data/'
const files = readdirSync(DATA).filter((f) => f.endsWith('Story.ts'))
const entry = [
  ...files.map((f, i) => `import * as m${i} from './${f.slice(0, -3)}'`),
  `export const modules = { ${files.map((f, i) => `'${f}': m${i}`).join(', ')} }`,
  `export { books } from './books'`,
  `export { spineSizes } from './spines'`,
  `export { chapterMinutes } from '../utils/minutes'`,
].join('\n')
const { outputFiles } = await build({
  stdin: { contents: entry, resolveDir: DATA, loader: 'ts' },
  bundle: true,
  format: 'esm',
  charset: 'utf8',
  write: false,
})
const { modules, books, spineSizes, chapterMinutes } = await import(
  'data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64')
)

const errors = []
const count = (text) => text.replace(/\r\n?/g, '\n').split(/\n{2,}/).filter((p) => p.trim()).length

const stories = {}
for (const [file, module] of Object.entries(modules)) {
  if (file.endsWith('CasualStory.ts')) continue
  const story = Object.values(module).find((v) => v?.chapters)
  if (!story) {
    errors.push(`${file}: 本文が見つからない`)
    continue
  }
  if (stories[story.bookId]) errors.push(`${file}: bookId ${story.bookId} が重なっている`)
  stories[story.bookId] = story
  const ids = new Set()
  for (const { id, content, original } of story.chapters) {
    if (ids.has(id)) errors.push(`${file}: 章 ${id} が重なっている`)
    ids.add(id)
    if (original && count(original) !== count(content))
      errors.push(`${file}: ${id} の段落が、訳 ${count(content)}・原文 ${count(original)}`)
  }
}

const casualSource = readFileSync(DATA + 'casual.ts', 'utf8')
for (const [file, module] of Object.entries(modules)) {
  if (!file.endsWith('CasualStory.ts')) continue
  const id = file.replace('CasualStory.ts', '')
  if (!casualSource.includes(`./${file.slice(0, -3)}'`)) errors.push(`${file}: casual.ts に登録がない`)
  const casual = Object.values(module)[0]
  for (const [chapterId, text] of Object.entries(casual)) {
    const chapter = stories[id]?.chapters.find((c) => c.id === chapterId)
    if (!chapter) errors.push(`${file}: ${chapterId} という章がない`)
    else if (count(chapter.content) !== count(text))
      errors.push(`${file}: ${chapterId} の段落が、ふつう ${count(chapter.content)}・くだけた ${count(text)}`)
  }
}

const app = readFileSync('src/App.tsx', 'utf8')
for (const { id, path, hasStory } of books) {
  if (!hasStory) continue
  if (!stories[id]) errors.push(`${id}: 本文がない`)
  if (!spineSizes[id]) errors.push(`${id}: 背表紙がない`)
  if (!app.includes(`"${path}/story"`)) errors.push(`${id}: App.tsx に ${path}/story がない`)
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}

const lines = books
  .filter((b) => stories[b.id])
  .map((b) => `  ${b.id}: ${stories[b.id].chapters.reduce((sum, c) => sum + chapterMinutes(c.content), 0)},`)
writeFileSync(
  DATA + 'minutes.ts',
  `// tools/stories/check.mjs が書き出す。手で直さない\n// 読了時間の目安（分）\nexport const bookMinutes: Record<string, number> = {\n${lines.join('\n')}\n}\n`
)
console.log(`本文 ${lines.length}作、くだけた訳 ${files.filter((f) => f.endsWith('CasualStory.ts')).length}作: そろっている`)
