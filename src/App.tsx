import { Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ErrorBoundary, PageTitle, ScrollToTop } from './components'
import {
  Library,
  Maihime,
  ComingSoon,
  NingenShikkaku,
  Faust,
  DivinaCommedia,
} from './pages'
import { lazyStory } from './utils/lazyStory'

// 本文データは重いので遅延読み込みしてバンドルを分割する
const MaihimeStory = lazyStory(() => import('./data/maihimeStory').then(m => m.maihimeStoryData))
const NingenStory = lazyStory(() => import('./data/ningenShikkakuStory').then(m => m.ningenShikkakuStoryData))
const FaustStory = lazyStory(() => import('./data/faustStory').then(m => m.faustStoryData))
const DivinaStory = lazyStory(() => import('./data/divinaCommediaStory').then(m => m.divinaCommediaStoryData))
const HojokiStory = lazyStory(() => import('./data/hojokiStory').then(m => m.hojokiStoryData))
const SangetsukiStory = lazyStory(() => import('./data/sangetsukiStory').then(m => m.sangetsukiStoryData))
const TaketoriStory = lazyStory(() => import('./data/taketoriStory').then(m => m.taketoriStoryData))
const TosaStory = lazyStory(() => import('./data/tosaStory').then(m => m.tosaStoryData))
const JusanyaStory = lazyStory(() => import('./data/jusanyaStory').then(m => m.jusanyaStoryData))
const OkuStory = lazyStory(() => import('./data/okuStory').then(m => m.okuStoryData))
const TakekurabeStory = lazyStory(() => import('./data/takekurabeStory').then(m => m.takekurabeStoryData))
const UgetsuStory = lazyStory(() => import('./data/ugetsuStory').then(m => m.ugetsuStoryData))
const KofukuStory = lazyStory(() => import('./data/kofukuStory').then(m => m.kofukuStoryData))
const KenjaStory = lazyStory(() => import('./data/kenjaStory').then(m => m.kenjaStoryData))
const KuronekoStory = lazyStory(() => import('./data/kuronekoStory').then(m => m.kuronekoStoryData))
const HenshinStory = lazyStory(() => import('./data/henshinStory').then(m => m.henshinStoryData))
const NigorieStory = lazyStory(() => import('./data/nigorieStory').then(m => m.nigorieStoryData))
const KoyaStory = lazyStory(() => import('./data/koyaStory').then(m => m.koyaStoryData))
const CarolStory = lazyStory(() => import('./data/carolStory').then(m => m.carolStoryData))
const JekyllStory = lazyStory(() => import('./data/jekyllStory').then(m => m.jekyllStoryData))
const UsherStory = lazyStory(() => import('./data/usherStory').then(m => m.usherStoryData))
const OtsuStory = lazyStory(() => import('./data/otsuStory').then(m => m.otsuStoryData))
const AliceStory = lazyStory(() => import('./data/aliceStory').then(m => m.aliceStoryData))
const GojuStory = lazyStory(() => import('./data/gojuStory').then(m => m.gojuStoryData))
const FuryuStory = lazyStory(() => import('./data/furyuStory').then(m => m.furyuStoryData))
const MorgueStory = lazyStory(() => import('./data/morgueStory').then(m => m.morgueStoryData))
const KagamiStory = lazyStory(() => import('./data/kagamiStory').then(m => m.kagamiStoryData))
const InoStory = lazyStory(() => import('./data/inoStory').then(m => m.inoStoryData))
const RyomaStory = lazyStory(() => import('./data/ryomaStory').then(m => m.ryomaStoryData))
const TakiStory = lazyStory(() => import('./data/takiStory').then(m => m.takiStoryData))
const UtaStory = lazyStory(() => import('./data/utaStory').then(m => m.utaStoryData))
const WakareStory = lazyStory(() => import('./data/wakareStory').then(m => m.wakareStoryData))
const YukuStory = lazyStory(() => import('./data/yukuStory').then(m => m.yukuStoryData))
const MasqueStory = lazyStory(() => import('./data/masqueStory').then(m => m.masqueStoryData))
const TellStory = lazyStory(() => import('./data/tellStory').then(m => m.tellStoryData))
const GiantStory = lazyStory(() => import('./data/giantStory').then(m => m.giantStoryData))
const NightStory = lazyStory(() => import('./data/nightStory').then(m => m.nightStoryData))
const LeafStory = lazyStory(() => import('./data/leafStory').then(m => m.leafStoryData))
const FumiStory = lazyStory(() => import('./data/fumiStory').then(m => m.fumiStoryData))
const RyutanStory = lazyStory(() => import('./data/ryutanStory').then(m => m.ryutanStoryData))
const NokiStory = lazyStory(() => import('./data/nokiStory').then(m => m.nokiStoryData))
const UtsuStory = lazyStory(() => import('./data/utsuStory').then(m => m.utsuStoryData))
const YubiwaStory = lazyStory(() => import('./data/yubiwaStory').then(m => m.yubiwaStoryData))
const WallStory = lazyStory(() => import('./data/wallStory').then(m => m.wallStoryData))
const HollowStory = lazyStory(() => import('./data/hollowStory').then(m => m.hollowStoryData))
const RedheadStory = lazyStory(() => import('./data/redheadStory').then(m => m.redheadStoryData))
const TwentyStory = lazyStory(() => import('./data/twentyStory').then(m => m.twentyStoryData))
const CopStory = lazyStory(() => import('./data/copStory').then(m => m.copStoryData))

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
          <Route path="/maihime" element={<Maihime />} />
          <Route path="/maihime/story" element={<MaihimeStory />} />
          <Route path="/ningen-shikkaku" element={<NingenShikkaku />} />
          <Route path="/ningen-shikkaku/story" element={<NingenStory />} />
          <Route path="/faust" element={<Faust />} />
          <Route path="/faust/story" element={<FaustStory />} />
          <Route path="/divina-commedia" element={<DivinaCommedia />} />
          <Route path="/divina-commedia/story" element={<DivinaStory />} />
          <Route path="/hojoki/story" element={<HojokiStory />} />
          <Route path="/sangetsuki/story" element={<SangetsukiStory />} />
          <Route path="/taketori/story" element={<TaketoriStory />} />
          <Route path="/tosa/story" element={<TosaStory />} />
          <Route path="/jusanya/story" element={<JusanyaStory />} />
          <Route path="/oku/story" element={<OkuStory />} />
          <Route path="/takekurabe/story" element={<TakekurabeStory />} />
          <Route path="/ugetsu/story" element={<UgetsuStory />} />
          <Route path="/kofuku/story" element={<KofukuStory />} />
          <Route path="/kenja/story" element={<KenjaStory />} />
          <Route path="/kuroneko/story" element={<KuronekoStory />} />
          <Route path="/henshin/story" element={<HenshinStory />} />
          <Route path="/nigorie/story" element={<NigorieStory />} />
          <Route path="/koya/story" element={<KoyaStory />} />
          <Route path="/carol/story" element={<CarolStory />} />
          <Route path="/jekyll/story" element={<JekyllStory />} />
          <Route path="/usher/story" element={<UsherStory />} />
          <Route path="/otsu/story" element={<OtsuStory />} />
          <Route path="/alice/story" element={<AliceStory />} />
          <Route path="/goju/story" element={<GojuStory />} />
          <Route path="/furyu/story" element={<FuryuStory />} />
          <Route path="/morgue/story" element={<MorgueStory />} />
          <Route path="/kagami/story" element={<KagamiStory />} />
          <Route path="/ino/story" element={<InoStory />} />
          <Route path="/ryoma/story" element={<RyomaStory />} />
          <Route path="/taki/story" element={<TakiStory />} />
          <Route path="/uta/story" element={<UtaStory />} />
          <Route path="/wakare/story" element={<WakareStory />} />
          <Route path="/yuku/story" element={<YukuStory />} />
          <Route path="/masque/story" element={<MasqueStory />} />
          <Route path="/tell/story" element={<TellStory />} />
          <Route path="/giant/story" element={<GiantStory />} />
          <Route path="/night/story" element={<NightStory />} />
          <Route path="/leaf/story" element={<LeafStory />} />
          <Route path="/fumi/story" element={<FumiStory />} />
          <Route path="/ryutan/story" element={<RyutanStory />} />
          <Route path="/noki/story" element={<NokiStory />} />
          <Route path="/utsu/story" element={<UtsuStory />} />
          <Route path="/yubiwa/story" element={<YubiwaStory />} />
          <Route path="/wall/story" element={<WallStory />} />
          <Route path="/hollow/story" element={<HollowStory />} />
          <Route path="/redhead/story" element={<RedheadStory />} />
          <Route path="/twenty/story" element={<TwentyStory />} />
          <Route path="/cop/story" element={<CopStory />} />
          <Route path="/:bookId" element={<ComingSoon />} />
          <Route path="*" element={<ComingSoon />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}

export default App
