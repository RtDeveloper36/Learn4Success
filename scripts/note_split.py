"""Splits each note page into reading pieces: full-width bands (titles, wide tables) and, where the page has
columns, one piece per column, in reading order (band by band, left to right). Works only on blank gaps,
so nothing is ever cut through text. Writes pieces.json: {page: [[x0, y0, x1, y1], ...]}."""
import glob, json, os
import numpy as np
from PIL import Image

INK = 175          # darker than this counts as ink (light tints and dot patterns do not)
MIN_GAP = 7        # px of blank needed for a gutter
MIN_BAND = 260     # px: shorter column bands are kept as full width

def ink_of(path):
    g = np.asarray(Image.open(path).convert('L'), dtype=np.uint8)
    return g < INK

def bbox(ink):
    ys = np.where(ink.any(1))[0]; xs = np.where(ink.any(0))[0]
    if not len(ys): return None
    return int(xs[0]), int(ys[0]), int(xs[-1]) + 1, int(ys[-1]) + 1

def gutters(ink, x0, y0, x1, y1):
    """x-ranges inside (x0, x1) that are blank over the whole band (y0, y1)."""
    w = x1 - x0
    colblank = ~ink[y0:y1, x0:x1].any(0)
    out, run = [], None
    for i, b in enumerate(colblank):
        if b and run is None: run = i
        if (not b or i == len(colblank) - 1) and run is not None:
            end = i if not b else i + 1
            if end - run >= MIN_GAP and run > 0.18 * w and end < 0.82 * w: out.append((x0 + run, x0 + end))
            run = None
    return out

def page_columns(g, x0, x1):
    """Keep only real page columns: one gap near the middle (2 columns) or gaps near 1/3 and 2/3 (3 columns)."""
    w = x1 - x0
    near = lambda f: [gg for gg in g if abs((gg[0] + gg[1]) / 2 - (x0 + f * w)) < 0.07 * w]
    a, b = near(1 / 3), near(2 / 3)
    if a and b: return [max(a, key=lambda gg: gg[1] - gg[0]), max(b, key=lambda gg: gg[1] - gg[0])]
    mid = near(0.5)
    if mid: return [max(mid, key=lambda gg: gg[1] - gg[0])]
    return []

def split_band(ink, x0, y0, x1, y1):
    """Pieces for one band: columns if a gutter runs through the whole band, else try to cut it vertically
    into sub-bands at blank rows and look again."""
    g = page_columns(gutters(ink, x0, y0, x1, y1), x0, x1)
    if g and y1 - y0 >= MIN_BAND:
        cuts = [x0] + [(a + b) // 2 for a, b in g] + [x1]
        pieces = []
        for a, b in zip(cuts, cuts[1:]):
            sub = ink[y0:y1, a:b]
            if not sub.any(): continue
            bb = bbox(sub)
            pieces.append([a + bb[0], y0 + bb[1], a + bb[2], y0 + bb[3]])
        return pieces
    # no gutter through the whole band: split at blank rows (wide gaps between boxes) and retry
    rows = ~ink[y0:y1, x0:x1].any(1)
    blank_runs, run = [], None
    for i, b in enumerate(rows):
        if b and run is None: run = i
        if (not b or i == len(rows) - 1) and run is not None:
            if i - run >= 6: blank_runs.append((y0 + run, y0 + i))
            run = None
    if not blank_runs:
        return [[x0, y0, x1, y1]]
    # try every cut: a full-width part above or below a columned part
    best = None
    for ca, cb in blank_runs:
        for top, bot in (((y0, ca), (cb, y1)),):
            for part in (top, bot):
                if part[1] - part[0] >= MIN_BAND and page_columns(gutters(ink, x0, part[0], x1, part[1]), x0, x1):
                    score = part[1] - part[0]
                    if not best or score > best[0]: best = (score, ca, cb)
    if not best:
        return [[x0, y0, x1, y1]]
    _, ca, cb = best
    out = []
    for a, b in ((y0, ca), (cb, y1)):
        sub = ink[a:b, x0:x1]
        if not sub.any(): continue
        bb = bbox(sub)
        out += split_band(ink, x0, a + bb[1], x1, a + bb[3])
    return out

def pieces_for(path):
    ink = ink_of(path)
    bb = bbox(ink)
    x0, y0, x1, y1 = bb
    ps = split_band(ink, max(0, x0 - 4), y0, min(ink.shape[1], x1 + 4), y1)
    # pad each piece a little
    H, W = ink.shape
    return [[max(0, a - 10), max(0, b - 10), min(W, c + 10), min(H, d + 10)] for a, b, c, d in ps]

if __name__ == '__main__':
    res = {}
    for f in sorted(glob.glob('/home/claude/notes/hi/*.png')):
        res[os.path.basename(f)[:-4]] = pieces_for(f)
    json.dump(res, open('/home/claude/notes/pieces.json', 'w'))
    print({k: len(v) for k, v in res.items()})
