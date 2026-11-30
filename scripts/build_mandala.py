"""Recorta a Mandala RF Group (já com fundo transparente) e extrai os ícones simplificados de cada fatia."""
import sys, math, json
import numpy as np
from PIL import Image

src, outdir = sys.argv[1], sys.argv[2]
img = Image.open(src).convert("RGBA")
arr = np.asarray(img).astype(float)
A = arr[..., 3]
ys, xs = np.nonzero(A > 128)
cx = (xs.min() + xs.max() + 1) / 2
cy = (ys.min() + ys.max() + 1) / 2
R = ((xs.max() - xs.min() + 1) + (ys.max() - ys.min() + 1)) / 4
print("center", cx, cy, "R", R)
rgb = arr[..., :3]
white_d = np.sqrt(((255 - rgb) ** 2).sum(-1))

# raio interno (disco branco)
rin = []
for a in np.linspace(0, 2 * math.pi, 180, endpoint=False):
    for rr in np.arange(200, R, 0.25):
        x = cx + rr * math.cos(a); y = cy + rr * math.sin(a)
        if white_d[int(y), int(x)] > 120:
            rin.append(rr); break
rin = float(np.median(rin))
print("r_in", rin)

# fronteiras das fatias: amostra no raio médio, perto da borda externa (longe dos ícones)
rm = R - 18
samples = []
for deg in np.arange(-180, 180, 0.1):
    a = math.radians(deg)
    x = cx + rm * math.cos(a); y = cy + rm * math.sin(a)
    samples.append((deg, rgb[int(y), int(x)]))
SEG = {  # cor de referência aproximada por fatia (amostrada no meio de cada uma)
}
mids = {"advogados": -54, "imoveis": 18, "eco": 90, "academy": 162, "valley": -126}
for k, d in mids.items():
    a = math.radians(d)
    pts = []
    for rr in np.arange(rin + 15, R - 10, 3):
        for dd in (-20, -12, 12, 20):
            aa = math.radians(d + dd)
            pts.append(rgb[int(cy + rr * math.sin(aa)), int(cx + rr * math.cos(aa))])
    pts = np.array(pts)
    SEG[k] = np.median(pts, axis=0)
print({k: "#%02x%02x%02x" % tuple(int(round(c)) for c in v) for k, v in SEG.items()})
keys = list(SEG)
cols = np.array([SEG[k] for k in keys])
lab = []
for deg, c in samples:
    lab.append(keys[int(np.argmin(((cols - c) ** 2).sum(-1)))])
bounds = []
for i in range(1, len(lab)):
    if lab[i] != lab[i - 1]:
        bounds.append((round(samples[i][0] - 0.05, 2), lab[i - 1], lab[i]))
print("bounds", bounds)

# ---------- recorte da mandala ----------
pad = 2
half = R + pad
box = (int(round(cx - half)), int(round(cy - half)), int(round(cx + half)), int(round(cy + half)))
crop = img.crop(box)
S = 1000
scale = S / crop.width
mand = crop.resize((S, S), Image.LANCZOS)
mand.save(f"{outdir}/rf-mandala.webp", "WEBP", quality=92, method=6)
geo = {
    "size": S,
    "cx": round((cx - box[0]) * scale, 2),
    "cy": round((cy - box[1]) * scale, 2),
    "r_out": round(R * scale, 2),
    "r_in": round(rin * scale, 2),
    "bounds": bounds,
    "colors": {k: "#%02x%02x%02x" % tuple(int(round(c)) for c in v) for k, v in SEG.items()},
}
print(json.dumps(geo, indent=1))
json.dump(geo, open(f"{outdir}/geo.json", "w"), indent=1)

# ---------- ícones simplificados ----------
def ang(deg):
    return (deg + 360) % 360

bdeg = sorted(ang(b[0]) for b in bounds)
H, W = A.shape
yy, xx = np.mgrid[0:H, 0:W]
rr = np.hypot(xx - cx, yy - cy)
th = (np.degrees(np.arctan2(yy - cy, xx - cx)) + 360) % 360
for k, d in mids.items():
    dm = ang(d)
    # fatia: ±36° em torno do meio, com margem
    diff = (th - dm + 540) % 360 - 180
    m = (np.abs(diff) < 33) & (rr > rin + 8) & (rr < R - 8)
    seg = SEG[k]
    dist = np.sqrt(((rgb - seg) ** 2).sum(-1))
    icon = m & (dist > 60)
    ys2, xs2 = np.nonzero(icon)
    x0, x1, y0, y1 = xs2.min(), xs2.max(), ys2.min(), ys2.max()
    # cor do ícone = pixels mais distantes do fundo
    far = dist[icon] >= np.percentile(dist[icon], 70)
    ink = np.median(rgb[icon][far], axis=0)
    full = np.sqrt(((ink - seg) ** 2).sum())
    p = 6
    X0, Y0, X1, Y1 = x0 - p, y0 - p, x1 + p + 1, y1 + p + 1
    sub = dist[Y0:Y1, X0:X1]
    msk = m[Y0:Y1, X0:X1]
    t0 = 14.0
    alpha = np.clip((sub - t0) / (full - t0), 0, 1) * msk
    out = np.zeros(sub.shape + (4,), np.uint8)
    out[..., :3] = ink.round().astype(np.uint8)
    out[..., 3] = (alpha * 255).round().astype(np.uint8)
    im = Image.fromarray(out, "RGBA")
    # quadrado, ícone centralizado
    side = max(im.size)
    sq = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    sq.save(f"{outdir}/icon-{k}.png", optimize=True)
    print(k, "bbox", (x0, y0, x1, y1), "size", im.size, "ink", ink.round(), "seg", seg.round())


# --- Logos brancos (versões transparentes do manual) ---
# Ver scripts/build_group_logos.py
