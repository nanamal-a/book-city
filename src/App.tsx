import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ScrollToTop } from './components'
import {
  Library,
  Maihime,
  ComingSoon,
  NingenShikkaku,
  Faust,
  DivinaCommedia,
} from './pages'

// 本文データが重いストーリーページは遅延読み込みしてバンドルを分割する
const MaihimeStoryPage = lazy(() =>
  import('./pages/MaihimeStoryPage').then(m => ({ default: m.MaihimeStoryPage }))
)
const NingenStoryPage = lazy(() =>
  import('./pages/NingenStoryPage').then(m => ({ default: m.NingenStoryPage }))
)
const FaustStoryPage = lazy(() =>
  import('./pages/FaustStoryPage').then(m => ({ default: m.FaustStoryPage }))
)
const DivinaStoryPage = lazy(() =>
  import('./pages/DivinaStoryPage').then(m => ({ default: m.DivinaStoryPage }))
)

function StoryLoading() {
  return (
    <div className="min-h-screen bg-paper flex items-center justify-center">
      <p className="text-ink/50 font-serif-jp">読み込み中…</p>
    </div>
  )
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<StoryLoading />}>
        <Routes>
          <Route path="/" element={<Library />} />
          <Route path="/maihime" element={<Maihime />} />
          <Route path="/maihime/story" element={<MaihimeStoryPage />} />
          <Route path="/ningen-shikkaku" element={<NingenShikkaku />} />
          <Route path="/ningen-shikkaku/story" element={<NingenStoryPage />} />
          <Route path="/faust" element={<Faust />} />
          <Route path="/faust/story" element={<FaustStoryPage />} />
          <Route path="/divina-commedia" element={<DivinaCommedia />} />
          <Route path="/divina-commedia/story" element={<DivinaStoryPage />} />
          <Route path="/:bookId" element={<ComingSoon />} />
        </Routes>
      </Suspense>
    </>
  )
}

export default App
