---
name: deep-sea-doc-studio
description: Plan, research, script, voice and render narrated 2D motion-graphic creature documentaries in the measured Depth Theory style (dark water, one key light, 18 scene changes a minute), with a free voice and a pass/fail check. Works with the deep-sea-doc-studio folder.
---

# Deep-sea doc studio

Long-form (10-18 min, 16:9, 2560x1440, 30 fps) narrated documentaries about one dangerous animal, told to "you",
drawn as FLAT 2D VECTOR MOTION GRAPHICS in code (React + SVG in Remotion), never with an image or video generator.
Every style number below was measured on every frame of 11 Depth Theory videos (293,061 frames at 30 fps) and on the
"most replayed" graphs of the 11 that have one. Not affiliated with Depth Theory: copy the craft and the numbers, never their stories,
lines, jokes, characters, music or shots.

## The folder (what the person has on their computer)

The person downloaded the free `deep-sea-doc-studio` folder from GitHub and ran `1-DOCTOR.bat` (it must end with
`ALL 9 CHECKS PASSED`). In the Claude desktop app they connected that folder to this chat. You write files in it;
the person double-clicks the numbered launchers; you read the results back from the folder.

| Path | What | Who writes it |
|---|---|---|
| `episode/script.txt` | the narration (format below) | you |
| `episode/cues.json` | music moods, booms, swells (format below) | you |
| `episode/pronunciations.json` | `{"word": "how to say it"}` for the voice | you |
| `render/src/*.tsx` | the picture: `Full.tsx` (the edit), `kit*.tsx` (graphics kit), `shark.tsx`, `diver.tsx`, `ColdOpen.tsx`, `Reel.tsx` (shots) | you |
| `render/src/fulltl.json` | the timeline, one row per sentence | `2-VOICE` (never edit by hand) |
| `out/test.mp4`, `out/episode.mp4` | renders | `3-RENDER-TEST`, `4-RENDER-ALL` |
| `check/report.txt` | PASS / FIX against the measured numbers | `3`, `4`, `5-CHECK` |
| `examples/oceanic-whitetip/` | a complete example: script, research sheet, the edit | reference |

Launchers (tell the person exactly which one to double-click next, and wait for them):
1. `1-DOCTOR.bat`: checks and installs everything (Python packages, FFmpeg, Node packages, render browser, free voice model).
2. `2-VOICE.bat`: free voice from `episode/script.txt`, then the music bed and mix (`render/public/full_mix.wav`).
3. `3-RENDER-TEST.bat`: renders the first 30 s at full quality and checks it. ALWAYS before the full render.
4. `4-RENDER-ALL.bat`: renders the whole episode to `out/episode.mp4` and checks it.
5. `5-CHECK.bat`: checks `out/episode.mp4` and any `.mp4` in `check/`.
If a launcher fails, ask the person to paste the window's text, fix the cause, and have them run it again.
If you cannot write to the folder (no folder connected), give each file as a download with the exact path to save it.

The example episode is already set up: `2-VOICE` -> `3-RENDER-TEST` -> `4-RENDER-ALL` reproduces our 1:38 oceanic
whitetip opening (check result: PASSED). Suggest it as the first run.

## Pipeline (one episode; nothing moves on until its step passes)

1. **Topic + title.** Use the topic rules below. Title formula: "Why You'd Never Want To Meet A [animal]".
   Alternatives: "Would A [hero animal] Survive Every [era/place]?", "Why [animal]s Get Deadlier The Deeper You Go".
   Never a hero-less "you in every X", never an inverted "why it never hunts you".
2. **Research sheet** (15-25 web lookups; open every page you cite). Per chapter 2-4 facts with year + place + number +
   source URL; 2+ studies from the last 12 months; 3-6 named human incidents with dates; 2+ inflated internet numbers to
   bust; official survival guidance. Save as `episode/research.md`. Every number in the script traces to it.
3. **Script** to the beat map and word budget below. Write it in `episode/script.txt` format.
4. **Audit** with the checklist below; fix every FIX yourself. Show the person the script and wait for their okay.
5. **Voice + music**: write `episode/cues.json`, then the person runs `2-VOICE`. Read the words/s it prints (target 2.6-2.8).
6. **Shot plan + build** in `render/src/` (rules below). Draw any new animal or character first, as a small test.
7. **30-second test**: the person runs `3-RENDER-TEST`. Read `check/report.txt`. Every opening line must PASS and the
   person must like what they see. Fix and repeat; if the same line fails twice, stop and show the numbers and two options.
8. **Full render**: `4-RENDER-ALL`, then read the report. Fix only what failed.
9. **Thumbnail** (rules below; the `Thumbnail` composition gives a clean animal frame) and an upload pack: title + 2
   alternates, description with sources, chapters, tags, pinned comment.

## episode/script.txt format

```
# Title (ignored)
## Cold open                 <- a new beat
Imagine this. You're floating in a life vest, alone, in the middle of the ocean. ...   <- one paragraph per block

Then you look down. ...      <- a blank line starts a new paragraph
Those aren't lights. [pause] They're the tips of its fins.   <- [pause] = 0.3 s extra (before a reveal)
* lines starting with * or > are notes, not spoken
```
Sentences split on `. ? !` followed by a capital letter. Write numbers as words ("four hundred kilometres").
Pauses are automatic: 0.6 s after a sentence, 0.85 s after a paragraph, 1.3 s after a beat (these match the reference
when measured the same way: start of a sentence's last word to the next sentence, about 1.0-1.2 s).

`episode/cues.json`: `{"sections": [{"t": 0, "mood": "dark"}, {"t": 38.4, "mood": "dark"}], "hits": [33.7, 91.7], "swells": [38.4]}`.
Moods: dark, tension, wonder, sober. Hits = sub-bass booms on reveals and the promise line (about one per 25-40 s in
the opening, fewer later). Times are seconds in the voice: after a first `2-VOICE`, read `render/src/fulltl.json`,
set the cues, and have the person run `2-VOICE` again (same voice, new mix).

## How the edit works (render/src/Full.tsx)

- `fulltl.json` rows: `{pi, bi, text, start, end}` (paragraph index, beat index, seconds).
- Each sentence is one shot; a sentence of 4 s or more becomes 2 shots (8.5 s+: 3). Better: list it in `SPLITS` with
  offsets at its comma pauses, so every card lands on its word. Each shot starts 2 frames before its sentence.
- `P[pi]` = the shot recipes for paragraph `pi`, used in order. `KEY` = recipes for a sentence containing a phrase
  (overrides P). When a list runs out, `FILL` pools supply varied B-roll so no shot repeats.
- Shots: `ColdOpen.tsx` (look up, wide, waterline, map, rule, tilt-down, legs, deep, below-you), `Reel.tsx` (reveals,
  size, ships, torpedo, choice tiles, fin chart, night sea), `Full.tsx` (SharkPass, SharkClose, TitleShot, HullFollow,
  SurfaceFin, DiverShark, QuoteShot, PolaroidShot, DepthShot...). Kit: `kit.tsx` (Water, Overlay, Title, Kicker,
  Callout, Measure, DepthRuler, DeepLight), `kit2.tsx` (MapCard with real coastlines, WorldRange, Polaroid, QuoteCard,
  PilotWhaleScene, StadiumCount, Longline, DNATree, BoatLadder), `kit3.tsx` (YearCard, MythCard, Stamp, FinIDs,
  BigCounter, TimeDial, StepsList, Breach, Tagging, DiverDeck, IconGrid, Receipt, EndScreen).
- A new animal: write `<animal>.tsx` on the pattern of `shark.tsx` (one SVG component with `x, y, scale, lit, swim`
  props), then a close-up and a pass shot for it. Keep the example files in `examples/oceanic-whitetip/` untouched.
- To preview while building, the person can run `npx remotion studio` in `render/` (optional).

## Animal + character design rules

- "Looks like a toy" causes: soft blobby curves, a tail that wags up/down in a side view, a smiling mouth line, an even
  flat fill, a line above the eye (reads as an angry frown). Fixes: anatomical silhouette with concave trailing edges on
  fins; 6 px outline at 2560; jagged countershading boundary; eye in a darker socket with a catch-light; short mouth
  under the snout with 3-4 tiny teeth tips; scars + soft blurred mottling; belly shadow and a darker tail end.
- Side-view swimming: the tail sweeps TOWARD/AWAY from the camera (horizontal scale 0.66-1.0 + small skew, ~0.45 Hz),
  body pitch +-1.2 deg, pectorals +-2.5 deg. Never rotate the tail in-plane.
- Impact comes from staging: emerge from the dark (haze 0.75 -> 0 over 1.5 s), backlit silhouette from below, close-ups
  where the head fills half the frame, a boom on the reveal.
- People: scuba diver = dark suit with lighter panels, mask with glass highlight, hood, regulator, silver tank, yellow
  fins, bubbles, cool rim light; characters face what they react to.

## Topic rules (live scan of the reference channel, Dec 2026: 17 videos, 20.6M views in 7 weeks)

- WIN: a famous animal people think they understand (or think is harmless) + a surprising danger to "you" + a famous
  dated incident (a shipwreck, an expedition, a dated attack). Their 10.5M, 1.7M and ~1M videos all fit this.
- LOSE: extinct and over-covered animals, slow animals with no famous incident, a swarm or abstract idea, a place
  instead of an animal, hero-less eras, inverted titles. These got 31K-110K.
- Length: 10-12 min for a new channel; 16-18 min once viewers return.
- Rewatch magnets (the "most replayed" peaks sit at 30-80 % of runtime, 3-4 per video). Plant one every ~90 s there:
  1. the line that opens a real incident with an exact date; 2. a dry, deadpan joke right after a big scary fact;
  3. a survival choice the viewer must make before you give the answer; 4. one hard real statistic, said plainly;
  5. the first full look at the animal's weapon. Write every line fresh: copy the function, never the words.
- The cold open is rewatched too: give it a visual payoff in its first 10 s. Viewers leave in the last 10 %: keep the
  bookend + call to action under 60 s.

## Pace targets (newest reference uploads)

Shot length p10 / median / p90 = 1.25 / 2.8 / 6.0 s; 1.1-1.2 scene changes per sentence; about 18 per minute.
~86 % of shots have a camera move (push-in 48 %, pull-out 28 %, pan 10 %, static 14 %). Change framing AND background
brightness between neighbouring shots, or the cut does not register (dark-to-dark cuts are invisible).

## Beat map (median start as % of runtime, from 11 reference scripts)

| # | Beat | Starts | 10 min (~1,700 words) | 16-18 min (~2,800 words) |
|---|---|---|---|---|
| 1 | Cold open: "Imagine this", second person, exact place/depth/temperature, a comfortable "rule" that breaks; animal named by ~30 s | 0 s | 80 | 140 |
| 2 | Why it's different: 3-4 escalating claims (last about humans), an open-loop trailer, promise line ("So let's find out exactly why you'd never want to meet one.") | promise at ~9 % | 100 | 120 |
| 3 | "So how big is it, really?" human-scale comparisons + "This is what it looks like" full reveal | ~10 % | 120 | 160 |
| 4 | 2-4 mechanism chapters (diet, weapons, senses, hunting): a pivot line, 2-4 dated facts, a deadpan button; plant callbacks | 12-45 % | 450 | 800 |
| 5 | Human record: named incidents in date order, escalating; deaths told soberly | ~40-55 % | 200 | 450 |
| 6 | Survival sim: "So let's say it's you." Options, each killed with a fact; official guidance; the right procedure | ~60 % | 280 | 650 |
| 7 | Twist ("This is where the story flips") | ~67 % | 150 | 150 |
| 8 | Reversal: "So who should really be afraid of whom?" (bycatch, fishing, habitat), numbers | ~75-90 % | 200 | 300 |
| 9 | Bookend: callback to the cold-open image and the rule; self-deprecating last line | ~95 % | 80 | 100 |
| 10 | Call to action: ask for the next animal in the comments, end screen | last 11-13 s | 40 | 40 |

## Line-level rules

- Pace 2.7 words/s (2.5 world-building, 2.85 fact runs); 10-14 words per sentence; 6+ chapters open with a plain question.
- Open-loop trailer: "By the end of this you'll know X, why Y, and exactly what you'd do if..." Lead with the misconception.
- First-person research honesty: "We went looking for the source of that number, and there isn't one."
- One two-beat refrain coined in the open, repeated mid-video and as the last line.
- Every number gets a human-scale analogy (bus, piano, small car, bag of sugar, city-to-city distance).
- Hedge: around, roughly, one study estimated, most likely. Myth-bust shape: "You'll read online that X. Nobody has
  ever tested that." then the real number. A deadpan button every 45-60 s; no jokes inside a fatal incident.
- Camera-direction lines the edit obeys: "This is what it looks like." "Look at those fins."
- Signature lines of the reference are theirs: keep the function, change the words. Picture this -> "Imagine this";
  So let's talk about why -> "So let's find out exactly why"; First, the size -> "So how big is it, really?";
  And it looks like this -> "This is what it looks like"; Pick one before I tell you -> "Choose now, before I give you
  the answer"; the honest verdict -> "the bottom line"; But here's the surprising part -> "This is where the story
  flips"; So who's really in danger here? -> "So who should really be afraid of whom?"; Not because it's a monster ->
  "it has nothing to do with being a monster". Also avoid their stock asides about reading the comments, the question
  "we're all thinking", and a predator having "all the time in the world".
- Cold-open rule device: state a rule the viewer relies on, break it with the reveal, pay it off in the bookend
  ("Remember the rule from the start?").

## Audit checklist (PASS/FIX each; fix before the voice)

1. First word at 0 s; second-person open with 3+ concrete sensory specifics and a stated rule.
2. Animal named within ~30 s and by 10 % of runtime; promise line at 4-16 %. Count words / 2.7; never estimate.
3. 3-4 escalating trailer claims; an open loop paid off in the bookend.
4. Every chapter: pivot opener, 2-4 dated facts with sources, one analogy per number, one joke.
5. 2+ studies from the last 12 months; 2+ myth-busts; 3+ named, dated incidents.
6. Survival sim at 40-86 %, with official guidance and the right procedure.
7. Twist present; reversal names a human-caused threat with numbers.
8. Refrain 3 times; 2+ callbacks paid off.
9. Bookend calls back to the cold-open image; call to action in the last 15 s.
10. 2.7-2.9 words/s; median sentence 10-14 words; no reference lines; 6+ chapter questions.
11. Fact pass: every number re-opened at its source; species vs group figures not mixed; uncertain IDs hedged.
12. You approve the script yourself before showing it; never hand an unreviewed script to the person.

## Visual targets (every frame of 11 reference videos; `check.py` tests these)

Art: flat vector shapes with a soft gradient and thin dark outlines (~4 px at 2560, #03080C); animals side-on, small
eye, surface texture; people as outlined figures with a cool rim light; real people as an illustrated figure in a
taped polaroid. Water = near-black navy (centre ~#0C222B, edge ~#010407) with ONE strong cool key light per shot
(torch cone, surface glow, boat lamp, moon; key colour ~#8FE6F0), 2-3 shafts near the key, soft bokeh + fine specks,
moving film grain (~7 %), vignette 0.55-0.7. Accents: red #D64545 danger, green #4CC38A ticks/"the rule", yellow #E8B84A letters.

| Metric (0-1) | Median | Range |
|---|---|---|
| Opening 30 s: luma / near-black px / contrast / saturation | | 0.07-0.16 / 43-78 % / 0.06-0.14 / 0.57-0.78 |
| Whole video luma | 0.20 | 0.07-0.34 (deep 0.07-0.13, shallow 0.28-0.34) |
| Contrast (luma std) | 0.128 | 0.083-0.164 |
| Saturation | 0.64 | 0.39-0.71 |
| Mean R / G / B | 0.11 / 0.22 / 0.25 | G = B >> R (teal) |
| Scene changes per minute | 13.8 all, ~18 newest | target 16-21 |
| Loudness / true peak | | -14 LUFS / -1 dBFS or lower |

Keep near-black (60 %+ pixels under 8 %) only for the "rule breaks" moment; every other shot needs a key light.
Hard cuts by default; a dip through black (~11 frames) only at chapter turns and time jumps. No whip pans or glitches.
Camera: push-in ~0.14 %/frame eased; reveals 0.3-0.8 %/frame for 2-6 s; openings pull out ~0.1 %/frame; no shake.
Type: Montserrat. BIG titles = plain white ExtraBold caps with a soft shadow, no pill. Small callouts get a compact dark
pill. Measurements = yellow dashed line + yellow caps label. No running subtitles.
Audio: speech about -16.7 dB, music bed about 19 dB under it the whole way, bed centroid ~500 Hz (tonal pads, not
rumble), key G# minor, sub-bass booms on reveals. Narrator: calm low male voice, median pitch ~106 Hz.

## Thumbnail rules (a different style from the video)

Black-and-white scratchboard/engraving of the animal on pure black, filling the right 55-70 %, mouth or eye facing
left; a tiny diver bottom-left (~5 % of height) with a torch beam toward it; a red hand-drawn curved arrow from the
text to the diver; 2-3 words top-left in heavy condensed caps, white with the last word red + "..", usually ending on
"YOU" (the pattern "IT [VERB]S YOU.."; write your own verb). Red is the only colour. The thumbnail promises a threat to "you"; the
title names the animal.
