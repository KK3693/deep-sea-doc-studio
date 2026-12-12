# Deep-sea doc studio: free Claude skill

Make narrated animal documentaries in the measured **Depth Theory style** with Claude: dark water, one key light,
about 18 scene changes a minute, a calm low narrator. Every style number was measured on every frame of 11 videos
(293,061 frames at 30 fps), and a free check tells you PASS or FIX on your own video.
Not affiliated with Depth Theory; it copies the craft and the numbers, never the content.

![Frames from the example episode](docs/preview.jpg)

## What it makes

- A researched, fact-checked documentary script built to the measured structure: a cold open with a "rule" that
  breaks, the animal named about 30 seconds in, a promise line at ~9 %, rewatch moments every ~90 seconds.
- A free narrator voice (Kokoro, open source, runs on your PC) matched to the reference narrator's pitch and pace,
  plus a music bed mixed ~19 dB under the voice.
- Every frame drawn in code (Remotion: React + SVG). No image or video generator, no stock footage, no editing app.
- A pass/fail **CHECK** on any MP4: scene changes per minute, longest stretch without a cut, opening brightness,
  near-black share, contrast, saturation, teal colour, loudness, true peak, black screens.
- A worked example: the oceanic whitetip opening (1:38 at 2560x1440), check result **PASSED**.

You need: a paid Claude plan (Pro is enough), and two free programs: **Node.js** and **Python**.

## Install (about 20 minutes, Windows)

1. **Download this folder.** On this page: **Code → Download ZIP**.
2. **Unblock it.** Right-click the zip → **Properties** → tick **Unblock** → **OK**.
   (Windows blocks scripts that came from the internet; this one click allows them.)
3. **Extract it.** Right-click the zip → **Extract All** → choose your Desktop. Open the new folder until you see
   `1-DOCTOR.bat` (Windows puts a `deep-sea-doc-studio-main` folder inside another one); that is "this folder" below.
4. **Install Node.js.** [nodejs.org](https://nodejs.org) → the **LTS** download → run it, click Next to the end.
5. **Install Python 3.12.** [python.org/downloads](https://www.python.org/downloads/) → Python 3.12 →
   **Windows installer (64-bit)**. On the first screen, tick **Add python.exe to PATH**, then **Install Now**.
6. **Run the doctor.** Double-click **`1-DOCTOR.bat`**. The first run downloads about 600 MB (the free voice model,
   the render browser and packages). Every line should say PASS, ending with `ALL 9 CHECKS PASSED`.
   Any FAIL line tells you the fix.
7. **Add the skill to Claude.** In Claude: **Customize → Skills → + → Create skill → Upload a skill** → choose
   **`deep-sea-doc-studio.zip`** from this folder. (Code execution must be on: Settings → Capabilities.)
8. **Connect the folder.** In the Claude desktop app, start a chat → **+** → **Add folder** → choose this folder.
   Type: `Set up the deep sea doc studio skill from this folder.`

## Try the example first

Double-click, in order:
1. **`2-VOICE.bat`**: the free voice reads `episode/script.txt`, then the music bed and mix (about a minute).
2. **`3-RENDER-TEST.bat`**: renders the first 30 seconds at 2560x1440 and checks it. Every line should PASS.
3. **`4-RENDER-ALL.bat`**: renders all 1:38 to `out/episode.mp4` and checks it (roughly 5-15 minutes on a laptop).

## Make your own episode

In the Claude chat with the folder connected:
1. `Make a sixty second cold open about [a sea animal], in the Depth Theory style.`
2. Claude researches it, writes `episode/script.txt`, audits it, and waits for your okay.
3. Double-click `2-VOICE.bat`. Claude reads the timing and builds the shots in `render/src/`.
4. Double-click `3-RENDER-TEST.bat`. Claude reads `check/report.txt` and fixes anything marked FIX.
5. Double-click `4-RENDER-ALL.bat`. Your video is `out/episode.mp4`.

## Check any video

Put one or more `.mp4` files in the `check` folder and double-click **`5-CHECK.bat`**.
Each video gets PASS or FIX per line and a final **PASSED** or **N TO FIX** (saved in `check/report.txt`).

## Mac or Linux

The `.bat` files are for Windows. On a Mac or Linux, run the same steps from a terminal in this folder:
`python3 tools/doctor.py`, `python3 tools/voice.py && python3 tools/music.py`, `python3 tools/render.py test`,
`python3 tools/render.py all`, `python3 tools/check.py`.

## What's inside

| Path | What |
|---|---|
| `1-…5-*.bat` | the launchers |
| `deep-sea-doc-studio.zip` | the skill to upload to Claude (same text as `skill/deep-sea-doc-studio/SKILL.md`) |
| `episode/` | the current episode: `script.txt`, `cues.json` (music), `pronunciations.json` |
| `render/` | the Remotion project: graphics kit, shark, diver, maps, every shot, the edit (`src/Full.tsx`) |
| `tools/doctor.py` | checks and installs everything |
| `tools/voice.py`, `tools/music.py` | free voice, music bed, mix (true peak limited to -1.5 dBFS) |
| `tools/render.py`, `tools/check.py` | render, and the measured PASS / FIX check |
| `examples/oceanic-whitetip/` | the example: full 18-minute script, research sheet with sources, the edit |

## Troubleshooting

- **"Python was not found"**: reinstall Python 3.12 and tick **Add python.exe to PATH** on the first screen.
- **A FAIL line in the doctor**: it says the fix; run `1-DOCTOR.bat` again after fixing.
- **Windows protected your PC** when opening a `.bat`: you skipped step 2. Unblock the zip and extract it again.
- **Render is slow**: close other programs. Rendering is safe to stop and start again.
- Anything else: open an issue on this repo with the window's text.

## Licences

- Code and skill text: MIT (`LICENSE`).
- Remotion (installed by the doctor) is free for individuals and companies of up to 3 people; bigger companies need a
  [Remotion company licence](https://www.remotion.dev/docs/license/faq).
- Kokoro voice model (downloaded by the doctor): Apache 2.0. kokoro-onnx: MIT.
- Montserrat font: SIL Open Font License (`render/public/OFL-Montserrat.txt`).
- Map coastlines: Natural Earth (public domain) via world-atlas.
- All art, the shark, the diver and the example script are original.
