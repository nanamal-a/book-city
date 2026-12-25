# 版下＋素材の凹凸に、ランプの光を当てて背表紙を焼く
import numpy as np,json,sys,zlib,os,re
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import gaussian_filter as G
from scipy.spatial import cKDTree
S=4
T0=os.environ['SPINE_TMP']; HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=HERE+'/../..'
def noise(rng,h,w,s,sy=None): 
    n=G(rng.standard_normal((h,w)),(sy or s,s),mode='wrap'); return (n-n.mean())/n.std()
def fbm(rng,h,w,s): return sum(noise(rng,h,w,s/2**k)*.55**k for k in range(4))/1.6
def cells(rng,h,w,d):
    p=np.stack([rng.uniform(-9,h+9,int((h+18)*(w+18)/d**2)),rng.uniform(-9,w+9,int((h+18)*(w+18)/d**2))],1)
    y,x=np.mgrid[:h,:w]; q=cKDTree(p).query(np.stack([y.ravel(),x.ravel()],1),k=2)[0]; return ((q[:,1]-q[:,0])/d).reshape(h,w).clip(0,.6)/.6
def hexc(c): return np.array([int(c[i:i+2],16)/255 for i in(1,3,5)])**2.2
def smooth(a,b,x): t=((x-a)/(b-a)).clip(0,1); return t*t*(3-2*t)
def render(L,color,label):
    rng=np.random.default_rng(zlib.crc32(L['id'].encode())); m=np.asarray(Image.open(f"{T0}/m_{L['id']}.png").convert('RGB')).astype(float)/255; h,w,_=m.shape
    y,x=np.mgrid[:h,:w].astype(float); u=(x+.5)/w*2-1; g=L['genre']
    gold,lab,ink=m[...,0],m[...,1],m[...,2]
    # 背の丸み
    r={'world':.93,'modern':.80,'classic':.72}[g]; H=np.sqrt(1-(u*r)**2)*w*.36
    big=fbm(rng,h,w,w*.35); mid=fbm(rng,h,w,9)
    if g=='world':
        c=cells(rng,h,w,6.5); grain=c**.6*1.0+noise(rng,h,w,1.2)*.12
        band=sum(np.exp(-((y/S-b)/1.75)**4) for b in L['bands']); H=H+band*7+grain*.75+mid*.5
    else:
        a,b=(2.6,2.6) if g=='modern' else (3.6,3.6)
        jx=G(rng.standard_normal((h,w)),(26,1))*9; jy=G(rng.standard_normal((h,w)),(1,26))*9
        X=np.sin(2*np.pi*x/a/1.6+jx); Y=np.sin(2*np.pi*y/b/1.6+jy); c=(np.maximum(X,Y)+1)/2; grain=c+noise(rng,h,w,.9)*.18
        band=np.zeros((h,w)); H=H+grain*(.62 if g=='modern' else .85)+mid*.35
    ls=lab>.4; lf=G(ls.astype(float),1.2)
    if L['label'] is not None:
        sm=G(H,3); H=H*(1-lf*.8)+sm*lf*.8+lf*(1.6 if g=='classic' else 1.0)+lf*noise(rng,h,w,1.6)*.16
    stamp=G(gold,.8); H=H-stamp*1.5
    gy,gx=np.gradient(H); n=np.stack([-gx,-gy,np.ones_like(H)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    # 光：右上のランプ（暖色）と、棚の奥からの弱い返り
    l=np.array([.42,-.55,.72]); l/=np.linalg.norm(l); d=(n@l).clip(0); l2=np.array([-.75,-.1,.6]); l2/=np.linalg.norm(l2); d2=(n@l2).clip(0)
    hv=l+np.array([0,0,1]); hv/=np.linalg.norm(hv); sp=(n@hv).clip(0)
    # 地の色（むら・手ずれ・汚れ）
    base=hexc(color); alb=base[None,None]*np.exp(big*.26+mid*.05)[...,None]
    if g=='world': alb=alb*(.62+.38*c)[...,None]
    else: alb=alb*(.66+.34*c)[...,None]
    raw=np.array([.30,.16,.07]) if g=='world' else base*2.2+.03
    edge=np.minimum(y,h-1-y)/S; ex=(1-abs(u))*w/2/S
    fine=noise(rng,h,w,1.6)*.5+noise(rng,h,w,4)*.45
    wear=smooth(.75,2.1,fine+mid*.25+band*1.25+np.exp(-edge/2.2)*1.9+np.exp(-ex/1.5)*.9-.25)
    k={'world':.55,'modern':.40,'classic':.36}[g]; alb=alb*(1-(wear*k*(1-ls))[...,None])+raw*(wear*k*(1-ls))[...,None]
    if L['label'] is not None:
        if g=='world': lc=hexc(label)*np.exp(mid*.12+big*.10)[...,None]*(.8+.2*c)[...,None]
        else:
            fib=noise(rng,h,w,.8,7)*.035+noise(rng,h,w,7,.8)*.035; lc=np.array([.44,.335,.19])*np.exp(big*.09+fib)[...,None]
            e=np.minimum.reduce([y/S-L['label'][1],L['label'][1]+L['label'][3]-y/S,x/S-L['label'][0],L['label'][0]+L['label'][2]-x/S]); lc=lc*(1-.38*np.exp(-e.clip(0)/1.8)*(.7+.4*mid.clip(-1,1)))[...,None]
        q=smooth(.3,.7,lab)[...,None]; alb=alb*(1-q)+lc*q
    if g=='classic':
        t=(ink*(.985-.18*smooth(.6,1.8,noise(rng,h,w,1.3))))[...,None]; alb=alb*(1-t)+np.array([.018,.013,.01])*t
    ao=1-.9*np.exp(-ex/ (5.0 if g=='world' else 4.2)); ao=ao*(1-.35*G(np.clip(G(H,5)-H,0,None),1.2).clip(0,1))
    fall=.50+.62*np.exp(-((y/h-.27)/.40)**2)
    dif=(d*1.15+d2*.16+.09)*ao*fall
    img=alb*dif[...,None]*np.array([1.32,1.0,.68])*1.55
    gl={'world':.20,'modern':.035,'classic':.012}[g]; img+=(sp**(34 if g=='world' else 12)*gl*(.5+.5*c)*ao*fall)[...,None]*np.array([1,.76,.46])*(1-ls*.4)[...,None]
    # 箔：地の粒でかすれ、向きで光る
    loss=smooth(.75,1.75,noise(rng,h,w,2.0)*.55+noise(rng,h,w,9)*.6+(1-c)*.55+wear*.35)
    a=(gold*(1-.80*loss))[...,None]; sheen=.36+.95*sp**7+.35*d+.10*noise(rng,h,w,3)
    gc=np.array([1.12,.60,.15])*(sheen*ao*fall*1.05)[...,None]; img=img*(1-a)+gc*a
    # 角を丸めた輪郭
    cap=(2.2 if g=='world' else 1.0)*S; top=cap*abs(u)**3; al=smooth(0,2,y-top)*smooth(0,2,h-1-y+1.5)
    img=img*(smooth(0,5*S*.5,y-top)*.45+.55)[...,None]
    Y=(img@np.array([.3,.59,.11]))[...,None]; img=Y*np.array([1.10,.98,.80])*.26+img*.74; img=1-np.exp(-img*1.12)
    img=(img.clip(0,1)**(1/2.2)); out=np.dstack([img,al]); im=Image.fromarray((out*255).round().astype('uint8'),'RGBA')
    return im.resize((round(L['w']*3),round(L['h']*3)),Image.LANCZOS)
def wood(name,h,w,shade):
    # 棚の木。横に流れる木目（左右はつながる）
    rng=np.random.default_rng(3); y=np.mgrid[:h,:w][0]/h
    ring=np.sin(2*np.pi*(y*5+noise(rng,h,w,70,7)*0+noise(rng,h,w,160,9)*.55)); fib=noise(rng,h,w,46,.8); pore=smooth(1.2,2.2,noise(rng,h,w,20,.7))
    v=np.exp(ring*.16+fib*.13+noise(rng,h,w,90,30)*.16)*(1-.4*pore); img=v[...,None]*np.array([.150,.066,.026])*shade(y)[...,None]
    Image.fromarray(((1-np.exp(-img*1.6)).clip(0,1)**(1/2.2)*255).round().astype('uint8')).save(f'{ROOT}/public/images/spines/{name}.webp',quality=80,method=6)
def bake(L,c,D): render(L,c[0],c[1] if len(c)>1 else None).save(D+L['id']+'.webp',quality=80,method=6)
if __name__=='__main__':
    P=json.load(open(HERE+'/palette.json')); Ls=json.load(open(T0+'/layout.json')); D=ROOT+'/public/images/spines/'
    todo=[L for L in Ls if not os.path.exists(D+L['id']+'.webp') or {'all',L['id']}&set(sys.argv[1:])]
    with ProcessPoolExecutor() as ex: list(ex.map(bake,todo,[P[L['id']] for L in todo],[D]*len(todo)))
    # 棚板の小口（上に光の縁、下に繰形の影）と、奥の板
    wood('_board',66,1200,lambda y:.42*(.85+1.5*np.exp(-(y/.07)**2)-.55*np.exp(-((y-.62)/.05)**2)+.35*np.exp(-((y-.72)/.05)**2)-.45*smooth(.8,1,y)))
    wood('_back',600,1200,lambda y:.20+0*y)
    o='// tools/spines が書き出す。手で直さない\nimport type { BookId } from \'./books\'\n\n// 背表紙の画像の表示寸法（px）\nexport const spineSizes: Record<BookId, readonly [width: number, height: number]> = {\n'+''.join(f"  {L['id']}: [{L['w']}, {L['h']}],\n" for L in Ls)+'}\n'
    open(ROOT+'/src/data/spines.ts','w').write(o)
