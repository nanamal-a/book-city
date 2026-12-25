// localStorage の中身は、古い版や手で書きかえた値のこともある。形は受け取る側で確かめる
export function readJson(key: string): unknown {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) || 'null')
    return parsed
  } catch {
    return null
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // プライベートモード等で保存できなくても読書は継続できる
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
