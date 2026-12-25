// 読了時間の目安（日本語の黙読はおおよそ500字/分）
const READING_CHARS_PER_MIN = 500

export function chapterMinutes(content: string): number {
  return Math.max(1, Math.round(content.length / READING_CHARS_PER_MIN))
}

export function formatMinutes(minutes: number): string {
  if (minutes >= 60) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return m > 0 ? `約${h}時間${m}分` : `約${h}時間`
  }
  return `約${minutes}分`
}
