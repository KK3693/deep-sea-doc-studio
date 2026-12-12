"""Music bed + final mix (temp score matched to the measured Depth Theory bed).

Key G# minor, energy in the bass/low-mids (centroid ~500 Hz), sub-bass booms on reveals,
speech at about -16.5 dB and the bed about 20 dB under it (their measured gap: 19 dB).
Reads episode/voice.wav + episode/cues.json, writes render/public/full_mix.wav (48 kHz stereo),
with a true-peak limiter at -1.5 dBFS.

cues.json: {"sections": [{"t": 0, "mood": "dark"}, ...], "hits": [33.7], "swells": [38.5]}
  moods: dark | tension | wonder | sober   hits: sub-bass booms (seconds)   swells: bed swells (seconds)
  "dur" is optional (default: last sentence end + 3 s, the same length as the render).
For a real upload you can replace the bed with licensed music picked to the same cues.
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import EPISODE, MIX, TIMELINE, say  # noqa: E402

SR = 48000
rng = np.random.default_rng(3)
def midi(m): return 440 * 2 ** ((m - 69) / 12)
# G# minor progression: G#m - E - B - F#  (i - VI - III - VII)
CHORDS = {'G#m': [56, 59, 63], 'E': [52, 56, 59], 'B': [59, 63, 66], 'F#': [54, 58, 61], 'C#m': [61, 64, 68]}
PROG = {'dark': ['G#m', 'E', 'G#m', 'F#'], 'tension': ['G#m', 'G#m', 'E', 'G#m'], 'wonder': ['E', 'B', 'G#m', 'F#'], 'sober': ['G#m', 'C#m', 'G#m', 'E']}
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def pad_note(f, n, bright):
    t = np.arange(n) / SR; y = np.zeros(n)
    for d in (-0.004, 0, 0.0045):  # detuned voices
        ph = 2 * np.pi * f * (1 + d) * t + rng.uniform(0, 6)
        y += np.sin(ph) + sum(np.sin(k * ph) / k ** 1.15 * bright for k in range(2, 10))
    return y / 3
def env(n, a, r):
    e = np.ones(n); A = min(int(a * SR), n // 2); R = min(int(r * SR), n // 2)
    e[:A] = np.linspace(0, 1, A) ** 2; e[-R:] *= np.linspace(1, 0, R) ** 2; return e
def build(cues):
    D = cues['dur']; N = int(D * SR); out = np.zeros(N)
    secs = cues['sections'] + [{'t': D, 'mood': 'end'}]
    CH = 8.0  # seconds per chord
    for s0, s1 in zip(secs[:-1], secs[1:]):
        mood = s0['mood']; prog = PROG[mood]; t = s0['t']; k = 0
        bright = {'dark': 0.6, 'tension': 0.9, 'wonder': 1.2, 'sober': 0.5}[mood]
        while t < s1['t']:
            L = min(CH, s1['t'] - t) + 2.5; n = int(L * SR); i0 = int(t * SR)
            ch = CHORDS[prog[k % len(prog)]]
            y = sum(pad_note(midi(m), n, bright) for m in ch)               # pad, octave 3
            y += 0.9 * pad_note(midi(ch[0] - 12), n, 0.3)                   # bass root, octave 2
            y += 0.4 * np.sin(2 * np.pi * midi(ch[0] - 24) * np.arange(n) / SR)  # sub drone, octave 1                    # bass root, octave 2
            if mood == 'tension': y += 0.35 * pad_note(midi(ch[0] - 11), n, 1.0)  # minor-2nd rub
            y = lp(y, 1400 + 900 * bright) * env(n, 2.2, 2.5)
            y += 0.7 * lp(sum(pad_note(midi(m + 12), n, 0.9) for m in ch[1:]), 3200) * env(n, 3.0, 3.0)   # airy upper voicing
            j1 = min(N, i0 + n); out[i0:j1] += y[: j1 - i0]
            t += CH; k += 1
        # sparse high plucks (G# minor pentatonic) for movement in the mids
        if mood in ('dark', 'wonder', 'sober'):
            for tt in np.arange(s0['t'] + 1.5, s1['t'] - 1, rng.uniform(3.5, 6.0)):
                m = rng.choice([68, 71, 73, 75, 78, 80]); n = int(3.5 * SR); i0 = int(tt * SR)
                tn = np.arange(n) / SR; y = (np.sin(2 * np.pi * midi(m) * tn) + 0.35 * np.sin(4 * np.pi * midi(m) * tn) + 0.12 * np.sin(6 * np.pi * midi(m) * tn)) * np.exp(-tn * 1.4) * 2.8
                j1 = min(N, i0 + n); out[i0:j1] += y[: j1 - i0]
        if mood == 'tension':  # low pulse ~ 66 bpm
            for tt in np.arange(s0['t'] + 0.5, s1['t'], 60 / 66):
                n = int(0.5 * SR); i0 = int(tt * SR); tn = np.arange(n) / SR
                y = np.sin(2 * np.pi * (70 - 25 * tn) * tn) * np.exp(-tn * 9) * 0.5
                j1 = min(N, i0 + n); out[i0:j1] += y[: j1 - i0]
    # ambience: low water noise + faint high fizz
    tt = np.arange(N) / SR
    amb = lp(rng.standard_normal(N), 300) * 0.12 + bp(rng.standard_normal(N), 2000, 5000) * 0.55 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * tt)) + hp(rng.standard_normal(N), 6000) * 0.008
    out += amb
    # reverb (simple exponential-noise IR)
    ir = rng.standard_normal(int(2.8 * SR)) * np.exp(-np.arange(int(2.8 * SR)) / SR * 2.2); ir[0] = 6
    out = fftconvolve(out, ir / np.abs(ir).sum() * 6, 'full')[:N]
    music = out.copy()
    # sub booms on reveals (+ short reverse swell before)
    fx = np.zeros(N)
    for h in cues.get('hits', []):
        n = int(3.5 * SR); i0 = int(h * SR); tn = np.arange(n) / SR
        f = 58 * np.exp(-tn * 0.9) + 30; ph = 2 * np.pi * np.cumsum(f) / SR
        y = np.sin(ph) * np.exp(-tn * 1.1) * np.minimum(1, tn / 0.01) + lp(rng.standard_normal(n), 120) * np.exp(-tn * 6) * 0.6
        j1 = min(N, i0 + n); fx[i0:j1] += 0.7 * y[: j1 - i0]
        n2 = int(1.6 * SR); i2 = max(0, i0 - n2); sw = hp(rng.standard_normal(i0 - i2), 1500) * np.linspace(0, 1, i0 - i2) ** 3 * 0.5
        fx[i2:i0] += sw
    for s in cues.get('swells', []):
        n = int(2.0 * SR); i0 = int(s * SR); tn = np.arange(n) / SR
        g = np.sin(np.pi * tn / 2.0) ** 2 * 0.8
        j1 = min(N, i0 + n); music[i0:j1] *= 1 + g[: j1 - i0]
    return music, fx


def limit(x, ceiling=0.84):
    """True-peak limiter: 4x oversampled peak detection, 1 ms look-ahead hold, smooth release."""
    for _ in range(3):
        os4 = np.abs(resample_poly(x, 4, 1))
        pk = os4[: len(x) * 4].reshape(-1, 4).max(axis=1)
        if pk.max() <= ceiling:
            return x
        gr = 1.0 - np.minimum(1.0, ceiling / np.maximum(pk, 1e-9))
        w = int(0.003 * SR)
        gr = uniform_filter1d(maximum_filter1d(gr, size=2 * w + 1), size=w)
        x = x * (1.0 - gr)
        ceiling *= 0.99
    return x


def main():
    vpath = os.path.join(EPISODE, 'voice.wav')
    if not os.path.isfile(vpath):
        sys.exit('No voice yet: run the voice step first.')
    tl = json.load(open(TIMELINE, encoding='utf-8'))
    cpath = os.path.join(EPISODE, 'cues.json')
    cues = json.load(open(cpath, encoding='utf-8')) if os.path.isfile(cpath) else {'sections': [{'t': 0, 'mood': 'dark'}], 'hits': [], 'swells': []}
    cues['dur'] = round(tl[-1]['end'] + 3.0, 2)
    D = cues['dur']; N = int(D * SR)
    v, sr = sf.read(vpath)
    v = v.mean(1) if v.ndim > 1 else v
    if sr != SR:
        v = resample_poly(v.astype(np.float64), SR, sr)
    v = np.pad(v, (0, max(0, N - len(v))))[:N]
    music, fx = build(cues)
    blk = lambda x: np.array([10 * np.log10(np.mean(x[i:i + 2048] ** 2) + 1e-12) for i in range(0, len(x) - 2048, 2048)])
    vb = blk(v); speech_db = np.median(vb[vb > np.percentile(vb, 60) - 6])
    v = v * 10 ** ((-16.5 - speech_db) / 20)
    mb = blk(music); g = 10 ** ((-36.5 - np.median(mb)) / 20)
    music *= g; fx *= g
    fade = np.clip(np.arange(N) / SR / 1.5, 0, 1) * np.clip((D - np.arange(N) / SR) / 1.2, 0, 1)
    mix = v + (music + fx) * fade
    mix = np.tanh(mix * 1.1) / 1.1
    mix = limit(mix)
    os.makedirs(os.path.dirname(MIX), exist_ok=True)
    sf.write(MIX, np.stack([mix, mix], 1), SR, subtype='PCM_16')
    say(f'MIX DONE: {D:.1f} s -> render/public/full_mix.wav (speech about -16.5 dB, bed about 20 dB under)')


if __name__ == '__main__':
    main()
