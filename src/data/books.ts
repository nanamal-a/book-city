export type Genre = 'classic' | 'modern' | 'world'

export const GENRE_LABELS: Record<Genre, string> = {
  classic: '古文',
  modern: '近代',
  world: '海外',
}

export interface Book {
  id: string
  number: string
  title: string
  subtitle?: string
  author: string
  year: string
  // year が西暦の数字で始まらないときの並び替え用
  sortYear?: number
  description: string
  genre: Genre
  path: string
  implemented: boolean
  // 本文リーダーがあるか（著作権が有効な作品は感想のみで false になる想定）
  hasStory: boolean
  // 感想ページがあるか（現代語訳だけ先に公開する作品は false）
  hasReview: boolean
  reading: {
    title: { hiragana: string; romaji: string }
    author: { hiragana: string; romaji: string }
    subtitle?: { hiragana: string; romaji: string }
  }
}

export const books: Book[] = [
  {
    id: 'ningenShikkaku',
    number: '01',
    title: '人間失格',
    author: '太宰治',
    year: '1948',
    description: '人間の弱さと、それでも生きること',
    genre: 'modern',
    path: '/ningen-shikkaku',
    implemented: true,
    hasStory: true,
    hasReview: true,
    reading: {
      title: { hiragana: 'にんげんしっかく', romaji: 'ningenshikkaku' },
      author: { hiragana: 'だざいおさむ', romaji: 'dazaiosamu' },
    },
  },
  {
    id: 'maihime',
    number: '02',
    title: '舞姫',
    author: '森鷗外',
    year: '1890',
    description: '異国の地で出会った、切ない恋の物語',
    genre: 'modern',
    path: '/maihime',
    implemented: true,
    hasStory: true,
    hasReview: true,
    reading: {
      title: { hiragana: 'まいひめ', romaji: 'maihime' },
      author: { hiragana: 'もりおうがい', romaji: 'moriougai' },
    },
  },
  {
    id: 'divinaCommedia',
    number: '03',
    title: '神曲',
    subtitle: 'La Divina Commedia',
    author: 'Dante',
    year: '1320',
    description: '地獄から天国へ、魂の旅路',
    genre: 'world',
    path: '/divina-commedia',
    implemented: true,
    hasStory: true,
    hasReview: true,
    reading: {
      title: { hiragana: 'しんきょく', romaji: 'shinkyoku' },
      author: { hiragana: 'だんて', romaji: 'dante' },
      subtitle: { hiragana: 'らでぃびなこめでぃあ', romaji: 'ladivinacommedia' },
    },
  },
  {
    id: 'faust',
    number: '04',
    title: 'Faust',
    author: 'Goethe',
    year: '1808',
    description: '知識を求め、悪魔と契約した男',
    genre: 'world',
    path: '/faust',
    implemented: true,
    hasStory: true,
    hasReview: true,
    reading: {
      title: { hiragana: 'ふぁうすと', romaji: 'faust' },
      author: { hiragana: 'げーて', romaji: 'goethe' },
    },
  },
  {
    id: 'hojoki',
    number: '05',
    title: '方丈記',
    author: '鴨長明',
    year: '1212',
    description: '災厄の世を離れ、小さな庵に暮らす',
    genre: 'classic',
    path: '/hojoki',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'ほうじょうき', romaji: 'houjouki' },
      author: { hiragana: 'かものちょうめい', romaji: 'kamonochoumei' },
    },
  },
  {
    id: 'sangetsuki',
    number: '06',
    title: '山月記',
    author: '中島敦',
    year: '1942',
    description: '虎になった詩人と、旧友との再会',
    genre: 'modern',
    path: '/sangetsuki',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'さんげつき', romaji: 'sangetsuki' },
      author: { hiragana: 'なかじまあつし', romaji: 'nakajimaatsushi' },
    },
  },
  {
    id: 'taketori',
    number: '07',
    title: '竹取物語',
    author: '作者不詳',
    year: '9世紀末頃',
    sortYear: 890,
    description: '月から来た姫と、残された人々',
    genre: 'classic',
    path: '/taketori',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'たけとりものがたり', romaji: 'taketorimonogatari' },
      author: { hiragana: 'さくしゃふしょう', romaji: 'sakushafushou' },
    },
  },
  {
    id: 'tosa',
    number: '08',
    title: '土佐日記',
    author: '紀貫之',
    year: '935頃',
    sortYear: 935,
    description: '女のふりで書いた、船の旅日記',
    genre: 'classic',
    path: '/tosa',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'とさにっき', romaji: 'tosanikki' },
      author: { hiragana: 'きのつらゆき', romaji: 'kinotsurayuki' },
    },
  },
  {
    id: 'jusanya',
    number: '09',
    title: '十三夜',
    author: '樋口一葉',
    year: '1895',
    description: '月の夜、離縁を願って帰った娘',
    genre: 'modern',
    path: '/jusanya',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'じゅうさんや', romaji: 'juusanya' },
      author: { hiragana: 'ひぐちいちよう', romaji: 'higuchiichiyou' },
    },
  },
  {
    id: 'oku',
    number: '10',
    title: 'おくのほそ道',
    author: '松尾芭蕉',
    year: '1702',
    description: '百五十日、句を詠みながら北へ',
    genre: 'classic',
    path: '/oku',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'おくのほそみち', romaji: 'okunohosomichi' },
      author: { hiragana: 'まつおばしょう', romaji: 'matsuobashou' },
    },
  },
  {
    id: 'takekurabe',
    number: '11',
    title: 'たけくらべ',
    author: '樋口一葉',
    year: '1895',
    description: '吉原のそばで育つ、子どもたちの恋',
    genre: 'modern',
    path: '/takekurabe',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'たけくらべ', romaji: 'takekurabe' },
      author: { hiragana: 'ひぐちいちよう', romaji: 'higuchiichiyou' },
    },
  },
  {
    id: 'ugetsu',
    number: '12',
    title: '雨月物語',
    author: '上田秋成',
    year: '1776',
    description: '死者と魔性が訪れる、九つの怪談',
    genre: 'classic',
    path: '/ugetsu',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'うげつものがたり', romaji: 'ugetsumonogatari' },
      author: { hiragana: 'うえだあきなり', romaji: 'uedaakinari' },
    },
  },
  {
    id: 'kofuku',
    number: '13',
    title: '幸福な王子',
    author: 'ワイルド',
    year: '1888',
    description: '金の像とツバメの、小さな贈り物',
    genre: 'world',
    path: '/kofuku',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'こうふくなおうじ', romaji: 'koufukunaouji' },
      author: { hiragana: 'おすかーわいるど', romaji: 'osukaawairudo' },
    },
  },
  {
    id: 'kenja',
    number: '14',
    title: '賢者の贈り物',
    author: 'O・ヘンリー',
    year: '1905',
    description: '貧しい夫婦の、クリスマスの前夜',
    genre: 'world',
    path: '/kenja',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'けんじゃのおくりもの', romaji: 'kenjanookurimono' },
      author: { hiragana: 'おーへんりー', romaji: 'oohenrii' },
    },
  },
  {
    id: 'kuroneko',
    number: '15',
    title: '黒猫',
    author: 'ポー',
    year: '1843',
    description: '愛した猫を手にかけた男の告白',
    genre: 'world',
    path: '/kuroneko',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'くろねこ', romaji: 'kuroneko' },
      author: { hiragana: 'えどがーあらんぽー', romaji: 'edogaaaranpoo' },
    },
  },
  {
    id: 'henshin',
    number: '16',
    title: '変身',
    author: 'カフカ',
    year: '1915',
    description: 'ある朝、虫になっていた男と家族',
    genre: 'world',
    path: '/henshin',
    implemented: true,
    hasStory: true,
    hasReview: false,
    reading: {
      title: { hiragana: 'へんしん', romaji: 'henshin' },
      author: { hiragana: 'ふらんつかふか', romaji: 'furantsukafuka' },
    },
  },
]
