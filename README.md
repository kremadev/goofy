# Goofy Goonerr — "What if" video pipeline

Handoff doc for Claude Code (running on Kerem's PC). Everything needed to keep making, rendering and posting the **Goofy Goonerr** "what if" animations.

Each video is one self-contained HTML page (Three.js + Canvas 2D HUD + WebAudio). The page renders deterministic frames from a time value `t`, builds its own soundtrack offline, and exports itself to MP4. The MP4 goes to a public GitHub repo and gets posted to TikTok + YouTube Shorts through Metricool.

---

## 1. Hard rules (do not break these)

| Rule | Value |
|---|---|
| Length | **≥ 60 s** (creator rewards). Target ~61–62.5 s. |
| Shout sound | **Every video uses the "bombaclat" shout** (`kai_bomboclat - QuickSounds.com.mp3`, the shout itself is ~1.56 s–2.86 s of the file, silence trimmed). On-screen text: `BOMBOCLAT!` |
| Format | 1080×1920 portrait, 30 fps, H.264 + AAC, `+faststart` |
| "idea" | When Kerem says **"idea"**, Claude **picks the idea itself and makes it**. No list, no asking. Skip ideas already done (see §9). |
| Posting | Kerem allowed Claude to post finished videos without confirming captions. |
| Platforms | TikTok + YouTube Shorts. **Not Instagram** (Metricool can't publish there). |

### Captions

**TikTok** text, always this exact hashtag set at the end:

```
<Question title> <1–2 emoji> #funny #fyp #viral #tiktok #whatif #physics #science #animation #bombaclat
```

`tiktokData.title` = the question + emoji (no hashtags).

**YouTube**:
- `title`: Title Case question + emoji, e.g. `What If a Day Was Only 1 Hour? 🌍⏰`
- description (the post `text`): one funny summary line, ending with
  `#funny #fyp #viral #whatif #physics #shorts`
- `type: short`, `privacy: public`, `category: COMEDY`, `madeForKids: false`, 4–6 `tags`

---

## 2. Story format (every video follows this)

- **13 stages**, each ~4.0–4.6 s. Each stage has: `top` line, `big` number/word, 1–2 line `caption`, a scene (`field` = ground/people, `space` = planets).
- Two cartoon guys: **hero** (orange shirt) and **friend** (blue shirt). They comment in speech bubbles (lowercase, short, dumb).
- **3 shouts**: one early at the big event (rate 1.0, big red text), one mid-video (rate ~1.15), one slow-mo at the end (rate 0.62, `BOOOMBOOOCLAAAT...`).
- After the last stage: white flash → **moral card** ("Moral of the story:" + one punchline). `DUR = T_MORAL + 4.4`.
- Fade-to-black cuts between stages (0.25 s out, 0.35 s in).
- **Physics must be real.** Check every number with a quick Python calc before building, then hedge where science is fuzzy ("about", "may have", "~").

### HUD layout (y coordinates in the 1080×1920 canvas)

| Element | y |
|---|---|
| Title line 1 / line 2 (64 px, bold) | 190 / 268 |
| Extra HUD readouts (counters, "day 30", bars) | ~400–560 |
| Shout text | 1065 |
| Stage `top` (56 px) | 1190 |
| Stage `big` (124 px, 104 if > 13 chars) | 1300 |
| Caption lines (50 px) | 1412 + 64·i |

Keep important 3D stuff **between ~330 and ~1150 px**, never under the title, and don't let markers or labels clip the left/right edge. Speech bubbles are clamped to y ≤ 1110.

Colours: green `#80ed99` (good/calm), yellow `#ffd23f` (numbers), red `#ff6b6b` (bad/danger).

---

## 3. Page architecture

One HTML file:

```
<head>   styles, importmap → three@0.160.0 (jsdelivr)
<body>   #ui buttons (Preview / Record / Export MP4), <canvas id="out" 1080x1920>, #status
<script type="module">
	timeline (DEFS → STAGES, st(), stageAt(), T_FLASH, T_MORAL, DUR)
	shout loader  (base64 MP3 → AudioBuffer + loudness envelope for mouth movement)
	shared helpers (rng, M(), makePerson, pose, glowSprite, canvasTex, txt, marker, headBubble, toScreen)
	scenes        (field scene + camera, space scene + camera)
	updateField(t) / updateSpace(t)   ← pure functions of t
	drawHUD(t)
	buildAudio(ctx)   ← whole soundtrack scheduled into an OfflineAudioContext
	playback + frame(t) + window.__louder = { buildAudio, DUR, frame, shoutReady, STAGES }
</script>
<script type="module"> exporter (WebCodecs H.264 + AAC/Opus, mp4-muxer) → window.__exportMp4()
```

Key ideas:

- **`frame(t)` is pure.** No `Date.now()`, no accumulating state, no `Math.random()` at draw time. All randomness is seeded `rng(seed)` at build time. That's what makes offline rendering and still-frame previews possible.
- `frame(t)` picks the scene by stage (`stageAt(t).scene`), calls `updateField` or `updateSpace`, renders with Three, then `drawHUD(t)` copies the WebGL canvas into the 2D canvas and draws text on top.
- URL params: `?t=12.5` = still frame at that time, `?clean` = hide buttons/status, `?exportsec=N` = export only first N s, `?fps=60`.
- The shout MP3 is embedded as base64 (`__SHOUT_B64__` placeholder replaced at build time). `shoutEnv(t)` gives a 0–1 loudness used to open the hero's mouth / shake text.
- Audio is all procedural WebAudio (noise shots, tones, thumps, birds, crickets, hums) plus the shout clip, scheduled with `at(seconds)`.

---

## 4. Source layout / build system

Videos are split into three small files plus shared code:

```
<name>_part.js    timeline: DEFS (13 stages), DUR, SHOUTS list, shout loader, special times (e.g. HIT, CROSS)
<name>_scene.js   noise helpers, field scene, space scene, updateField, updateSpace, drawHUD
<name>_audio.js   body of buildAudio (ends with the shout loop, moral chime, closing brace)
build_<name>.py   stitches everything into one HTML
```

`build_<name>.py` takes **slices of `jump_body.js`** for the shared parts (1-indexed line ranges):

| Lines of `jump_body.js` | What |
|---|---|
| 1–20 | header (imports, W/H, canvas, params) |
| 68–140 | shared helpers (renderer, makePerson, pose, txt, marker, bubbles…) |
| 435–498 | overlay + audio helpers (`src`, `gain`, `biq`, `tone`, `noiseShot`, `thump`, `bird`…) up to the start of buildAudio body |
| 544–580 | playback, `frame(t)`, `window.__louder` |

Then wraps it with `src_nograv.html` lines `[:30]` (head + UI, title replaced) and `[584:]` (the exporter script), and swaps in the base64 shout.

```python
J = open('jump_body.js').read().split('\n')
sl = lambda a, b: '\n'.join(J[a-1:b]) + '\n'
body = (sl(1, 20) + open('x_part.js').read() + sl(68, 140) + open('x_scene.js').read()
	+ sl(435, 498) + open('x_audio.js').read() + sl(544, 580))
ng = open('src_nograv.html').read().split('\n')
head = '\n'.join(ng[:30]).replace('<title>No Gravity 1 Second</title>', '<title>X</title>')
out = head + '\n' + body + '\n'.join(ng[584:])
open('x.html', 'w').write(out.replace('__SHOUT_B64__', open('shout.b64').read().strip()))
```

`shout.b64` = base64 of the trimmed shout MP3:

```
ffmpeg -i "kai_bomboclat - QuickSounds.com.mp3" -ss 1.56 -to 2.86 -c:a libmp3lame -b:a 128k shout.mp3
base64 -w0 shout.mp3 > shout.b64
```

**Easiest way to start a new video:** copy the newest trio (`day_*` or `sun_*`), rewrite DEFS/SHOUTS, rewrite the scenes, rewrite the audio. Older videos (`hole_body.js`, `spin_body.js`, `friction_body.js`, `ant_body.js`) are single-file bodies from before the split. Same structure, just not split.

### Useful scene building blocks already written

- `makePerson(shirt, pants, skin)` → `{root, g, head, shL, shR, …}`, `pose(p, 'stand' | 'flail' | 'up', t, env)`
- Earth with fbm vertex colours (`IcosahedronGeometry(1, 40)` + flat shading), atmosphere back-side sphere
- Moon with craters (`moon_scene.js` `moonGeo`)
- Saturn-style banded rings (`rings_scene.js` `makeRing`)
- Sun with fbm canvas texture + glow sprites (`sun_scene.js`)
- Stars dome (Points, `sizeAttenuation: false`), snow, sand, speed streaks
- Crowd of 30+ people (`day_scene.js`), instanced crowd of thousands (`jump_scene.js`)
- Trees, palms, beds, rockets, telescopes, flags…

---

## 5. Rendering on the PC (the fast way)

Use **`goofy.py`** (`install_goofy.sh` sets it up on Arch: ffmpeg, rclone, a venv with Playwright + Chromium).

```
goofy one_hour_day.html --no-upload       # → ~/Videos/goofy/one_hour_day.mp4
goofy *.html --no-upload                  # batch
goofy x.html --seconds 5 --no-upload      # quick test of first 5 s
```

It opens the page in Chromium with the GPU, calls `window.__exportMp4()`, waits for the download, then re-muxes audio to AAC (Chrome on Linux only writes Opus) with `+faststart`. With a real GPU this takes minutes, not the 30–40 min the cloud container needed.

### Fallback: frame-stepping render (no WebCodecs / no GPU)

What the cloud runs used: Playwright opens `?clean`, then for each frame `i` calls `__louder.frame(i/30)` and grabs `canvas.toDataURL('image/jpeg', 0.92)` → `frames/f%05d.jpg`. Two workers split the range in half. Audio comes from rendering `buildAudio` in an `OfflineAudioContext` (48 kHz stereo) inside the page and writing a WAV. Then:

```
ffmpeg -framerate 30 -i frames/f%05d.jpg -i x.wav -c:v libx264 -preset veryfast -crf 18 \
	-pix_fmt yuv420p -c:a aac -b:a 160k -ar 48000 -ac 2 -shortest -movflags +faststart x.mp4
```

Frame count: `N = int(DUR * 30) + 1`. Serve the folder with `python3 -m http.server 8765` (modules need http, not `file://`, when three is loaded from a local `node_modules` copy).

---

## 6. QA before rendering the whole thing

1. **Physics check** in Python first (orbital speeds, energies, times…).
2. **Still previews**: load `?t=<time>&clean`, screenshot at 1080×1920, for ~2 times per stage. Make a contact sheet (PIL, 216×384 thumbs, 8 per row) and look at it.
3. Checklist, these went wrong before:
	- object/character hidden under the title or off the left/right edge (portrait FOV is narrow, horizontal half-FOV ≈ 13° at vfov 45)
	- marker labels clipping the screen edge → change marker side (`1`, `-1`, `0` = auto)
	- things seen edge-on / behind the camera (e.g. a line in a plane the camera looks along)
	- glow sprites filling the whole screen when the camera gets close
	- labels overlapping each other or the speech bubbles
	- stage lighting too dark to see the characters
	- an object visible for only half a second (e.g. a plane crossing too fast), so slow it down
	- a camera `up` vector left over from a previous stage (reset `cam.up` every frame)
4. After rendering: `ffprobe` duration (must be ≥ 60), `ffmpeg -vf "fps=1/4,scale=216:384,tile=8x2"` grid of the final MP4, `volumedetect` (mean around −22…−26 dB, max around −6 dB).
5. If only one stage is broken, fix it and re-render **only that frame range**, then re-encode.

---

## 7. Hosting + posting

### Host the MP4

Public repo **`kremadev/goofy`**, folder `videos/`:

```
cp x.mp4 ~/goofy/videos/ && cd ~/goofy && git add videos/x.mp4 && git commit -m "Add x video" && git push
curl -sI https://raw.githubusercontent.com/kremadev/goofy/main/videos/x.mp4 | head -1   # expect 200
```

Metricool pulls the file from that raw URL. (Google Drive via rclone also works, which is what `goofy.py` uploads to by default.)

### Post with Metricool (MCP connector)

- Brand / `blogId`: **`7544363`**, timezone **`Europe/Berlin`**
- Two separate `createScheduledPost` calls, scheduled ~5–6 min ahead, `autoPublish: true`:
	- one with `providers: [{network: "tiktok"}]` + `tiktokData`
	- one with `providers: [{network: "youtube"}]` + `youtubeData`
- `media: ["https://raw.githubusercontent.com/kremadev/goofy/main/videos/x.mp4"]`
- ~2 min after the publish time, `getScheduledPosts` for that window: status should be `PUBLISHED` with a `publicUrl`. Send Kerem both links (in code blocks) and a joke.

Example `info` for TikTok:

```json
{"autoPublish":true,"draft":false,"descendants":[],"firstCommentText":"","hasNotReadNotes":false,
 "media":["https://raw.githubusercontent.com/kremadev/goofy/main/videos/x.mp4"],"mediaAltText":[],
 "providers":[{"network":"tiktok"}],
 "publicationDate":{"dateTime":"2026-12-15T19:00:00","timezone":"Europe/Berlin"},
 "shortener":false,"smartLinkData":{"ids":[]},
 "text":"What if X? 🌍 #funny #fyp #viral #tiktok #whatif #physics #science #animation #bombaclat",
 "tiktokData":{"privacyOption":"PUBLIC_TO_EVERYONE","title":"What if X? 🌍","autoAddMusic":false,"isAigc":false,
  "disableComment":false,"disableDuet":false,"disableStitch":false,
  "commercialContentThirdParty":false,"commercialContentOwnBrand":false}}
```

YouTube is the same, but with `"providers":[{"network":"youtube"}]`, the description as `text`, and:

```json
"youtubeData":{"title":"What If X? 🌍","type":"short","privacy":"public",
 "tags":["what if","physics","animation","funny"],"category":"COMEDY","madeForKids":false}
```

### ⚠️ Metricool limit

Since **Nov 14 2026** every publish fails with `"You have reached your Metricool account limit."` Scheduling succeeds; the error only shows at publish time. Fix = upgrade the plan or wait for the monthly reset. Check one post actually goes `PUBLISHED` before mass-posting.

---

## 8. Backlog: made but NOT posted (as of Nov 25 2026)

| File | Title | Moral |
|---|---|---|
| `videos/earth_rings.mp4` | What if Earth had rings like Saturn? 🪐🌍 | Saturn got lucky. |
| `videos/fall_into_sun.mp4` | What if you tried to fall into the Sun? ☀️🧑‍🚀 | The Sun is hard to hit. |
| `videos/one_hour_day.mp4` | What if a day was only 1 hour? 🌍⏰ | 24 hours is perfect. |

All three are in `kremadev/goofy`. Their failed Metricool posts can be deleted or re-created.

---

## 9. Ideas already done (don't repeat)

- Your voice gets 2× louder every minute
- You get faster every minute
- You get taller every minute
- The Moon crashes into Earth
- A black hole
- No gravity for 1 second
- Flat Earth
- Last man on Earth
- Everyone disappears
- You could see WiFi
- Friction disappeared
- Earth stopped spinning for 1 second
- You were the size of an ant
- Jump into a hole through the Earth
- Air got thicker
- Earth was a cube
- Everyone on Earth jumped at once
- The Moon disappeared
- Earth had rings
- Fall into the Sun
- A day was only 1 hour

### Unused ideas (pick from these, or invent new ones)

- The oceans drained
- You sneezed in space
- It rained for a whole year
- Earth was twice as big
- Everyone on Earth flushed at once
- The speed of light was 50 km/h
- You dug straight down forever
- Earth had no atmosphere for 5 seconds
- You lived on Mars for a day
- The Sun turned off

---

## 10. Gotchas

- Portrait framing: in Three.js, `fov` is **vertical**. At 9:16 the horizontal view is ~56% as wide, so wide scenes need the camera further back or rotated (`camera.up = (-1,0,0)` to lay an orbit vertically on screen).
- Camera looking along −x has screen-right = −z. Easy to get labels on the wrong side.
- `glowSprite` sizes are in world units; up close they eat the screen.
- `RingGeometry` lies in XY. Rotate `-π/2` about X for an equatorial ring in XZ.
- Fog affects sprites and lines unless `fog: false`.
- Re-check `?t=` previews after every camera change, because the cut fades make frames near stage boundaries look dark (that's fine, not a bug).
- Shout `stop` must be at the stage end so slowed shouts don't bleed into the next stage.
- Keep total stage time ≥ 55.6 s so DUR (stages + 0.45 + 4.4) is ≥ 60.
