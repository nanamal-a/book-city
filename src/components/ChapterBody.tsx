import { memo, useState } from 'react'

interface ChapterBodyProps {
  content: string
  original?: string
  originalLang?: string
  isDialogue?: boolean
  showOriginal: boolean
  dividerClass: string
}

type DialoguePart = { type: 'speaker' | 'text' | 'stage-direction'; content: string; note?: string }

function splitParagraphs(text: string): string[] {
  return text.replace(/\r\n?/g, '\n').split(/\n{2,}/).filter(p => p.trim())
}

// 台詞形式の本文を分解する。
// **人物** / **人物**（ト書き） / *ト書き* / （ト書き） / 登場人物：・場所：・舞台：
function parseDialogueContent(content: string): DialoguePart[] {
  const parts: DialoguePart[] = []

  for (const rawLine of content.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim()
    if (!line) continue

    const speaker = line.match(/^\*\*([^*]+)\*\*(.*)$/)
    const stage = line.match(/^\*([^*]+)\*$/)
    if (speaker) {
      parts.push({ type: 'speaker', content: speaker[1], note: speaker[2].trim() || undefined })
    } else if (stage) {
      parts.push({ type: 'stage-direction', content: stage[1] })
    } else if (/^（[^）]*）$/.test(line) || /^(登場人物|場所|舞台)：/.test(line)) {
      parts.push({ type: 'stage-direction', content: line })
    } else {
      parts.push({ type: 'text', content: line })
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
            <div key={index} data-p className="mt-8 mb-4">
              <span className="inline-block px-4 py-1.5 bg-gold/20 text-gold font-medium rounded-full text-sm leading-normal">
                {part.content}
              </span>
              {part.note && <span className="ml-3 text-[0.875em] opacity-60">{part.note}</span>}
            </div>
          )
        }
        if (part.type === 'stage-direction') {
          return (
            <p key={index} data-p className={`opacity-60 text-[0.875em] pl-4 border-l-2 ${dividerClass}`}>
              {part.content}
            </p>
          )
        }
        return (
          <p key={index} data-p className="opacity-80 pl-4">
            {part.content}
          </p>
        )
      })}
    </div>
  )
}

// 現代語訳の段落。原文があれば段落ごとに開閉できる
function Paragraph({ text, original, originalLang, showOriginal, dividerClass }: {
  text: string
  original?: string
  originalLang?: string
  showOriginal: boolean
  dividerClass: string
}) {
  const [isOpen, setIsOpen] = useState(false)
  const isOriginalVisible = showOriginal || isOpen

  return (
    <div className="mb-6">
      <p data-p className="opacity-80 text-justify whitespace-pre-line">{text}</p>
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
          text={paragraph.replace(/\*\*/g, '')}
          original={originals[index]}
          originalLang={originalLang}
          showOriginal={showOriginal}
          dividerClass={dividerClass}
        />
      ))}
    </>
  )
})
