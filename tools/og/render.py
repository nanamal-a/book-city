# 書斎の写真を暗くした上に、背表紙と、題名・著者・紹介を置く
import os
import re
import sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

OUT = 'public/images/og/'
W, H = 1200, 630
LEFT, RIGHT = 400, 1130  # 文字を置く幅


def font(size):
    return ImageFont.truetype(os.environ['FONT_TMP'] + '/Regular.ttf', size)


def wrap(draw, text, face, width):
    """区切りのよい所（・、の、と、括弧の前）を優先して、幅に収まるように折る"""
    lines, line = [], ''
    for part in re.findall(r'（[^）]*）|[^（]+?(?:[・、のと](?=.{2})|(?=（)|$)', text):
        if line and draw.textlength(line + part, face) > width:
            lines.append(line)
            line = ''
        line += part
        while draw.textlength(line, face) > width:
            n = next(n for n in range(len(line), 0, -1) if draw.textlength(line[:n], face) <= width)
            lines.append(line[:n])
            line = line[n:]
    return lines + [line]


def background():
    image = Image.open('public/images/hero-bg.webp').convert('RGB')
    image = image.resize((W, W * image.height // image.width)).crop((0, 20, W, 20 + H))
    return ImageEnhance.Brightness(image.filter(ImageFilter.GaussianBlur(5))).enhance(0.38)


def save(image, name):
    os.makedirs(OUT, exist_ok=True)
    image.save(OUT + name + '.jpg', quality=78, optimize=True, progressive=True)


def bake(book, base):
    image = base.copy()
    draw = ImageDraw.Draw(image)
    spine = Image.open(f"public/images/spines/{book['spine']}.webp").convert('RGBA')
    height = min(510, spine.height)
    spine = spine.resize((spine.width * height // spine.height, height), Image.LANCZOS)
    x, y = 235 - spine.width // 2, (H - height) // 2
    shadow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(shadow).rectangle((x + 8, y + 12, x + spine.width + 16, y + height + 14), fill=190)
    image.paste((0, 0, 0), mask=shadow.filter(ImageFilter.GaussianBlur(14)))
    image.paste(spine, (x, y), spine)

    size = 84
    while len(wrap(draw, book['title'], font(size), RIGHT - LEFT)) > 2:
        size -= 4
    rows = [(line, font(size), '#fef3c7', size * 1.35) for line in wrap(draw, book['title'], font(size), RIGHT - LEFT)]
    rows.append((book['author'], font(38), '#d9b56a', 96))
    rows += [(line, font(32), '#d8cfc0', 48) for line in wrap(draw, book['description'], font(32), RIGHT - LEFT)]
    top = (H - sum(row[3] for row in rows)) / 2 - 24
    for text, face, color, step in rows:
        draw.text((LEFT, top + step / 2), text, font=face, fill=color, anchor='lm')
        top += step
    draw.text((RIGHT, H - 52), 'Library', font=font(30), fill='#b8a27a', anchor='rm')
    save(image, book['id'])


def bake_top(base):
    image = ImageEnhance.Brightness(base).enhance(1.25)
    draw = ImageDraw.Draw(image)
    draw.text((W / 2, 265), 'Library', font=font(150), fill='#fef3c7', anchor='mm')
    draw.text((W / 2, 410), '一千年前の物語を、いまの言葉で。', font=font(38), fill='#e5cf9d', anchor='mm')
    save(image, '_top')


source = open('src/data/books.ts').read()
source = source[source.index('const entries = ['):source.index('] as const satisfies')]
field = lambda block, key: re.search(rf"^    {key}: '([^']*)'", block, re.M)[1]
books = [{k: field(b, k) for k in ('id', 'title', 'author', 'description')} for b in re.split(r'\n  \{\n', source)[1:]]
for book, block in zip(books, re.split(r'\n  \{\n', source)[1:]):
    # 続きものの巻は、まとめた本の背表紙を使う
    parent = re.search(r"^    volumeOf: '([^']*)'", block, re.M)
    book['spine'] = parent[1] if parent else book['id']
targets = set(sys.argv[1:])
base = background()
bake_top(base)
for book in books:
    if targets & {'all', book['id']} or not os.path.exists(OUT + book['id'] + '.jpg'):
        bake(book, base)
