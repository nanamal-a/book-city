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
  divinaCommedia: {
    load: () => import('./divinaCommediaCasualStory').then((m) => m.divinaCommediaCasual),
  },
  faust: {
    load: () => import('./faustCasualStory').then((m) => m.faustCasual),
    note: 'くだけた訳は、いまのところ第一部だけです。第二部はふつうの訳になります。',
  },
}
