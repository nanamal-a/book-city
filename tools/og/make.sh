#!/bin/sh
# リンクを共有したときに出る絵（1200×630）を作る。背表紙を作ったあとに実行する。
#   sh tools/og/make.sh          … まだ絵のない作品だけ
#   sh tools/og/make.sh all      … 全部作り直す（作品 id の指定も可）
# 必要なもの: Python の pillow
set -e
cd "$(dirname "$0")/../.."
export FONT_TMP="${FONT_TMP:-$(mktemp -d)}"
[ -f "$FONT_TMP/Regular.ttf" ] || curl -sfL -o "$FONT_TMP/Regular.ttf" "https://raw.githubusercontent.com/google/fonts/main/ofl/shipporimincho/ShipporiMincho-Regular.ttf"
python3 tools/og/render.py "$@"
