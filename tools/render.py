"""Render the episode with Remotion (2560x1440, 30 fps, with the mixed audio).

  render.py test    first 30 seconds -> out/test.mp4   (always render this first: the check's opening targets cover 30 s)
  render.py all     the whole episode -> out/episode.mp4
  render.py still 900   one frame (frame number) -> out/still_000900.png
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import COMPOSITION, FPS, MIX, OUT, TIMELINE, remotion, say  # noqa: E402


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'test'
    os.makedirs(OUT, exist_ok=True)
    if not os.path.isfile(TIMELINE):
        sys.exit('No timeline yet: run 2-VOICE first.')
    if mode != 'still' and not os.path.isfile(MIX):
        sys.exit('No audio mix yet: run 2-VOICE first.')
    tl = json.load(open(TIMELINE, encoding='utf-8'))
    total = round((tl[-1]['end'] + 3.0) * FPS)
    entry = os.path.join('src', 'index.ts')
    t0 = time.time()
    if mode == 'still':
        frame = int(sys.argv[2]) if len(sys.argv) > 2 else 0
        out = os.path.join(OUT, f'still_{frame:06d}.png')
        remotion(['still', entry, COMPOSITION, out, f'--frame={frame}'])
    else:
        name = 'test.mp4' if mode == 'test' else 'episode.mp4'
        out = os.path.join(OUT, name)
        tmp = out + '.part.mp4'
        args = ['render', entry, COMPOSITION, tmp, '--crf=16', '--audio-bitrate=384k']
        if mode == 'test':
            args.append(f'--frames=0-{min(total, 30 * FPS) - 1}')
            say(f'Rendering the first 30 seconds of {total / FPS:.0f} s at 2560x1440...')
        else:
            say(f'Rendering all {total / FPS:.0f} s at 2560x1440. A laptop takes roughly 5-10 minutes per minute of video.')
        remotion(args)
        if os.path.exists(out):
            os.remove(out)
        os.replace(tmp, out)
    say(f'RENDER DONE in {(time.time() - t0) / 60:.1f} min: {os.path.relpath(out, os.path.dirname(OUT))}')


if __name__ == '__main__':
    main()
