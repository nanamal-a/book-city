export interface Chapter {
  id: string
  title: string
  content: string
  // 原文（古文など）。content と段落（空行区切り）を1対1で対応させる
  original?: string
  section?: string // For grouping (e.g., "第一部", "地獄篇")
}

export interface Section {
  id: string
  title: string
  chapters: Chapter[]
}

export interface StoryData {
  bookId: string // books.ts の id と一致させる
  bookTitle: string
  chapters: Chapter[]
  sections?: Section[] // Optional grouped sections
  isDialogue?: boolean // For dialogue-style formatting (Faust)
  isVerse?: boolean // 行分けの詩（折り返した行を字下げして、行の切れ目がわかるようにする）
  originalLang?: string // 原文が日本語でないときの言語コード（'en'、'de' など）
  // 底本・出典の表示（本文の最後に出す）
  source?: { text: string; url?: string; urlLabel?: string }
}
