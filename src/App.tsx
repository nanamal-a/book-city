import { Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ErrorBoundary, PageTitle, ReviewFonts, ScrollToTop } from './components'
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
const KechoStory = lazyStory(() => import('./data/kechoStory').then(m => m.kechoStoryData))
const YamiStory = lazyStory(() => import('./data/yamiStory').then(m => m.yamiStoryData))
const KotoStory = lazyStory(() => import('./data/kotoStory').then(m => m.kotoStoryData))
const YukiStory = lazyStory(() => import('./data/yukiStory').then(m => m.yukiStoryData))
const HoshiStory = lazyStory(() => import('./data/hoshiStory').then(m => m.hoshiStoryData))
const BandStory = lazyStory(() => import('./data/bandStory').then(m => m.bandStoryData))
const BohemiaStory = lazyStory(() => import('./data/bohemiaStory').then(m => m.bohemiaStoryData))
const CaskStory = lazyStory(() => import('./data/caskStory').then(m => m.caskStoryData))
const DevotedStory = lazyStory(() => import('./data/devotedStory').then(m => m.devotedStoryData))
const RocketStory = lazyStory(() => import('./data/rocketStory').then(m => m.rocketStoryData))
const SarashinaStory = lazyStory(() => import('./data/sarashinaStory').then(m => m.sarashinaStoryData))
const KojikiStory = lazyStory(() => import('./data/kojikiStory').then(m => m.kojikiStoryData))
const WajindenStory = lazyStory(() => import('./data/wajindenStory').then(m => m.wajindenStoryData))
const MonkeyStory = lazyStory(() => import('./data/monkeyStory').then(m => m.monkeyStoryData))
const WindowStory = lazyStory(() => import('./data/windowStory').then(m => m.windowStoryData))
const OwlStory = lazyStory(() => import('./data/owlStory').then(m => m.owlStoryData))
const RedchiefStory = lazyStory(() => import('./data/redchiefStory').then(m => m.redchiefStoryData))
const WitchStory = lazyStory(() => import('./data/witchStory').then(m => m.witchStoryData))
const BlueStory = lazyStory(() => import('./data/blueStory').then(m => m.blueStoryData))
const HungerStory = lazyStory(() => import('./data/hungerStory').then(m => m.hungerStoryData))
const RyukonStory = lazyStory(() => import('./data/ryukonStory').then(m => m.ryukonStoryData))
const SaigoStory = lazyStory(() => import('./data/saigoStory').then(m => m.saigoStoryData))
const GekaStory = lazyStory(() => import('./data/gekaStory').then(m => m.gekaStoryData))
const YakoStory = lazyStory(() => import('./data/yakoStory').then(m => m.yakoStoryData))
const GenStory = lazyStory(() => import('./data/genStory').then(m => m.genStoryData))
const GakuStory = lazyStory(() => import('./data/gakuStory').then(m => m.gakuStoryData))
const ClasseStory = lazyStory(() => import('./data/classeStory').then(m => m.classeStoryData))
const ParureStory = lazyStory(() => import('./data/parureStory').then(m => m.parureStoryData))
const DesireeStory = lazyStory(() => import('./data/desireeStory').then(m => m.desireeStoryData))
const FireStory = lazyStory(() => import('./data/fireStory').then(m => m.fireStoryData))
const ColonyStory = lazyStory(() => import('./data/colonyStory').then(m => m.colonyStoryData))
const GardenStory = lazyStory(() => import('./data/gardenStory').then(m => m.gardenStoryData))
const OnimomoStory = lazyStory(() => import('./data/onimomoStory').then(m => m.onimomoStoryData))
const AkatsukiStory = lazyStory(() => import('./data/akatsukiStory').then(m => m.akatsukiStoryData))
const GiketsuStory = lazyStory(() => import('./data/giketsuStory').then(m => m.giketsuStoryData))
const ShokikanStory = lazyStory(() => import('./data/shokikanStory').then(m => m.shokikanStoryData))
const YokaiStory = lazyStory(() => import('./data/yokaiStory').then(m => m.yokaiStoryData))
const BiwaStory = lazyStory(() => import('./data/biwaStory').then(m => m.biwaStoryData))
const TakibiStory = lazyStory(() => import('./data/takibiStory').then(m => m.takibiStoryData))
const KokoroStory = lazyStory(() => import('./data/kokoroStory').then(m => m.kokoroStoryData))
const PerraultStory = lazyStory(() => import('./data/perraultStory').then(m => m.perraultStoryData))
const PitStory = lazyStory(() => import('./data/pitStory').then(m => m.pitStoryData))
const HorlaStory = lazyStory(() => import('./data/horlaStory').then(m => m.horlaStoryData))
const FinalStory = lazyStory(() => import('./data/finalStory').then(m => m.finalStoryData))
const UtayomiStory = lazyStory(() => import('./data/utayomiStory').then(m => m.utayomiStoryData))
const MusashiStory = lazyStory(() => import('./data/musashiStory').then(m => m.musashiStoryData))
const KaijoStory = lazyStory(() => import('./data/kaijoStory').then(m => m.kaijoStoryData))
const RogokuStory = lazyStory(() => import('./data/rogokuStory').then(m => m.rogokuStoryData))
const MurasakiStory = lazyStory(() => import('./data/murasakiStory').then(m => m.murasakiStoryData))
const GotaidoStory = lazyStory(() => import('./data/gotaidoStory').then(m => m.gotaidoStoryData))
const IchoStory = lazyStory(() => import('./data/ichoStory').then(m => m.ichoStoryData))
const SandmanStory = lazyStory(() => import('./data/sandmanStory').then(m => m.sandmanStoryData))
const GoldbugStory = lazyStory(() => import('./data/goldbugStory').then(m => m.goldbugStoryData))
const GoodmanStory = lazyStory(() => import('./data/goodmanStory').then(m => m.goodmanStoryData))
const EmptyStory = lazyStory(() => import('./data/emptyStory').then(m => m.emptyStoryData))
const BouleStory = lazyStory(() => import('./data/bouleStory').then(m => m.bouleStoryData))
const GokanStory = lazyStory(() => import('./data/gokanStory').then(m => m.gokanStoryData))
const SoshoStory = lazyStory(() => import('./data/soshoStory').then(m => m.soshoStoryData))
const ZuishoStory = lazyStory(() => import('./data/zuishoStory').then(m => m.zuishoStoryData))
const SoshuStory = lazyStory(() => import('./data/soshuStory').then(m => m.soshuStoryData))
const KonokoStory = lazyStory(() => import('./data/konokoStory').then(m => m.konokoStoryData))
const WarekaraStory = lazyStory(() => import('./data/warekaraStory').then(m => m.warekaraStoryData))
const SomeStory = lazyStory(() => import('./data/someStory').then(m => m.someStoryData))
const UrteilStory = lazyStory(() => import('./data/urteilStory').then(m => m.urteilStoryData))
const DoorStory = lazyStory(() => import('./data/doorStory').then(m => m.doorStoryData))
const RipStory = lazyStory(() => import('./data/ripStory').then(m => m.ripStoryData))
const TwistedStory = lazyStory(() => import('./data/twistedStory').then(m => m.twistedStoryData))
const PrematureStory = lazyStory(() => import('./data/prematureStory').then(m => m.prematureStoryData))
const KyoStory = lazyStory(() => import('./data/kyoStory').then(m => m.kyoStoryData))
const TamadStory = lazyStory(() => import('./data/tamadStory').then(m => m.tamadStoryData))
const SeishinStory = lazyStory(() => import('./data/seishinStory').then(m => m.seishinStoryData))
const IkkanStory = lazyStory(() => import('./data/ikkanStory').then(m => m.ikkanStoryData))
const EnseiStory = lazyStory(() => import('./data/enseiStory').then(m => m.enseiStoryData))
const FutsukaStory = lazyStory(() => import('./data/futsukaStory').then(m => m.futsukaStoryData))
const PurloinStory = lazyStory(() => import('./data/purloinStory').then(m => m.purloinStoryData))
const MaelstStory = lazyStory(() => import('./data/maelstStory').then(m => m.maelstStoryData))
const SignalStory = lazyStory(() => import('./data/signalStory').then(m => m.signalStoryData))
const RappaStory = lazyStory(() => import('./data/rappaStory').then(m => m.rappaStoryData))
const BlindStory = lazyStory(() => import('./data/blindStory').then(m => m.blindStoryData))
const ArabyStory = lazyStory(() => import('./data/arabyStory').then(m => m.arabyStoryData))
const UjiStory = lazyStory(() => import('./data/ujiStory').then(m => m.ujiStoryData))
const TsureStory = lazyStory(() => import('./data/tsureStory').then(m => m.tsureStoryData))
const MakuraStory = lazyStory(() => import('./data/makuraStory').then(m => m.makuraStoryData))
const IseStory = lazyStory(() => import('./data/iseStory').then(m => m.iseStoryData))
const IzumiStory = lazyStory(() => import('./data/izumiStory').then(m => m.izumiStoryData))
const OvalStory = lazyStory(() => import('./data/ovalStory').then(m => m.ovalStoryData))
const ValdemarStory = lazyStory(() => import('./data/valdemarStory').then(m => m.valdemarStoryData))
const WilsonStory = lazyStory(() => import('./data/wilsonStory').then(m => m.wilsonStoryData))
const BirthmarkStory = lazyStory(() => import('./data/birthmarkStory').then(m => m.birthmarkStoryData))
const OrangeStory = lazyStory(() => import('./data/orangeStory').then(m => m.orangeStoryData))
const IzayoiStory = lazyStory(() => import('./data/izayoiStory').then(m => m.izayoiStoryData))
const NozarashiStory = lazyStory(() => import('./data/nozarashiStory').then(m => m.nozarashiStoryData))
const GenjiStory = lazyStory(() => import('./data/genjiStory').then(m => m.genjiStoryData))
const OkagamiStory = lazyStory(() => import('./data/okagamiStory').then(m => m.okagamiStoryData))
const KageroStory = lazyStory(() => import('./data/kageroStory').then(m => m.kageroStoryData))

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
          <Route path="/maihime/story" element={<MaihimeStory />} />
          <Route path="/ningen-shikkaku" element={<><ReviewFonts /><NingenShikkaku /></>} />
          <Route path="/ningen-shikkaku/story" element={<NingenStory />} />
          <Route path="/faust" element={<><ReviewFonts /><Faust /></>} />
          <Route path="/faust/story" element={<FaustStory />} />
          <Route path="/divina-commedia" element={<><ReviewFonts /><DivinaCommedia /></>} />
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
          <Route path="/kecho/story" element={<KechoStory />} />
          <Route path="/yami/story" element={<YamiStory />} />
          <Route path="/koto/story" element={<KotoStory />} />
          <Route path="/yuki/story" element={<YukiStory />} />
          <Route path="/hoshi/story" element={<HoshiStory />} />
          <Route path="/band/story" element={<BandStory />} />
          <Route path="/bohemia/story" element={<BohemiaStory />} />
          <Route path="/cask/story" element={<CaskStory />} />
          <Route path="/devoted/story" element={<DevotedStory />} />
          <Route path="/rocket/story" element={<RocketStory />} />
          <Route path="/sarashina/story" element={<SarashinaStory />} />
          <Route path="/kojiki/story" element={<KojikiStory />} />
          <Route path="/wajinden/story" element={<WajindenStory />} />
          <Route path="/monkey/story" element={<MonkeyStory />} />
          <Route path="/window/story" element={<WindowStory />} />
          <Route path="/owl/story" element={<OwlStory />} />
          <Route path="/redchief/story" element={<RedchiefStory />} />
          <Route path="/witch/story" element={<WitchStory />} />
          <Route path="/blue/story" element={<BlueStory />} />
          <Route path="/hunger/story" element={<HungerStory />} />
          <Route path="/ryukon/story" element={<RyukonStory />} />
          <Route path="/saigo/story" element={<SaigoStory />} />
          <Route path="/geka/story" element={<GekaStory />} />
          <Route path="/yako/story" element={<YakoStory />} />
          <Route path="/gen/story" element={<GenStory />} />
          <Route path="/gaku/story" element={<GakuStory />} />
          <Route path="/classe/story" element={<ClasseStory />} />
          <Route path="/parure/story" element={<ParureStory />} />
          <Route path="/desiree/story" element={<DesireeStory />} />
          <Route path="/fire/story" element={<FireStory />} />
          <Route path="/colony/story" element={<ColonyStory />} />
          <Route path="/garden/story" element={<GardenStory />} />
          <Route path="/onimomo/story" element={<OnimomoStory />} />
          <Route path="/akatsuki/story" element={<AkatsukiStory />} />
          <Route path="/giketsu/story" element={<GiketsuStory />} />
          <Route path="/shokikan/story" element={<ShokikanStory />} />
          <Route path="/yokai/story" element={<YokaiStory />} />
          <Route path="/biwa/story" element={<BiwaStory />} />
          <Route path="/takibi/story" element={<TakibiStory />} />
          <Route path="/kokoro/story" element={<KokoroStory />} />
          <Route path="/perrault/story" element={<PerraultStory />} />
          <Route path="/pit/story" element={<PitStory />} />
          <Route path="/horla/story" element={<HorlaStory />} />
          <Route path="/final/story" element={<FinalStory />} />
          <Route path="/utayomi/story" element={<UtayomiStory />} />
          <Route path="/musashi/story" element={<MusashiStory />} />
          <Route path="/kaijo/story" element={<KaijoStory />} />
          <Route path="/rogoku/story" element={<RogokuStory />} />
          <Route path="/murasaki/story" element={<MurasakiStory />} />
          <Route path="/gotaido/story" element={<GotaidoStory />} />
          <Route path="/icho/story" element={<IchoStory />} />
          <Route path="/sandman/story" element={<SandmanStory />} />
          <Route path="/goldbug/story" element={<GoldbugStory />} />
          <Route path="/goodman/story" element={<GoodmanStory />} />
          <Route path="/empty/story" element={<EmptyStory />} />
          <Route path="/boule/story" element={<BouleStory />} />
          <Route path="/gokan/story" element={<GokanStory />} />
          <Route path="/sosho/story" element={<SoshoStory />} />
          <Route path="/zuisho/story" element={<ZuishoStory />} />
          <Route path="/soshu/story" element={<SoshuStory />} />
          <Route path="/konoko/story" element={<KonokoStory />} />
          <Route path="/warekara/story" element={<WarekaraStory />} />
          <Route path="/some/story" element={<SomeStory />} />
          <Route path="/urteil/story" element={<UrteilStory />} />
          <Route path="/door/story" element={<DoorStory />} />
          <Route path="/rip/story" element={<RipStory />} />
          <Route path="/twisted/story" element={<TwistedStory />} />
          <Route path="/premature/story" element={<PrematureStory />} />
          <Route path="/kyo/story" element={<KyoStory />} />
          <Route path="/tamad/story" element={<TamadStory />} />
          <Route path="/seishin/story" element={<SeishinStory />} />
          <Route path="/ikkan/story" element={<IkkanStory />} />
          <Route path="/ensei/story" element={<EnseiStory />} />
          <Route path="/futsuka/story" element={<FutsukaStory />} />
          <Route path="/purloin/story" element={<PurloinStory />} />
          <Route path="/maelst/story" element={<MaelstStory />} />
          <Route path="/signal/story" element={<SignalStory />} />
          <Route path="/rappa/story" element={<RappaStory />} />
          <Route path="/blind/story" element={<BlindStory />} />
          <Route path="/araby/story" element={<ArabyStory />} />
          <Route path="/uji/story" element={<UjiStory />} />
          <Route path="/tsure/story" element={<TsureStory />} />
          <Route path="/makura/story" element={<MakuraStory />} />
          <Route path="/ise/story" element={<IseStory />} />
          <Route path="/izumi/story" element={<IzumiStory />} />
          <Route path="/oval/story" element={<OvalStory />} />
          <Route path="/valdemar/story" element={<ValdemarStory />} />
          <Route path="/wilson/story" element={<WilsonStory />} />
          <Route path="/birthmark/story" element={<BirthmarkStory />} />
          <Route path="/orange/story" element={<OrangeStory />} />
          <Route path="/izayoi/story" element={<IzayoiStory />} />
          <Route path="/nozarashi/story" element={<NozarashiStory />} />
          <Route path="/genji/story" element={<GenjiStory />} />
          <Route path="/okagami/story" element={<OkagamiStory />} />
          <Route path="/kagero/story" element={<KageroStory />} />
          <Route path="/:bookId" element={<ComingSoon />} />
          <Route path="*" element={<ComingSoon />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}

export default App
