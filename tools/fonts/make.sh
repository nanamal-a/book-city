#!/bin/sh
# トップ画面に出る字だけの明朝（Shippori Mincho、SIL OFL 1.1）を作る。books.ts に作品を足したら実行する。
# 入っていない字は Google Fonts の Shippori Mincho で出る。
#   必要なもの: Python の fonttools brotli
set -e
cd "$(dirname "$0")/../.."
export FONT_TMP="${FONT_TMP:-$(mktemp -d)}"
base=https://raw.githubusercontent.com/google/fonts/main/ofl/shipporimincho
[ -f "$FONT_TMP/Regular.ttf" ] || curl -sfL -o "$FONT_TMP/Regular.ttf" "$base/ShipporiMincho-Regular.ttf"
[ -f src/assets/ShipporiMincho-OFL.txt ] || curl -sfL -o src/assets/ShipporiMincho-OFL.txt "$base/OFL.txt"
python3 tools/fonts/subset.py
