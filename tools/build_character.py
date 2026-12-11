"""Prepare the eye-tracking portrait layers from one 16:9 image.

Usage: python3 build_character.py <image> <out_dir>
Writes base.webp (eye whites only), lids.png (image with eye openings cut out),
irisL.png / irisR.png (iris sprites) and meta.json (geometry for characterMeta.ts).
Eye polygons / iris centres below are in 1920x1080 pixel space; adjust them for a new image.
"""
import sys, json, os
import cv2, numpy as np

W, H = 1920, 1080
EYES = {
    'L': dict(c=(816, 383), r=19, poly=[(773,380),(780,372),(792,365.6),(806,363),(820,363),(832,367),(840,374),(847,386),(851,397.6),(840,396),(826,397.6),(812,398),(800,397),(788,393),(779,386)]),
    'R': dict(c=(996, 393), r=20, poly=[(948,401),(958,392),(970,385),(982,381),(996,379),(1010,379.6),(1022,382.4),(1031,390),(1032,399),(1022,404.4),(1010,407),(996,408),(982,407),(968,405),(956,403)]),
}

src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
img = cv2.imread(src, cv2.IMREAD_COLOR)
img = cv2.resize(img, (W, H), interpolation=cv2.INTER_LANCZOS4)

SS = 4  # sub-pixel polygon drawing
def poly_mask(poly, shape=(H, W)):
    m = np.zeros(shape, np.uint8)
    cv2.fillPoly(m, [np.int32(np.round(np.array(poly) * SS))], 255, cv2.LINE_AA, shift=2)
    return m

open_all = np.zeros((H, W), np.uint8)
base = img.copy()
meta_eyes = {}
for key, e in EYES.items():
    m = poly_mask(e['poly'])
    open_all = np.maximum(open_all, m)
    cx, cy = e['c']; r = e['r']

    # ---- iris sprite: unwrap to polar, refill angles hidden by the lids ----
    R = r + 3
    P = 2 * R
    patch = cv2.getRectSubPix(img, (P, P), (cx, cy))
    pm = cv2.getRectSubPix(m, (P, P), (cx, cy))
    A, RR = 360, R * 4
    polar = cv2.warpPolar(patch, (RR, A), (R, R), R, cv2.WARP_POLAR_LINEAR)
    pvalid = cv2.warpPolar(pm, (RR, A), (R, R), R, cv2.WARP_POLAR_LINEAR) > 200
    pvalid = cv2.erode(pvalid.astype(np.uint8), np.ones((11, 5), np.uint8)) > 0
    filled = polar.copy()
    for j in range(RR):
        col = pvalid[:, j]
        if col.sum() >= 8:
            med = np.median(polar[col, j], axis=0)
        else:
            med = filled[:, j - 1].mean(0) if j else np.array([20, 20, 20])
        # mirror visible angles onto hidden ones for texture, fall back to median
        idx = np.where(col)[0]
        for a in np.where(~col)[0]:
            if len(idx):
                mirror = (360 - a) % 360  # reflect across horizontal axis
                filled[a, j] = polar[mirror, j] if col[mirror] else med
            else:
                filled[a, j] = med
    filled = cv2.GaussianBlur(filled, (1, 5), 0)
    iris = cv2.warpPolar(filled, (P, P), (R, R), R, cv2.WARP_POLAR_LINEAR + cv2.WARP_INVERSE_MAP)
    yy, xx = np.mgrid[0:P, 0:P]
    d = np.sqrt((xx - R + 0.5) ** 2 + (yy - R + 0.5) ** 2)
    alpha = np.clip((r + 0.8 - d) / 1.6, 0, 1)
    # darken limbal ring slightly
    ring = np.clip(1 - np.abs(d - r + 1.5) / 2.5, 0, 1)[:, :, None] * 0.35
    iris = (iris.astype(np.float32) * (1 - ring)).astype(np.uint8)
    sprite = np.dstack([iris, (alpha * 255).astype(np.uint8)])
    cv2.imwrite(f'{out}/iris{key}.png', sprite)

    # ---- eye whites: fill opening with sampled sclera tone + lid shadow ----
    circ = np.zeros((H, W), np.uint8); cv2.circle(circ, (int(cx), int(cy)), r + 2, 255, -1)
    sc = img[(m > 200) & (circ == 0)]
    sc = sc[sc.sum(1) > np.percentile(sc.sum(1), 80)]
    scl = np.median(sc, axis=0).astype(np.float32)
    scl = np.clip(scl * 1.06 + 8, 0, 248)
    x, y, w, h = cv2.boundingRect(np.int32(np.array(e['poly'])))
    region = np.zeros((h + 4, w + 4, 3), np.float32)
    for j in range(h + 4):
        t = j / (h + 3)
        region[j] = scl * (0.86 + 0.14 * min(1, t * 1.6))
    sub = base[y - 2:y + h + 2, x - 2:x + w + 2].astype(np.float32)
    mm = (cv2.GaussianBlur(m, (0, 0), 0.7)[y - 2:y + h + 2, x - 2:x + w + 2].astype(np.float32) / 255)[:, :, None]
    base[y - 2:y + h + 2, x - 2:x + w + 2] = (sub * (1 - mm) + region * mm).astype(np.uint8)

    # eyelid skin for blinking: sample just above the upper lid crease
    skin = np.median(img[int(cy) - r - 14:int(cy) - r - 8, int(cx) - 8:int(cx) + 8].reshape(-1, 3), axis=0)
    meta_eyes[key] = dict(cx=cx, cy=cy, r=r, poly=[list(p) for p in e['poly']], skin='#%02x%02x%02x' % (int(skin[2]), int(skin[1]), int(skin[0])))

cv2.imwrite(f'{out}/base.webp', base, [cv2.IMWRITE_WEBP_QUALITY, 92])
xs = [p[0] for e in EYES.values() for p in e['poly']]; ys = [p[1] for e in EYES.values() for p in e['poly']]
x0, y0, x1, y1 = int(min(xs)) - 24, int(min(ys)) - 24, int(max(xs)) + 24, int(max(ys)) + 24
lids = cv2.cvtColor(img[y0:y1, x0:x1], cv2.COLOR_BGR2BGRA)
lids[:, :, 3] = 255 - cv2.GaussianBlur(open_all, (0, 0), 0.6)[y0:y1, x0:x1]
cv2.imwrite(f'{out}/lids.png', lids)
bgc = np.median(img[5:60, 5:200].reshape(-1, 3), axis=0)
meta = dict(width=W, height=H, bg='#%02x%02x%02x' % (int(bgc[2]), int(bgc[1]), int(bgc[0])),
            lidsBox=dict(x=x0, y=y0, w=x1 - x0, h=y1 - y0), eyes=meta_eyes)
json.dump(meta, open(f'{out}/meta.json', 'w'), indent=1)
print(json.dumps(meta)[:400])
