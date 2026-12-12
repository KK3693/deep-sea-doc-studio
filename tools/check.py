"""Measure a finished video against the Depth Theory numbers and print PASS / FIX for each line.

Same method used on the reference channel (every frame of 11 videos, 30 fps):
a scene change = 64-bin RGB histogram jump > 0.35, OR a mean-abs-diff spike (> 0.045 and > 4x the median
of the 10 neighbouring frames). Brightness = luma 0-1; near-black = pixels below 8 % luma.

  check.py                 checks out/episode.mp4 (or out/test.mp4) and every .mp4 in check/
  check.py video.mp4 ...   checks the files given
Writes check/report.txt.
"""
import glob
import json
import os
import re
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import CHECK_DIR, OUT, ffmpeg, say  # noqa: E402

# (label, key, low, high) measured on Depth Theory (deep-water videos; newest uploads for pace)
TARGETS = [
    ('Scene changes per minute', 'changes_per_min', 16.0, 21.0),
    ('Median shot length (s)', 'median_shot', 2.4, 3.8),
    ('Longest stretch without a cut (s)', 'longest_shot', None, 7.0),
    ('Opening 30 s: brightness', 'co_luma', 0.07, 0.16),
    ('Opening 30 s: near-black pixels (%)', 'co_dark', 43.0, 78.0),
    ('Opening 30 s: contrast', 'co_std', 0.06, 0.14),
    ('Opening 30 s: colour saturation', 'co_sat', 0.57, 0.78),
    ('Whole video: brightness', 'luma', 0.07, 0.34),
    ('Whole video: contrast', 'luma_std', 0.083, 0.164),
    ('Whole video: colour saturation', 'sat', 0.39, 0.72),
    ('Teal water (green and blue above red)', 'teal', 1, None),
    ('Loudness (LUFS)', 'lufs', -15.0, -13.0),
    ('True peak (dBFS)', 'true_peak', None, -1.0),
    ('Black stretches longer than 3 s', 'black_3s', None, 0),
]


def frames(path):
    W, H = 320, 180
    fs = W * H * 3
    p = subprocess.Popen([ffmpeg(), '-v', 'error', '-i', path, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(fs)
        if len(b) < fs:
            break
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
    p.wait()


def picture(path):
    stats, hd, mad, hp, lp = [], [0.0], [0.0], None, None
    for fr in frames(path):
        f = fr.astype(np.float32) / 255
        lum = 0.2126 * f[..., 0] + 0.7152 * f[..., 1] + 0.0722 * f[..., 2]
        mx, mn = f.max(2), f.min(2)
        sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
        stats.append((lum.mean(), lum.std(), (lum < 0.08).mean(), sat.mean(), f[..., 0].mean(), f[..., 1].mean(), f[..., 2].mean()))
        q = (fr // 64).astype(np.int32)
        h = np.bincount((q[..., 0] * 16 + q[..., 1] * 4 + q[..., 2]).ravel(), minlength=64).astype(np.float32)
        h /= h.sum()
        if hp is not None:
            hd.append(0.5 * float(np.abs(h - hp).sum()))
            mad.append(float(np.abs(lum - lp).mean()))
        hp, lp = h, lum
    S = np.array(stats)
    n = len(S)
    if n < 30:
        sys.exit(f'{path}: could not read the video.')
    hd, mad = np.array(hd), np.array(mad)
    cuts = []
    for i in range(1, n):
        nb = np.r_[mad[max(1, i - 5):i], mad[i + 1:i + 6]]
        med = np.median(nb) if len(nb) else 0
        if hd[i] > 0.35 or (mad[i] > 0.045 and mad[i] > 4 * med):
            if not cuts or i - cuts[-1] > 6:
                cuts.append(i)
    shots = np.diff(np.r_[0, cuts, n]) / 30
    co = S[: min(n, 30 * 30)]
    m = lambda a: float(np.median(a))
    R, G, B = m(S[:, 4]), m(S[:, 5]), m(S[:, 6])
    return {
        'duration': n / 30, 'cuts': len(cuts), 'changes_per_min': len(cuts) / (n / 30) * 60,
        'median_shot': m(shots), 'longest_shot': float(shots.max()), 'longest_at': float(np.r_[0, cuts][np.argmax(shots)] / 30),
        'co_luma': m(co[:, 0]), 'co_dark': m(co[:, 2]) * 100, 'co_std': m(co[:, 1]), 'co_sat': m(co[:, 3]),
        'luma': m(S[:, 0]), 'luma_std': m(S[:, 1]), 'sat': m(S[:, 3]), 'teal': 1 if (G > R and B > R) else 0,
        'rgb': [round(R, 3), round(G, 3), round(B, 3)],
    }


def sound(path):
    r = subprocess.run([ffmpeg(), '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    tail = r[r.rfind('Summary:'):]
    i = re.search(r'I:\s*(-?[\d.]+) LUFS', tail)
    p = re.search(r'Peak:\s*(-?[\d.]+) dBFS', tail)
    b = subprocess.run([ffmpeg(), '-hide_banner', '-nostats', '-i', path, '-an', '-vf', 'blackdetect=d=3:pix_th=0.10', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    return {'lufs': float(i.group(1)) if i else None, 'true_peak': float(p.group(1)) if p else None, 'black_3s': b.count('black_start')}


def check(path):
    say(f'Measuring {os.path.basename(path)} (every frame; about a minute per minute of video)...')
    m = picture(path)
    m.update(sound(path))
    lines, fails = [f'== {os.path.basename(path)}  ({m["duration"]:.1f} s, {m["cuts"]} scene changes)'], 0
    short = m['duration'] < 45
    for label, key, lo, hi in TARGETS:
        v = m.get(key)
        if short and (key == 'median_shot' or key in ('luma', 'luma_std', 'sat')):
            continue   # a short test is all opening: the whole-video lines don't apply
        if v is None:
            lines.append(f'  ????  {label}: not measured')
            continue
        ok = (lo is None or v >= lo) and (hi is None or v <= hi)
        rng = f'{lo if lo is not None else ""}..{hi if hi is not None else ""}'
        extra = f' (at {m["longest_at"]:.1f} s)' if key == 'longest_shot' else f' (RGB {m["rgb"]})' if key == 'teal' else ''
        val = ('yes' if v else 'no') if key == 'teal' else f'{v:.3f}' if key in ('co_luma', 'co_std', 'co_sat', 'luma', 'luma_std', 'sat') else f'{v:.1f}' if isinstance(v, float) else str(v)
        lines.append(f'  {"PASS" if ok else "FIX "}  {label}: {val}{extra}   target {rng}')
        fails += 0 if ok else 1
    lines.append(f'  RESULT: {"PASSED" if fails == 0 else f"{fails} TO FIX"}' + ('   (30-second test: opening lines only)' if short else ''))
    return lines, fails


def main():
    files = sys.argv[1:]
    if not files:
        for name in ('episode.mp4', 'test.mp4'):
            p = os.path.join(OUT, name)
            if os.path.isfile(p):
                files.append(p)
                break
        files += sorted(glob.glob(os.path.join(CHECK_DIR, '*.mp4')))
    if not files:
        sys.exit('Nothing to check: render first, or put an .mp4 in the check folder.')
    report = []
    for f in files:
        lines, _ = check(f)
        report += lines + ['']
    os.makedirs(CHECK_DIR, exist_ok=True)
    with open(os.path.join(CHECK_DIR, 'report.txt'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(report))
    say()
    say('\n'.join(report))
    say('Report saved: check/report.txt')


if __name__ == '__main__':
    main()
