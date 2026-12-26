// 共有したときに題名・紹介・絵が出るよう、作品ごとの HTML を dist に書き出す。vite build のあとに走る。
// 中身は index.html と同じで、頭の題名と meta だけが違う。
// 端末への保存（vite-plugin-pwa）の一覧ができたあとに作るので、これらは端末には保存されない
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { books, storyLabel } from '../../src/data/books'
import { bookMinutes } from '../../src/data/minutes'
import { formatMinutes } from '../../src/utils/minutes'
import { SITE_TITLE, pageTitle } from '../../src/utils/pageTitle'

const SITE_URL = 'https://book-city.amauni.workers.dev'
const META = '<!-- meta -->'
const TITLE = `<title>${SITE_TITLE}</title>`

const template = readFileSync('dist/index.html', 'utf8')
if (!template.includes(META) || !template.includes(TITLE)) throw new Error('index.html に題名か meta の目印がない')

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// 検索エンジンに伝えるページの一覧
const paths: string[] = []

function writePage(path: string, title: string, description: string, image: string) {
  if (!existsSync(`dist/images/og/${image}.jpg`)) throw new Error(`共有用の絵 ${image}.jpg がない（sh tools/og/make.sh を実行する）`)
  const tags = [
    ['name', 'description', description],
    ['property', 'og:site_name', 'Library'],
    ['property', 'og:type', path === '/' ? 'website' : 'article'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', SITE_URL + path],
    ['property', 'og:image', `${SITE_URL}/images/og/${image}.jpg`],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:locale', 'ja_JP'],
    ['name', 'twitter:card', 'summary_large_image'],
  ] as const
  const canonical = `<link rel="canonical" href="${SITE_URL + path}">`
  const meta = [canonical, ...tags.map(([kind, name, content]) => `<meta ${kind}="${name}" content="${escape(content)}">`)].join('\n    ')
  const file = path === '/' ? 'dist/index.html' : `dist${path}.html`
  mkdirSync(dirname(file), { recursive: true })
  paths.push(path)
  writeFileSync(file, template.replace(TITLE, `<title>${escape(title)}</title>`).replace(META, meta))
}

writePage('/', SITE_TITLE, '読みにくかったあの名作を、いまの言葉で。古文・近代文学・海外の名作を、現代語訳と原文の対訳で読めます。', '_top')
for (const book of books) {
  const by = `${book.author}『${book.title}』。${book.description}。`
  if (book.hasStory)
    writePage(`${book.path}/story`, pageTitle(book, true), `${by}${storyLabel(book)}で読めます（${formatMinutes(bookMinutes[book.id])}）。`, book.id)
  if (book.hasReview) writePage(book.path, pageTitle(book, false), `${by}感想のページです（ネタバレあり）。`, book.id)
}

const urls = paths.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`)
