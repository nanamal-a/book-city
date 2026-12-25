import os,re,sys
from fontTools import subset
from fontTools.ttLib import TTFont
FILES=['src/data/books.ts','src/pages/Library.tsx','src/components/BookSpread.tsx','src/components/BookSpine.tsx','src/components/Shelf.tsx','src/components/BookItem.tsx','src/components/BookFacts.tsx','src/utils/minutes.ts']
OUT='src/assets/library-mincho.woff2'
def wanted():
    s=''.join(re.sub(r'(?m)^\s*(//|\{/\*).*$','',open(f).read()) for f in FILES)
    return {ord(c) for c in s if ord(c)>=0x20}|set(range(0x20,0x7f))|set(range(0x3041,0x3097))|set(range(0x30a1,0x30fd))|{0x3000,0x3001,0x3002}
def covered(css): 
    r=set()
    for a,b in re.findall(r'U\+([0-9A-F]+)(?:-([0-9A-F]+))?',css): r|=set(range(int(a,16),int(b or a,16)+1))
    return r
if __name__=='__main__':
    f=TTFont(os.environ['FONT_TMP']+'/Regular.ttf'); have=set(f.getBestCmap()); w=wanted(); miss=w-have
    if miss: print('書体に無い字:',''.join(map(chr,sorted(miss))))
    w&=have; o=subset.Options(); o.flavor='woff2'; o.layout_features=['*']; o.hinting=False
    s=subset.Subsetter(o); s.populate(unicodes=w); s.subset(f); f.flavor='woff2'; f.save(OUT)
    L=sorted(w); R=[]
    for c in L:
        if R and R[-1][1]==c-1: R[-1][1]=c
        else: R.append([c,c])
    rng=', '.join(f'U+{a:X}' if a==b else f'U+{a:X}-{b:X}' for a,b in R)
    open('src/assets/library-mincho.css','w').write("/* tools/fonts/make.sh が書き出す。手で直さない */\n@font-face {\n  font-family: 'Library Mincho';\n  src: url('./library-mincho.woff2') format('woff2');\n  font-weight: 400;\n  font-display: swap;\n  unicode-range: "+rng+";\n}\n")
    print(len(w),'字',os.path.getsize(OUT)//1024,'KB')
