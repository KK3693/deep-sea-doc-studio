"""Shared paths and helpers for the Deep-sea doc studio tools (Windows, macOS, Linux)."""
import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RENDER = os.path.join(ROOT, 'render')
EPISODE = os.path.join(ROOT, 'episode')
OUT = os.path.join(ROOT, 'out')
CHECK_DIR = os.path.join(ROOT, 'check')
MODELS = os.path.join(ROOT, 'tools', 'models')
KOKORO_MODEL = os.path.join(MODELS, 'kokoro-v1.0.onnx')
KOKORO_VOICES = os.path.join(MODELS, 'voices-v1.0.bin')
KOKORO_URL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
REMOTION_CLI = os.path.join(RENDER, 'node_modules', '@remotion', 'cli', 'remotion-cli.js')
TIMELINE = os.path.join(RENDER, 'src', 'fulltl.json')
MIX = os.path.join(RENDER, 'public', 'full_mix.wav')
COMPOSITION = 'Episode'
FPS = 30


def ffmpeg():
    """Path to an ffmpeg binary: the one bundled with imageio-ffmpeg, else one on PATH."""
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        p = shutil.which('ffmpeg')
        if p:
            return p
    sys.exit('FFmpeg not found. Run 1-DOCTOR first.')


def node():
    p = shutil.which('node')
    if not p:
        sys.exit('Node.js not found. Install the LTS version from nodejs.org, then run 1-DOCTOR again.')
    return p


def remotion(args, check=True):
    """Run the Remotion CLI with node directly (no npx, no shell)."""
    if not os.path.isfile(REMOTION_CLI):
        sys.exit('The render packages are not installed. Run 1-DOCTOR first.')
    extra = ['--browser-executable', os.environ['DSD_BROWSER']] if os.environ.get('DSD_BROWSER') else []   # optional override
    return subprocess.run([node(), REMOTION_CLI] + args + extra, cwd=RENDER, check=check)


def say(line=''):
    print(line, flush=True)
