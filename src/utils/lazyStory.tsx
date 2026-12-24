import { lazy } from 'react'
import type { StoryData } from '../data/storyTypes'

const RELOADED_AT_KEY = 'chunkReloadedAt'

// 圏外で再読み込みするとブラウザの接続エラー画面になるため、先にサイトへ届くか確かめる
async function canReachSite(): Promise<boolean> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 5000)
  try {
    const response = await fetch(import.meta.env.BASE_URL, { cache: 'no-store', signal: controller.signal })
    return response.ok
  } catch {
    return false
  } finally {
    window.clearTimeout(timer)
  }
}

// 直前に再読み込みしたばかりなら false（オフライン等で再読み込みを繰り返さないため）
async function tryReload(): Promise<boolean> {
  try {
    const last = Number(sessionStorage.getItem(RELOADED_AT_KEY) || 0)
    if (Date.now() - last < 10_000) return false
    if (!(await canReachSite())) return false
    sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()))
  } catch {
    return false
  }
  window.location.reload()
  return true
}

/**
 * 本文リーダーを遅延読み込みする。
 * デプロイをまたいで開いているタブでは旧ハッシュのチャンクが消えていて import が失敗するため、
 * 一度だけページを再読み込みして新しい版に切り替える。
 */
export function lazyStory(loadData: () => Promise<StoryData>) {
  return lazy(async () => {
    try {
      const [{ StoryReader }, storyData] = await Promise.all([
        import('../pages/StoryReader'),
        loadData(),
      ])
      return { default: () => <StoryReader storyData={storyData} /> }
    } catch (error) {
      if (await tryReload()) return new Promise<never>(() => {})
      throw error
    }
  })
}
