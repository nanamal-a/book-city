import 'react'

declare module 'react' {
  interface CSSProperties {
    // 本の題名の、いちばん長いひと区切りの字数（index.css の .book-page-title）
    '--longest'?: number
  }
}
