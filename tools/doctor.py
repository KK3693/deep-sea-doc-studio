"""1-DOCTOR: checks this computer and installs what is missing. Safe to run as often as you like.

Checks: Python version, Python packages, FFmpeg, Node.js, render packages, render browser,
free voice model, a one-sentence voice test, a one-frame render test.
The first run downloads about 600 MB (voice model ~350 MB, render browser, packages).
"""
import os
import platform
import shutil
import subprocess
import sys
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import KOKORO_MODEL, KOKORO_URL, KOKORO_VOICES, MODELS, OUT, REMOTION_CLI, RENDER, ROOT, say  # noqa: E402

RESULTS = []
REQ = os.path.join(ROOT, 'tools', 'requirements.txt')
MODULES = ['numpy', 'scipy', 'soundfile', 'cv2', 'imageio_ffmpeg', 'kokoro_onnx']
MODEL_SIZES = {KOKORO_MODEL: 300_000_000, KOKORO_VOICES: 25_000_000}   # minimum sizes of complete downloads


def result(ok, name, detail=''):
    RESULTS.append((ok, name))
    say(f'{"PASS" if ok else "FAIL"}  {name}' + (f'  ({detail})' if detail else ''))
    return ok


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', **kw)


def check_python():
    v = sys.version_info
    if (v.major, v.minor) < (3, 10):
        return result(False, f'Python {v.major}.{v.minor}.{v.micro}', 'too old: install Python 3.12 from python.org and tick "Add python.exe to PATH"')
    note = 'newer than the tested 3.10-3.13; if a package fails below, install Python 3.12' if (v.major, v.minor) > (3, 13) else ''
    return result(True, f'Python {v.major}.{v.minor}.{v.micro}', note)


def missing_modules():
    out = []
    for m in MODULES:
        try:
            __import__(m)
        except Exception:
            out.append(m)
    return out


def check_packages():
    miss = missing_modules()
    if miss:
        say(f'      installing Python packages ({", ".join(miss)}); this takes a few minutes the first time...')
        r = run([sys.executable, '-m', 'pip', 'install', '--disable-pip-version-check', '-r', REQ])
        if r.returncode != 0:
            say(r.stdout[-1500:] + r.stderr[-1500:])
        import importlib
        importlib.invalidate_caches()
        miss = missing_modules()
    return result(not miss, 'Python packages', 'missing: ' + ', '.join(miss) if miss else '')


def check_ffmpeg():
    try:
        import imageio_ffmpeg
        exe = imageio_ffmpeg.get_ffmpeg_exe()
        r = run([exe, '-hide_banner', '-filters'])
        ok = r.returncode == 0 and 'ebur128' in r.stdout and 'blackdetect' in r.stdout
        return result(ok, 'FFmpeg (bundled)', '' if ok else 'the bundled FFmpeg is missing filters')
    except Exception as e:
        return result(False, 'FFmpeg (bundled)', str(e)[:120])


def check_node():
    node = shutil.which('node')
    if not node:
        return result(False, 'Node.js', 'install the LTS version from nodejs.org, then run 1-DOCTOR again')
    v = run([node, '--version']).stdout.strip()
    major = int(v.lstrip('v').split('.')[0]) if v.startswith('v') else 0
    return result(major >= 18, f'Node.js {v}', '' if major >= 18 else 'needs version 18 or newer: install the LTS version from nodejs.org')


def check_render_packages():
    if not os.path.isfile(REMOTION_CLI):
        say('      installing the render packages (npm ci); this takes a few minutes the first time...')
        npm = shutil.which('npm')
        if not npm:
            return result(False, 'Render packages', 'npm not found: reinstall Node.js LTS from nodejs.org')
        cmd = 'npm ci --no-audit --no-fund' if platform.system() == 'Windows' else [npm, 'ci', '--no-audit', '--no-fund']
        r = run(cmd, cwd=RENDER, shell=platform.system() == 'Windows')
        if r.returncode != 0:
            say(r.stdout[-1500:] + r.stderr[-1500:])
    return result(os.path.isfile(REMOTION_CLI), 'Render packages (Remotion)')


def check_browser():
    if not os.path.isfile(REMOTION_CLI):
        return result(False, 'Render browser', 'render packages missing')
    say('      checking the render browser (downloads Chrome Headless Shell the first time)...')
    r = run([shutil.which('node'), REMOTION_CLI, 'browser', 'ensure'], cwd=RENDER)
    ok = r.returncode == 0
    if not ok:
        say(r.stdout[-1500:] + r.stderr[-1500:])
    return result(ok, 'Render browser')


def download(url, path, min_size):
    tmp = path + '.part'
    say(f'      downloading {os.path.basename(path)}...')
    with urllib.request.urlopen(url, timeout=60) as resp, open(tmp, 'wb') as f:
        total = int(resp.headers.get('Content-Length') or 0)
        done, step = 0, 0
        while True:
            chunk = resp.read(1 << 20)
            if not chunk:
                break
            f.write(chunk)
            done += len(chunk)
            if total and done * 10 // total > step:
                step = done * 10 // total
                say(f'      {step * 10}%')
    if os.path.getsize(tmp) < min_size:
        os.remove(tmp)
        raise IOError('download incomplete')
    os.replace(tmp, path)


def check_model():
    os.makedirs(MODELS, exist_ok=True)
    for path, size in MODEL_SIZES.items():
        if not (os.path.isfile(path) and os.path.getsize(path) >= size):
            try:
                download(KOKORO_URL + os.path.basename(path), path, size)
            except Exception as e:
                return result(False, 'Free voice model (Kokoro)', f'download failed: {str(e)[:100]}; run 1-DOCTOR again')
    return result(True, 'Free voice model (Kokoro)')


def check_voice():
    try:
        import numpy as np
        from kokoro_onnx import Kokoro
        k = Kokoro(KOKORO_MODEL, KOKORO_VOICES)
        style = 0.8 * k.get_voice_style('am_michael') + 0.2 * k.get_voice_style('am_onyx')
        a, sr = k.create('Imagine this.', voice=style, speed=1.1, lang='en-us')
        ok = len(a) > sr * 0.3 and float(np.abs(a).max()) > 0.01
        return result(ok, 'Voice test', f'{len(a) / sr:.1f} s of speech')
    except Exception as e:
        return result(False, 'Voice test', str(e)[:160])


def check_render():
    if not os.path.isfile(REMOTION_CLI):
        return result(False, 'Render test', 'render packages missing')
    os.makedirs(OUT, exist_ok=True)
    out = os.path.join(OUT, 'doctor_frame.png')
    if os.path.exists(out):
        os.remove(out)
    say('      rendering one test frame...')
    r = run([shutil.which('node'), REMOTION_CLI, 'still', os.path.join('src', 'index.ts'), 'Thumbnail', out, '--frame=0'], cwd=RENDER)
    ok = os.path.isfile(out) and os.path.getsize(out) > 50_000
    if not ok:
        say(r.stdout[-1500:] + r.stderr[-1500:])
    return result(ok, 'Render test', 'out/doctor_frame.png' if ok else '')


def main():
    say(f'Deep-sea doc studio doctor  ({platform.system()} {platform.release()}, folder: {ROOT})')
    if ' ' in ROOT and platform.system() == 'Windows':
        say('note: the folder path has spaces; that is fine, but a short path like C:\\deep-sea-doc-studio is safest.')
    say()
    check_python()
    pkgs = check_packages()
    if pkgs:
        check_ffmpeg()
    node = check_node()
    if node:
        check_render_packages()
        check_browser()
    if pkgs:
        check_model()
        check_voice()
    if node:
        check_render()
    total, passed = len(RESULTS), sum(1 for ok, _ in RESULTS if ok)
    say()
    if passed == total == 9:
        say('ALL 9 CHECKS PASSED. You are ready: try 2-VOICE, then 3-RENDER-TEST.')
    else:
        say(f'{passed} OF 9 CHECKS PASSED. Fix the FAIL lines above (each says how), then run 1-DOCTOR again.')
        say('Still stuck? Send this window\'s text to Claude, or post it in the free community.')
    return 0 if passed == total == 9 else 1


if __name__ == '__main__':
    sys.exit(main())
