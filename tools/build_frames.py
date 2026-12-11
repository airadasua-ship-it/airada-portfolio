"""Turn a 'looking around' portrait video into direction-mapped frames for CharacterCanvas.

Usage: python3 tools/build_frames.py <video.mp4> public/character/frames
Needs: pip install opencv-python dlib-bin face_recognition_models
Writes N.webp frames and prints the TypeScript for src/components/characterMeta.ts.
For each frame it measures head turn (nose vs eye line) and eye direction (dark iris
centroid inside the eye outline), so the site can show the frame that best matches
the cursor direction. Blink frames are dropped.
"""
import sys, os, json, cv2, dlib, numpy as np
import face_recognition_models as frm

video, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
det = dlib.get_frontal_face_detector()
pred = dlib.shape_predictor(frm.pose_predictor_model_location())

def iris_dx(g, pts):
    poly = np.int32(pts); x, y, w, h = cv2.boundingRect(poly)
    m = np.zeros(g.shape, np.uint8); cv2.fillPoly(m, [poly], 255)
    roi = g[y:y + h, x:x + w].astype(np.float32); mr = m[y:y + h, x:x + w] > 0
    v = roi[mr]; ys, xs = np.where(mr & (roi <= np.percentile(v, 25)))
    return (xs.mean() + x - pts[:, 0].mean()) / w

cap = cv2.VideoCapture(video); frames, F = [], []
while True:
    ok, img = cap.read()
    if not ok: break
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY); r = det(g, 0)
    if not r: continue
    P = np.array([(p.x, p.y) for p in pred(g, r[0]).parts()], float)
    eyes = (P[36] + P[45]) / 2; iod = np.linalg.norm(P[45] - P[36]); mouth = (P[48] + P[54]) / 2
    F.append(dict(hx=(P[30][0] - eyes[0]) / iod, hy=(P[30][1] - eyes[1]) / np.linalg.norm(mouth - eyes),
                  ex=(iris_dx(g, P[36:42]) + iris_dx(g, P[42:48])) / 2,
                  op=(np.linalg.norm(P[37] - P[41]) + np.linalg.norm(P[43] - P[47])) / (2 * np.linalg.norm(P[36] - P[39])),
                  eyes=eyes.tolist()))
    frames.append(img)

sm = lambda a, k=5: np.convolve(np.pad(a, k // 2, mode='edge'), np.ones(k) / k, 'valid')
hx, hy, ex = (sm(np.array([f[k] for f in F]), 5 if k != 'ex' else 7) for k in ('hx', 'hy', 'ex'))
op = np.array([f['op'] for f in F])
hy0 = np.median(hy[:6])
# scale so the extremes land near +-1 (x: screen right +, y: down +; verified by eye on the Flow video)
X = 0.65 * hx / np.abs(hx).max() + 0.35 * ex / np.abs(ex).max()
Y = np.where(hy > hy0, (hy - hy0) / (hy.max() - hy0), (hy - hy0) / (hy0 - hy.min()))
n = len(F)
win = np.array([np.median(op[max(0, i - 10):i + 11]) for i in range(n)])
blink = op < 0.7 * win
blink = blink | np.convolve(blink, [1, 1, 1], 'same').astype(bool)
front = min(range(min(10, n)), key=lambda i: np.hypot(X[i], Y[i]))
keep = sorted(set([i for i in range(n) if not blink[i]] + [front]))
seg, sid = [], 0
for k, i in enumerate(keep):
    if k and i - keep[k - 1] > 2: sid += 1
    seg.append(sid)
for k, i in enumerate(keep):
    x0 = int(F[front]['eyes'][0]) - 320
    cv2.imwrite(f'{out}/{k}.webp', frames[i][:, x0:x0 + 640], [cv2.IMWRITE_WEBP_QUALITY, 76])
bg = np.median(frames[0][5:80, 5:200].reshape(-1, 3), 0)
H, W = frames[0].shape[:2]
print(json.dumps(dict(count=len(keep), front=keep.index(front), bg='#%02x%02x%02x' % (int(bg[2]), int(bg[1]), int(bg[0])),
                      width=640, height=H, eyes=[320.0, round(F[front]['eyes'][1], 1)], seg=seg,
                      points=[[round(float(X[i]), 3), round(float(Y[i]), 3)] for i in keep])))
