import sys, os
import numpy as np
from PIL import Image
d = sys.argv[1]
def hsv(a):
    a = a.astype(np.float32) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(-1); mn = a.min(-1); c = mx - mn
    h = np.zeros_like(mx)
    m = c > 1e-6
    rr = m & (mx == r); gg = m & (mx == g) & ~rr; bb = m & ~rr & ~gg
    h[rr] = ((g - b)[rr] / c[rr]) % 6
    h[gg] = ((b - r)[gg] / c[gg]) + 2
    h[bb] = ((r - g)[bb] / c[bb]) + 4
    h *= 60
    s = np.where(mx > 0, c / np.maximum(mx, 1e-6), 0)
    return h, s, mx
rows = []
for n in range(741, 803):
    a = np.asarray(Image.open(os.path.join(d, f'f{n:04d}.png')).convert('RGB'))[500:1500]
    h, s, v = hsv(a)
    org = (h > 12) & (h < 32) & (s > 0.75) & (v > 0.6)          # orange coat + hat
    skin = (h > 15) & (h < 45) & (s < 0.35) & (s > 0.08) & (v > 0.8)  # pale face
    xs = np.nonzero(org.any(0))[0]
    u = min(1, (n - 741) / 30 / 2.0); sc = 0.6 - 0.22 * u
    exp = (sc / 0.6) ** 2
    rows.append((n, int(org.sum()), int(skin.sum()), xs.min() if len(xs) else -1, xs.max() if len(xs) else -1, exp))
o0 = rows[0][1]; s0 = rows[0][2]
for n, o, sk, x0, x1, exp in rows:
    print(f'f{n} orange={o:6d} ratio={o/o0:.2f} exp={exp:.2f} skin={sk:5d} sratio={sk/s0:.2f} x={x0}-{x1}')
