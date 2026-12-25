// くだけた訳。章の id ごとに、ふつうの訳と段落（空行区切り）を1対1で対応させた本文を持つ
export type CasualText = Record<string, string>

interface CasualEdition {
  load: () => Promise<CasualText>
  // 一部の章にしかないときの断り書き
  note?: string
}

// ファイル名は〜Story にする（本文と同じく、開いた本だけを端末に保存するため）
export const casualEditions: Record<string, CasualEdition> = {
  taketori: { load: () => import('./taketoriCasualStory').then((m) => m.taketoriCasual) },
  ugetsu: { load: () => import('./ugetsuCasualStory').then((m) => m.ugetsuCasual) },
  goju: { load: () => import('./gojuCasualStory').then((m) => m.gojuCasual) },
  taki: { load: () => import('./takiCasualStory').then((m) => m.takiCasual) },
  maihime: { load: () => import('./maihimeCasualStory').then((m) => m.maihimeCasual) },
  takekurabe: { load: () => import('./takekurabeCasualStory').then((m) => m.takekurabeCasual) },
  nigorie: { load: () => import('./nigorieCasualStory').then((m) => m.nigorieCasual) },
  jusanya: { load: () => import('./jusanyaCasualStory').then((m) => m.jusanyaCasual) },
  otsu: { load: () => import('./otsuCasualStory').then((m) => m.otsuCasual) },
  tosa: { load: () => import('./tosaCasualStory').then((m) => m.tosaCasual) },
  ino: { load: () => import('./inoCasualStory').then((m) => m.inoCasual) },
  uta: { load: () => import('./utaCasualStory').then((m) => m.utaCasual) },
  fumi: { load: () => import('./fumiCasualStory').then((m) => m.fumiCasual) },
  furyu: { load: () => import('./furyuCasualStory').then((m) => m.furyuCasual) },
  sarashina: { load: () => import('./sarashinaCasualStory').then((m) => m.sarashinaCasual) },
  kojiki: { load: () => import('./kojikiCasualStory').then((m) => m.kojikiCasual) },
  wajinden: { load: () => import('./wajindenCasualStory').then((m) => m.wajindenCasual) },
  gaku: { load: () => import('./gakuCasualStory').then((m) => m.gakuCasual) },
  saigo: { load: () => import('./saigoCasualStory').then((m) => m.saigoCasual) },
  ryukon: { load: () => import('./ryukonCasualStory').then((m) => m.ryukonCasual) },
  geka: { load: () => import('./gekaCasualStory').then((m) => m.gekaCasual) },
  yako: { load: () => import('./yakoCasualStory').then((m) => m.yakoCasual) },
  gen: { load: () => import('./genCasualStory').then((m) => m.genCasual) },
  ryoma: { load: () => import('./ryomaCasualStory').then((m) => m.ryomaCasual) },
  hojoki: { load: () => import('./hojokiCasualStory').then((m) => m.hojokiCasual) },
  oku: { load: () => import('./okuCasualStory').then((m) => m.okuCasual) },
  sangetsuki: { load: () => import('./sangetsukiCasualStory').then((m) => m.sangetsukiCasual) },
  koya: { load: () => import('./koyaCasualStory').then((m) => m.koyaCasual) },
  yami: { load: () => import('./yamiCasualStory').then((m) => m.yamiCasual) },
  noki: { load: () => import('./nokiCasualStory').then((m) => m.nokiCasual) },
  utsu: { load: () => import('./utsuCasualStory').then((m) => m.utsuCasual) },
  akatsuki: { load: () => import('./akatsukiCasualStory').then((m) => m.akatsukiCasual) },
  giketsu: { load: () => import('./giketsuCasualStory').then((m) => m.giketsuCasual) },
  onimomo: { load: () => import('./onimomoCasualStory').then((m) => m.onimomoCasual) },
  kokoro: { load: () => import('./kokoroCasualStory').then((m) => m.kokoroCasual) },
  biwa: { load: () => import('./biwaCasualStory').then((m) => m.biwaCasual) },
  shokikan: { load: () => import('./shokikanCasualStory').then((m) => m.shokikanCasual) },
  yokai: { load: () => import('./yokaiCasualStory').then((m) => m.yokaiCasual) },
  takibi: { load: () => import('./takibiCasualStory').then((m) => m.takibiCasual) },
  koto: { load: () => import('./kotoCasualStory').then((m) => m.kotoCasual) },
  yuki: { load: () => import('./yukiCasualStory').then((m) => m.yukiCasual) },
  ryutan: { load: () => import('./ryutanCasualStory').then((m) => m.ryutanCasual) },
  utayomi: { load: () => import('./utayomiCasualStory').then((m) => m.utayomiCasual) },
  rogoku: { load: () => import('./rogokuCasualStory').then((m) => m.rogokuCasual) },
  divinaCommedia: {
    load: () => import('./divinaCommediaCasualStory').then((m) => m.divinaCommediaCasual),
  },
  faust: { load: () => import('./faustCasualStory').then((m) => m.faustCasual) },
}
