import { lazy } from 'react'
import type { StoryData } from '../data/storyTypes'

const RELOADED_AT_KEY = 'chunkReloadedAt'

// 直前に再読み込みしたばかりなら false（オフライン等で再読み込みを繰り返さないため）
function tryReload(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOADED_AT_KEY) || 0)
    if (Date.now() - last < 10_000) return false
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
      if (tryReload()) return new Promise<never>(() => {})
      throw error
    }
  })
}
