#!/bin/sh
# 背表紙の画像を作る。books.ts に作品を足したら palette.json に色を足して実行する。
#   sh tools/spines/make.sh          … まだ画像のない作品だけ
#   sh tools/spines/make.sh all      … 全部作り直す（作品 id の指定も可）
# 必要なもの: Node の playwright、Python の numpy scipy pillow
set -e
cd "$(dirname "$0")/../.."
export SPINE_TMP="${SPINE_TMP:-$(mktemp -d)}"
for w in Bold Medium; do
  [ -f "$SPINE_TMP/S-$w.ttf" ] || curl -sfL -o "$SPINE_TMP/S-$w.ttf" "https://raw.githubusercontent.com/google/fonts/main/ofl/shipporimincho/ShipporiMincho-$w.ttf"
done
python3 - <<'P'
import re, json, os
s = open('src/data/books.ts').read()
s = s[s.index('const entries = ['):]
g = lambda b, k: (re.search(rf"^    {k}: '([^']*)'", b, re.M) or [0, ''])[1]
# 巻に分けた作品は、全体で1冊
json.dump([{'title': g(b, 'setTitle') or g(b, 'title'), **{k: g(b, k) for k in ('id', 'author', 'genre')}}
           for b in re.split(r'\n  \{\n', s)[1:] if not g(b, 'volumeOf')],
          open(os.environ['SPINE_TMP'] + '/books.json', 'w'), ensure_ascii=False)
P
node tools/spines/masks.cjs
python3 tools/spines/render.py "$@"
