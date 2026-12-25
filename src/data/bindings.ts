// ロビーの本棚に並べる背表紙の装丁。色と紋様（24×24 の線画）を作品ごとに決める。
// 綴じ方はジャンルで変える（古文＝和綴じ、近代＝布張り、海外＝革装）。
export interface Binding {
  color: string
  emblem: string // SVG の path（円も path で書く）
}

// 未登録の作品にも棚で使える装丁を返す
const FALLBACK: Binding = { color: '#3a3026', emblem: 'M12 3l9 9-9 9-9-9z' }

const bindings: Record<string, Binding> = {
  taketori: { color: '#2f4a3a', emblem: 'M9 22V2M9 8h0M9 15h0M15 22V6M7 8h4M7 15h4M13 12h4M17 5q4-2 5 1' },
  tosa: { color: '#27455c', emblem: 'M3 14h18l-3 5H6zM12 14V3l6 8h-6' },
  hojoki: { color: '#5a4a3a', emblem: 'M3 11 12 4l9 7M6 10v10h12V10M10 20v-6h4v6' },
  oku: { color: '#6a5426', emblem: 'M3 14Q12 0 21 14zM12 14v8M8 14v0' },
  ugetsu: { color: '#3a3550', emblem: 'M17 4a9 9 0 1 0 3 13A8 8 0 0 1 17 4z' },
  maihime: { color: '#4a2030', emblem: 'M12 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM12 9l-6 12h12zM5 12l7-1 7-4' },
  furyu: { color: '#4b3a20', emblem: 'M12 4q5 6 0 14q-5-8 0-14zM12 18Q3 18 3 9q6 1 9 9q3-8 9-9q0 9-9 9z' },
  goju: { color: '#5b231a', emblem: 'M12 1v4M5 8q7-1 7-3q0 2 7 3zM4 13q8-1 8-4q0 3 8 4zM3 18q9-1 9-4q0 3 9 4zM8 18v4h8v-4' },
  otsu: { color: '#262a48', emblem: 'M12 3v3M6 20q0-14 6-14t6 14zM4 20h16M12 20v2' },
  jusanya: { color: '#1f3550', emblem: 'M6.5 9a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0M3 22q4-9 5-13M7 22q2-6 6-8' },
  takekurabe: { color: '#6b2a3a', emblem: 'M9.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M12 9.5q-4-5 0-8q4 3 0 8M14.2 10.8q2-6 6.8-4q-.5 5-6.8 4M14.2 13.2q6-1 6.8 4q-4.8 2-6.8-4M12 14.5q4 5 0 8q-4-3 0-8M9.8 13.2q-2 6-6.8 4q.5-5 6.8-4M9.8 10.8q-6 1-6.8-4q4.8-2 6.8 4' },
  nigorie: { color: '#3a4a44', emblem: 'M3 8q3-4 6 0t6 0t6 0M3 13q3-4 6 0t6 0t6 0M3 18q3-4 6 0t6 0t6 0' },
  koya: { color: '#2d4634', emblem: 'M1 20 8 7l4 6 4-8 7 15zM8 20q3-3 1-7' },
  sangetsuki: { color: '#6a4418', emblem: 'M13.5 6a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0M2 21 9 9l5 7 3-4 5 9z' },
  ningenShikkaku: { color: '#2a2a2c', emblem: 'M5 3h14v18H5zM9 9h0M8 9h2M14 9h2M9 16q3-3 6 0' },
  divinaCommedia: { color: '#5a1c14', emblem: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M5.5 12a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0' },
  faust: { color: '#1f3a2e', emblem: 'M12 1l3 7.5 8 .5-6 5 2 8-7-4.5L5 22l2-8-6-5 8-.5z' },
  usher: { color: '#33363f', emblem: 'M4 22V6h3v3h3V6h4v3h3V6h3v16zM13 9l-2 5 2 3-2 5' },
  morgue: { color: '#3b2418', emblem: 'M7.5 6.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0M12 11v11M12 16h4M12 20h5' },
  carol: { color: '#2a4a2c', emblem: 'M12 3v3M6 18q1-3 1-6a5 5 0 0 1 10 0q0 3 1 6zM10 18a2 2 0 0 0 4 0' },
  kuroneko: { color: '#1c1a1c', emblem: 'M5 10 4 3l5 3h6l5-3-1 7q1 9-7 11q-8-2-7-11zM9 12h1M14 12h1' },
  alice: { color: '#23486a', emblem: 'M9 11Q6 2 8 2q3 0 3 8M13 10q0-8 3-8q2 0-1 9M12 10a6 6 0 1 1 0 12 6 6 0 0 1 0-12z' },
  kagami: { color: '#4a2a5a', emblem: 'M12 2a6 8 0 1 1 0 16 6 8 0 0 1 0-16zM12 18v4M8 22h8M10 6l-1 4' },
  jekyll: { color: '#46301c', emblem: 'M8 2h8M10 2v7L4 20h16L14 9V2M7 15h10' },
  kofuku: { color: '#1d4a55', emblem: 'M2 9q6-3 10 3q4-6 10-3q-6 1-8 7l2 6-4-4-4 4 2-6Q8 10 2 9z' },
  kenja: { color: '#6a2a24', emblem: 'M3 9h18v12H3zM12 9v12M12 9Q5 9 6 4q4-1 6 5q2-6 6-5q1 5-6 5' },
  henshin: { color: '#3c4420', emblem: 'M12 5a5 7 0 1 1 0 15 5 7 0 0 1 0-15zM12 5v15M7 9 3 6M7 13H2M8 17l-4 4M17 9l4-3M17 13h5M16 17l4 4M10 5 8 1M14 5l2-4' },
  ino: { color: '#4a3a20', emblem: 'M4 4h16v8H4zM8 4v8M16 4v8M12 12v10' },
  ryoma: { color: '#23405a', emblem: 'M3 6h18v12H3zM3 6l9 7 9-7' },
  taki: { color: '#2f4450', emblem: 'M4 3h16M7 3v13M12 3v15M17 3v13M3 20q3-3 6 0t6 0t6 0' },
  uta: { color: '#2a5560', emblem: 'M3 14a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M13.5 7a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0M6 13q.5-3 3-3' },
}

export function getBinding(bookId: string): Binding {
  return bindings[bookId] ?? FALLBACK
}
