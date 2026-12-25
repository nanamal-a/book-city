import { Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ErrorBoundary, PageTitle, ReviewFonts, ScrollToTop } from './components'
import { stories } from './data/stories'
import { Library, Maihime, ComingSoon, NingenShikkaku, Faust, DivinaCommedia } from './pages'
import { lazyStory } from './pages/reader/lazyStory'

// 本文リーダーのルートは books.ts から作る。作品を足しても、ここは触らなくてよい
const storyRoutes = stories.map(({ path, load }) => ({ path, Story: lazyStory(load) }))

function StoryLoading() {
  return (
    <div className="min-h-screen bg-paper flex items-center justify-center">
      <p className="text-ink/50 font-serif-jp">読み込み中…</p>
    </div>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <PageTitle />
      <Suspense fallback={<StoryLoading />}>
        <Routes>
          <Route path="/" element={<Library />} />
          <Route path="/maihime" element={<><ReviewFonts /><Maihime /></>} />
          <Route path="/ningen-shikkaku" element={<><ReviewFonts /><NingenShikkaku /></>} />
          <Route path="/faust" element={<><ReviewFonts /><Faust /></>} />
          <Route path="/divina-commedia" element={<><ReviewFonts /><DivinaCommedia /></>} />
          {storyRoutes.map(({ path, Story }) => (
            <Route key={path} path={path} element={<Story />} />
          ))}
          <Route path="/:bookId" element={<ComingSoon />} />
          <Route path="*" element={<ComingSoon />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}

export default App
