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
  maihime: { load: () => import('./maihimeCasualStory').then((m) => m.maihimeCasual) },
  takekurabe: { load: () => import('./takekurabeCasualStory').then((m) => m.takekurabeCasual) },
  divinaCommedia: {
    load: () => import('./divinaCommediaCasualStory').then((m) => m.divinaCommediaCasual),
    note: 'くだけた訳は、いまのところ地獄篇と煉獄篇だけです。天国篇はふつうの訳になります。',
  },
}
