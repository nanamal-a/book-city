import { memo, useState } from 'react'

interface ChapterBodyProps {
  content: string
  original: string | undefined
  originalLang: string | undefined
  isDialogue: boolean | undefined
  isVerse: boolean | undefined
  showOriginal: boolean
  dividerClass: string
}

// 1行ずつ data-p を付ける。data-b は空行区切りの段落の番号で、行数の違う訳どうしでも一致する
type DialoguePart = { type: 'speaker' | 'text' | 'stage-direction'; content: string; note?: string | undefined }

function splitParagraphs(text: string): string[] {
  return text.replace(/\r\n?/g, '\n').split(/\n{2,}/).filter(p => p.trim())
}

// 台詞形式の段落を1行ずつに分解する。
// **人物** / **人物**（ト書き） / *ト書き* / （ト書き） / 登場人物：・場所：・舞台：
function parseDialogueParagraph(paragraph: string): DialoguePart[] {
  const parts: DialoguePart[] = []

  for (const raw of paragraph.split('\n')) {
    const line = raw.trim()
    if (!line) continue

    const speaker = line.match(/^\*\*([^*]+)\*\*(.*)$/)
    const stage = line.match(/^\*([^*]+)\*$/)
    if (speaker?.[1] !== undefined) {
      parts.push({ type: 'speaker', content: speaker[1], note: speaker[2]?.trim() || undefined })
    } else if (stage?.[1] !== undefined) {
      parts.push({ type: 'stage-direction', content: stage[1] })
    } else if (/^（[^）]*）$/.test(line) || /^(登場人物|場所|舞台)：/.test(line)) {
      parts.push({ type: 'stage-direction', content: line })
    } else {
      // 歌の行は、行頭の全角空白を残す
      parts.push({ type: 'text', content: raw.startsWith('\u3000') ? `\u3000${line}` : line })
    }
  }

  return parts
}

function DialogueLine({ part, block, dividerClass }: { part: DialoguePart; block: number; dividerClass: string }) {
  if (part.type === 'speaker') {
    return (
      <div data-p data-b={block} className="mt-8 mb-4">
        <span className="inline-block px-4 py-1.5 bg-gold/15 text-gold-ink font-medium rounded-full text-sm leading-normal">
          {part.content}
        </span>
        {part.note && <span className="ml-3 text-[0.875em] opacity-60">{part.note}</span>}
      </div>
    )
  }
  if (part.type === 'stage-direction') {
    return (
      <p data-p data-b={block} className={`opacity-60 text-[0.875em] pl-4 border-l-2 ${dividerClass}`}>
        {part.content}
      </p>
    )
  }
  return (
    <p data-p data-b={block} className="opacity-80 pl-4">
      {part.content}
    </p>
  )
}

// 段落の下に置く原文。showOriginal（設定）が切のときは、段落ごとに開閉できる
function OriginalText({ original, originalLang, showOriginal, dividerClass }: {
  original: string | undefined
  originalLang: string | undefined
  showOriginal: boolean
  dividerClass: string
}) {
  const [isOpen, setIsOpen] = useState(false)
  if (!original) return null

  return (
    <>
      {!showOriginal && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="py-2 pr-4 text-xs opacity-70 hover:opacity-100 underline decoration-gold underline-offset-4"
        >
          {isOpen ? '原文を閉じる' : '原文を見る'}
        </button>
      )}
      {(showOriginal || isOpen) && (
        <p lang={originalLang} className={`mt-2 pl-4 border-l-2 font-mincho text-[0.9em] opacity-70 whitespace-pre-line ${dividerClass}`}>
          {original}
        </p>
      )}
    </>
  )
}

// 歌や詩の行（全角空白で始まる行）は、折り返した先を1字深く下げて、行の切れ目がわかるようにする
function VerseLines({ text, isVerse: inVerse }: { text: string; isVerse: boolean | undefined }) {
  // 詩の作品でも、改行のない段落は散文（序文など）
  const isVerse = inVerse && text.includes('\n')
  if (!isVerse && !/^\u3000/m.test(text)) return <>{text}</>
  return (
    <>
      {text.split('\n').map((line, index) => (
        <span
          key={index}
          className={line.startsWith('\u3000') ? 'block text-left pl-[2em] -indent-[2em]' : isVerse ? 'block text-left pl-[1em] -indent-[1em]' : 'block'}
        >
          {line}
        </span>
      ))}
    </>
  )
}

// 現代語訳の段落。原文があれば段落ごとに開閉できる
function Paragraph({ index, text, isVerse, original, originalLang, showOriginal, dividerClass }: {
  index: number
  text: string
  isVerse: boolean | undefined
  original: string | undefined
  originalLang: string | undefined
  showOriginal: boolean
  dividerClass: string
}) {
  return (
    <div className="mb-6">
      <p data-p data-b={index} className="opacity-80 text-justify whitespace-pre-line"><VerseLines text={text} isVerse={isVerse} /></p>
      <OriginalText original={original} originalLang={originalLang} showOriginal={showOriginal} dividerClass={dividerClass} />
    </div>
  )
}

// 本文は最大で1万段落を超えるため、設定や目次の開閉で再レンダーしないよう memo 化する
export const ChapterBody = memo(function ChapterBody({
  content,
  original,
  originalLang,
  isDialogue,
  isVerse,
  showOriginal,
  dividerClass,
}: ChapterBodyProps) {
  const originals = original ? splitParagraphs(original) : []

  if (isDialogue) {
    return (
      <div className="space-y-4">
        {splitParagraphs(content).map((paragraph, block) => (
          <div key={block} className="space-y-4">
            {parseDialogueParagraph(paragraph).map((part, index) => (
              <DialogueLine key={index} part={part} block={block} dividerClass={dividerClass} />
            ))}
            {originals[block] && (
              <div className="pl-4">
                <OriginalText original={originals[block]} originalLang={originalLang} showOriginal={showOriginal} dividerClass={dividerClass} />
              </div>
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <>
      {splitParagraphs(content).map((paragraph, index) => (
        <Paragraph
          key={index}
          index={index}
          text={paragraph.replace(/\*\*/g, '')}
          isVerse={isVerse}
          original={originals[index]}
          originalLang={originalLang}
          showOriginal={showOriginal}
          dividerClass={dividerClass}
        />
      ))}
    </>
  )
})
