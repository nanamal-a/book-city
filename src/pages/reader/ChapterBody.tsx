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
type DialoguePart = { type: 'speaker' | 'text' | 'stage-direction'; content: string; note?: string | undefined; block: number }

function splitParagraphs(text: string): string[] {
  return text.replace(/\r\n?/g, '\n').split(/\n{2,}/).filter(p => p.trim())
}

// 台詞形式の本文を分解する。
// **人物** / **人物**（ト書き） / *ト書き* / （ト書き） / 登場人物：・場所：・舞台：
function parseDialogueContent(content: string): DialoguePart[] {
  const parts: DialoguePart[] = []

  const lines = splitParagraphs(content).flatMap((paragraph, block) =>
    paragraph.split('\n').map((line) => ({ line: line.trim(), block }))
  )
  for (const { line, block } of lines) {
    if (!line) continue

    const speaker = line.match(/^\*\*([^*]+)\*\*(.*)$/)
    const stage = line.match(/^\*([^*]+)\*$/)
    if (speaker?.[1] !== undefined) {
      parts.push({ type: 'speaker', content: speaker[1], note: speaker[2]?.trim() || undefined, block })
    } else if (stage?.[1] !== undefined) {
      parts.push({ type: 'stage-direction', content: stage[1], block })
    } else if (/^（[^）]*）$/.test(line) || /^(登場人物|場所|舞台)：/.test(line)) {
      parts.push({ type: 'stage-direction', content: line, block })
    } else {
      parts.push({ type: 'text', content: line, block })
    }
  }

  return parts
}

function DialogueBody({ content, dividerClass }: { content: string; dividerClass: string }) {
  return (
    <div className="space-y-4">
      {parseDialogueContent(content).map((part, index) => {
        if (part.type === 'speaker') {
          return (
            <div key={index} data-p data-b={part.block} className="mt-8 mb-4">
              <span className="inline-block px-4 py-1.5 bg-gold/15 text-gold-ink font-medium rounded-full text-sm leading-normal">
                {part.content}
              </span>
              {part.note && <span className="ml-3 text-[0.875em] opacity-60">{part.note}</span>}
            </div>
          )
        }
        if (part.type === 'stage-direction') {
          return (
            <p key={index} data-p data-b={part.block} className={`opacity-60 text-[0.875em] pl-4 border-l-2 ${dividerClass}`}>
              {part.content}
            </p>
          )
        }
        return (
          <p key={index} data-p data-b={part.block} className="opacity-80 pl-4">
            {part.content}
          </p>
        )
      })}
    </div>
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
  const [isOpen, setIsOpen] = useState(false)
  const isOriginalVisible = showOriginal || isOpen

  return (
    <div className="mb-6">
      <p data-p data-b={index} className="opacity-80 text-justify whitespace-pre-line"><VerseLines text={text} isVerse={isVerse} /></p>
      {original && !showOriginal && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="py-2 pr-4 text-xs opacity-70 hover:opacity-100 underline decoration-gold underline-offset-4"
        >
          {isOpen ? '原文を閉じる' : '原文を見る'}
        </button>
      )}
      {original && isOriginalVisible && (
        <p lang={originalLang} className={`mt-2 pl-4 border-l-2 font-mincho text-[0.9em] opacity-70 whitespace-pre-line ${dividerClass}`}>
          {original}
        </p>
      )}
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
  if (isDialogue) return <DialogueBody content={content} dividerClass={dividerClass} />

  const originals = original ? splitParagraphs(original) : []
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
