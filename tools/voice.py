"""Free narrator voice (Kokoro, open source, runs on this computer).

Reads episode/script.txt and writes:
  episode/voice.wav          the narration (24 kHz mono)
  render/src/fulltl.json     one row per sentence: pi (paragraph), bi (beat), text, start, end (seconds)
The render uses fulltl.json as the edit timeline: every shot starts 2 frames before its sentence.

script.txt format
  ## Beat name             starts a new beat
  (blank line)             starts a new paragraph
  any other line           narration; sentences are split on . ? !
  [pause]                  after a sentence: 0.3 s extra silence (before a one-line reveal)
  lines starting with * or >   notes for the picture, not spoken
Settings match the measured Depth Theory narrator: blend 0.8 am_michael + 0.2 am_onyx, speed 1.1
(median pitch ~110 Hz vs their 106 Hz), pauses 0.6 s (sentence) / 0.85 s (paragraph) / 1.3 s (beat).
"""
import json
import os
import re
import sys

import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import EPISODE, KOKORO_MODEL, KOKORO_VOICES, TIMELINE, say  # noqa: E402

SPEED = 1.1
GAP_SENTENCE, GAP_PARAGRAPH, GAP_BEAT, GAP_PAUSE = 0.6, 0.85, 1.3, 0.3
TOP_DB = 38
SR = 24000


def trim(y, top_db=TOP_DB, frame=2048, hop=512):
    """Cut leading/trailing silence (same rule as librosa.effects.trim)."""
    if y.size == 0:
        return y
    pad = np.pad(y.astype(np.float64), (frame // 2, frame // 2))
    n = 1 + (len(pad) - frame) // hop
    idx = np.arange(frame)[None, :] + hop * np.arange(n)[:, None]
    mse = np.mean(pad[idx] ** 2, axis=1)
    db = 10 * np.log10(np.maximum(1e-10, mse)) - 10 * np.log10(max(1e-10, mse.max()))
    nz = np.flatnonzero(db > -top_db)
    if nz.size == 0:
        return y[:0]
    return y[nz[0] * hop: min(len(y), (nz[-1] + 1) * hop)]


def parse(path):
    """Return [{'bi','pi','text','pause'}] in reading order."""
    beats, cur_beat, para = [], None, []
    rows, bi, pi = [], -1, -1

    def flush():
        nonlocal pi, para
        text = ' '.join(para).strip()
        para = []
        if not text:
            return
        pi += 1
        for s in re.split(r'(?<=[.?!])\s+(?=[A-Z"\[])', text):
            s = s.strip()
            if not s:
                continue
            if s.startswith('[pause]') and rows:
                rows[-1]['pause'] = True
                s = s[len('[pause]'):].strip()
                if not s:
                    continue
            pause = s.endswith('[pause]')
            s = s.replace('[pause]', '').strip()
            rows.append({'bi': max(bi, 0), 'pi': pi, 'text': s, 'pause': pause})

    for line in open(path, encoding='utf-8').read().splitlines():
        t = line.strip()
        if t.startswith('## '):
            flush()
            bi += 1
        elif t.startswith('#') or t.startswith('*') or t.startswith('>'):
            continue
        elif not t:
            flush()
        else:
            para.append(t)
    flush()
    return rows


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(EPISODE, 'script.txt')
    if not os.path.isfile(src):
        sys.exit(f'No script found at {src}')
    if not (os.path.isfile(KOKORO_MODEL) and os.path.isfile(KOKORO_VOICES)):
        sys.exit('The free voice model is missing. Run 1-DOCTOR first.')
    pron_path = os.path.join(EPISODE, 'pronunciations.json')
    pron = json.load(open(pron_path, encoding='utf-8')) if os.path.isfile(pron_path) else {}
    rows = parse(src)
    if not rows:
        sys.exit('The script has no narration lines.')
    from kokoro_onnx import Kokoro
    k = Kokoro(KOKORO_MODEL, KOKORO_VOICES)
    style = 0.8 * k.get_voice_style('am_michael') + 0.2 * k.get_voice_style('am_onyx')
    audio, tl, cur = [], [], 0.0
    for i, r in enumerate(rows):
        spoken = r['text']
        for a, b in pron.items():
            spoken = re.sub(r'\b' + re.escape(a) + r'\b', b, spoken)
        say(f'  {i + 1}/{len(rows)}  {r["text"][:70]}')
        a, _ = k.create(spoken, voice=style, speed=SPEED, lang='en-us')
        a = trim(np.asarray(a, dtype=np.float32))
        tl.append({'pi': r['pi'], 'bi': r['bi'], 'text': r['text'], 'start': round(cur, 3), 'end': round(cur + len(a) / SR, 3)})
        audio.append(a)
        cur += len(a) / SR
        if i + 1 < len(rows):
            nxt = rows[i + 1]
            gap = GAP_BEAT if nxt['bi'] != r['bi'] else GAP_PARAGRAPH if nxt['pi'] != r['pi'] else GAP_SENTENCE
            if r['pause']:
                gap += GAP_PAUSE
            audio.append(np.zeros(int(gap * SR), np.float32))
            cur += gap
    y = np.concatenate(audio)
    os.makedirs(EPISODE, exist_ok=True)
    sf.write(os.path.join(EPISODE, 'voice.wav'), y, SR)
    with open(TIMELINE, 'w', encoding='utf-8') as f:
        json.dump(tl, f, indent=0)
    words = sum(len(x['text'].split()) for x in tl)
    say()
    say(f'VOICE DONE: {len(tl)} sentences, {words} words, {cur:.1f} s, {words / cur:.2f} words/s (target about 2.7)')
    say('  episode/voice.wav and render/src/fulltl.json written')


if __name__ == '__main__':
    main()
