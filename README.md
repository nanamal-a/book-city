# Library - Book Reviews

古典文学を現代語訳で読み、感想を綴るサイト。ロビー（Library）→ 現代語訳 → 感想 → 次の一冊、の順に読めます。

## 収録作品

| 作品 | 著者 | 現代語訳 | 原文対訳 | 感想 |
|------|------|:---:|:---:|:---:|
| 人間失格 | 太宰治 | ○ | - | ○ |
| 舞姫 | 森鷗外 | ○ | - | ○ |
| 神曲 | ダンテ | ○ | - | ○ |
| Faust | ゲーテ | ○ | - | ○ |
| 方丈記 | 鴨長明 | ○ | ○ | - |
| 山月記 | 中島敦 | ○ | ○ | - |
| 竹取物語 | 作者不詳 | ○ | ○ | - |
| 土佐日記 | 紀貫之 | ○ | ○ | - |
| 十三夜 | 樋口一葉 | ○ | ○ | - |
| おくのほそ道 | 松尾芭蕉 | ○ | ○ | - |
| たけくらべ | 樋口一葉 | ○ | ○ | - |
| 雨月物語 | 上田秋成 | ○ | ○ | - |
| 幸福な王子 | ワイルド | ○ | ○ | - |
| 賢者の贈り物 | O・ヘンリー | ○ | ○ | - |
| 黒猫 | ポー | ○ | ○ | - |
| 変身 | カフカ | ○ | ○ | - |
| にごりえ | 樋口一葉 | ○ | ○ | - |
| 高野聖 | 泉鏡花 | ○ | ○ | - |
| クリスマス・キャロル | ディケンズ | ○ | ○ | - |
| ジキル博士とハイド氏 | スティーヴンソン | ○ | ○ | - |
| アッシャー家の崩壊 | ポー | ○ | ○ | - |
| 大つごもり | 樋口一葉 | ○ | ○ | - |
| 不思議の国のアリス | ルイス・キャロル | ○ | ○ | - |
| 五重塔 | 幸田露伴 | ○ | ○ | - |

## 作品の追加

1. `src/data/<作品>Story.ts` に本文を置く（型は `storyTypes.ts`）。対訳にする場合は `original` に原文を入れ、`content` と段落数をそろえる。底本は `source` に書く。
2. `src/data/books.ts` に書誌情報を足す。`genre` は `classic`（古文）/ `modern`（近代）/ `world`（海外）。感想ページがなければ `hasReview: false` にする。
3. `src/App.tsx` に `lazyStory` で `/<作品>/story` のルートを足す。

## 技術スタック

- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router
- vite-plugin-pwa（オフライン対応）
- Cloudflare Workers（静的アセット配信）

## セットアップ

```bash
# 依存関係のインストール
npm install

# 開発サーバー起動
npm run dev

# 本番ビルド
npm run build

# ビルド結果のプレビュー
npm run preview
```

## デプロイ

```bash
npm run build
npx wrangler deploy
```

## プロジェクト構成

```
src/
├── App.tsx       # ルーティング
├── components/   # 共通コンポーネント（ChapterBody が本文の描画）
├── pages/        # ロビー、本文リーダー（StoryReader）、感想ページ
├── data/         # 書誌情報（books.ts）と本文（*Story.ts）
└── utils/        # しおり、読書設定、本文の遅延読み込み
```

## 使用フォント

Google Fontsから読み込み：
- Shippori Mincho（しっぽり明朝）
- Noto Serif JP

## カスタムカラー

| 名前 | HEX | 用途 |
|------|-----|------|
| ink | #1a1a2e | メインテキスト |
| paper | #f5f0e8 | 背景色 |
| anger | #c41e3a | 怒りゲージ |
| sorrow | #1e3a5f | 哀しみゲージ |
| gold | #b8860b | アクセント |
