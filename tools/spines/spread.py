# 本を選んだときのポップアップの地になる、開いた古書を焼く（背表紙と同じランプの光）
#   python3 tools/spines/spread.py   … 横長（wide）と、スマホ用（tall）の2枚
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates
from render import noise, fbm, cells, smooth, ROOT
S = 3  # 焼くときの倍率。書き出しは2倍

def spread(name, W, H, seed):
    # W,H は表示の大きさ（px）。cx=のど、m=表紙のはみ出し、th=ページの束の厚み、A=ページのふくらみ
    rng = np.random.default_rng(seed); w, h = W * S, H * S
    y, x = np.mgrid[:h, :w] / S
    m, fore, th, A = 7, 7, 13, 15
    cx = W / 2; half = cx - m - fore; side = np.sign(x - cx + 1e-6); d = np.abs(x - cx); t = d / half
    # ページの断面：のどから急に立ち上がり、外へゆるく下がる。左右で厚みを少し変える
    lift = np.where(side < 0, .94, 1.06)
    prof = lambda t: (1 - np.exp(-(t / .085) ** 1.15)) * (1 - .62 * t.clip(0, 1.2) ** 1.5)
    z = A * prof(t) * lift
    top = m + 5 + A * 1.02 - z * .92; bot = H - m - th - 4 - z * .55
    wob = lambda s, a: G(rng.standard_normal(w), s * S, mode='wrap') * a * np.sqrt(s * S) * 1.9
    top = top + wob(14, .22) + wob(2, .12); bot = bot + wob(14, .22) + wob(2, .12)
    ew = (G(rng.standard_normal((h, 2)), (12 * S, 0)) * np.sqrt(12 * S) * .9)[np.arange(h)]
    right = half + np.where(side < 0, ew[:, :1], ew[:, 1:]) * .5
    aa = lambda v: (v * S + .5).clip(0, 1)
    page = aa(y - top) * aa(bot - y) * aa(right - d)
    L = np.array([.50, -.52, .69]); L /= np.linalg.norm(L)
    warm = np.array([1.26, 1.0, .70])
    # 紙：地のむら、繊維、漉き目、縁の焼け、しみ
    big, mid = fbm(rng, h, w, 150), fbm(rng, h, w, 30)
    fib = noise(rng, h, w, .7, 5) * .5 + noise(rng, h, w, 5, .7) * .5 + noise(rng, h, w, 1.1) * .55
    wave = fbm(rng, h, w, 75) * 1.05 + noise(rng, h, w, 34, 120) * .5  # 紙の波うち
    e = np.minimum.reduce([(y - top), (bot - y), (right - d)]).clip(0)
    toned = np.exp(-e / (15 + 6 * mid.clip(-1.5, 1.5))) * .62 + np.exp(-e / 3.2) * .42 + np.exp(-e / 60) * .22
    paper = np.array([.62, .485, .295]) * np.exp(big * .055 + mid * .03 + fib * .028)[..., None]
    brown = np.array([.40, .245, .105]); q = (toned * (1 + .25 * mid)).clip(0, .85)[..., None] * .72; paper = paper * (1 - q) + brown * q
    fox = np.zeros((h, w))
    for _ in range(int(W * H / 2600)):
        fy, fx, fr = rng.uniform(0, H), rng.uniform(0, W), rng.uniform(.35, 1.5) ** 1.4
        fox = np.maximum(fox, np.exp(-(((x - fx) ** 2 + (y - fy) ** 2) / fr ** 2)) * rng.uniform(.06, .3))
    fox += .10 * smooth(1.35, 2.6, fbm(rng, h, w, 60)); paper = paper * (1 - fox[..., None]) + np.array([.42, .24, .09]) * fox[..., None]
    hz = z * S + wave * 2.1 + fib * .16
    gy, gx = np.gradient(hz); n = np.stack([-gx, -gy * .8, np.ones_like(hz)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    dif = (n @ L).clip(0) / L[2]
    ao = 1 - .80 * np.exp(-d / 5.0) - .42 * np.exp(-d / 30); ao = ao.clip(.05)
    lamp = .34 + .66 * np.exp(-(((x - W * .72) / (W * .62)) ** 2 + ((y - H * .10) / (H * .95)) ** 2))
    img = paper * (dif ** 1.7 * .92 + .08)[..., None] * (ao * lamp)[..., None]
    # 紙の束：下は小口が見え、外側は重なったページの縁が見える
    base = H - m - 3.5 + 0 * x
    v = ((y - bot) / (base - bot).clip(1)).clip(0, 1)
    jit = G(rng.standard_normal((h, w)), (0, 40)) * 5
    lay = noise(np.random.default_rng(seed + 1), 900, 1, 1.0, 0.01)[:, 0]
    ln = map_coordinates(lay, [((v * 17 + jit * .35) * 9 + 20).ravel()], order=1, mode='wrap').reshape(h, w)
    stack = aa(y - bot) * aa(base - y) * aa(half + 1.5 + v * 4.0 - d)
    sc = np.array([.44, .31, .165]) * np.exp(ln * .30 + noise(rng, h, w, 1, 9) * .06)[..., None] * (.66 - .30 * v)[..., None]
    sc *= (np.exp(-((y - bot) / 1.1).clip(0)) * -.45 + 1)[..., None] * (1 - .75 * np.exp(-d / 6))[..., None] * lamp[..., None]
    u = ((d - right) / fore).clip(0, 1); ftop = top + u * 4.5; fbot = base - .5
    ln2 = map_coordinates(lay, [((u * 9 + G(rng.standard_normal((h, w)), (50, 0)) * 3.2) * 7 + 300).ravel()], order=1, mode='wrap').reshape(h, w)
    fe = aa(d - right) * aa(half + fore * .84 - d + G(rng.standard_normal((h, 1)), (3, 0)) * .8) * aa(y - ftop) * aa(fbot - y)
    fc = np.array([.46, .33, .175]) * np.exp(ln2 * .26)[..., None] * (np.where(side > 0, .80, .46) - .22 * u)[..., None] * lamp[..., None]
    fc *= (1 - .5 * np.exp(-((d - right) / .9).clip(0)))[..., None]
    # 表紙の革
    c = cells(rng, h, w, 6.0); lh = c ** .6 * .9 + mid * .5
    r = np.minimum.reduce([x, W - x, y - 3, H - y]); cor = 5.0
    ddx, ddy = (cor - np.minimum(x, W - x)).clip(0), (cor - np.minimum(y - 3, H - y)).clip(0)
    cov = aa(r) * aa(cor - np.hypot(ddx, ddy)); lh = lh + smooth(0, 3.2, r) * 6
    gy, gx = np.gradient(lh); n = np.stack([-gx, -gy, np.ones_like(lh)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    hv = L + [0, 0, 1]; hv = hv / np.linalg.norm(hv)
    wear = smooth(.4, 2, noise(rng, h, w, 2) * .6 + np.exp(-r.clip(0) / 1.3) * 1.9)
    lc = (np.array([.036, .012, .006]) * (.55 + .45 * c)[..., None]) * (1 - wear[..., None] * .5) + np.array([.13, .058, .024]) * wear[..., None] * .5
    lc = lc * ((n @ L).clip(0) * 1.3 + .08)[..., None] + ((n @ hv).clip(0) ** 28 * .10)[..., None] * np.array([1, .76, .46])
    inner = np.maximum(page, np.maximum(stack, fe)); sh = G(inner, 3.2 * S); lc = lc * (1 - .62 * sh)[..., None] * lamp[..., None]
    out = lc
    for a, col in ((fe, fc), (stack, sc), (page, img)): out = out * (1 - a[..., None]) + col * a[..., None]
    out = out * warm * 1.34; Y = (out @ np.array([.3, .59, .11]))[..., None]; out = Y * np.array([1.06, .99, .86]) * .16 + out * .84
    out = (1 - np.exp(-out * 1.5)) * 1.02
    rgba = np.dstack([out.clip(0, 1) ** (1 / 2.2), cov]); im = Image.fromarray((rgba * 255).round().astype('uint8'), 'RGBA')
    im.resize((W * 2, H * 2), Image.LANCZOS).save(f'{ROOT}/public/images/{name}.webp', quality=78, method=6)

if __name__ == '__main__':
    spread('book-open', 680, 400, 11); spread('book-open-tall', 384, 388, 12)
