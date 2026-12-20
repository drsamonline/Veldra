# Audio conversion

Every sound in the game and in the kit library is Ogg Vorbis. This is how the
library was brought to that state and how to repeat it.

## Encoder

`ffmpeg-static` (7.0.2, libvorbis) installed with npm. No system package is needed
and nothing is written outside the working directory.

```
npm install ffmpeg-static --no-save
FF=./node_modules/ffmpeg-static/ffmpeg
```

## Settings

| Kind | Quality | Why |
|---|---|---|
| `sfx` | `-q:a 2` | one-shots; artefacts are masked by the event |
| `voice` | `-q:a 3` | speech needs a little more headroom |
| `ambience` | `-q:a 2` | long loops, played low under everything else |
| `music` | `-q:a 4` | the only layer a player listens to on purpose |

All output is 48 kHz stereo VBR.

```
$FF -y -i in.wav -c:a libvorbis -q:a 3 -ar 48000 -ac 2 out.ogg
```

## Result — the game

| | Before | After |
|---|---|---|
| Files | 76 | 76 |
| Size | 4.1 MB | 3.3 MB |

## Result — the kit library

Fourteen packs, 1382 files, 59.5 MB after conversion.

| Kit | Files | Before | After |
|---|---|---|---|
| freesfx | 222 | 169.3 MB | 11.1 MB |
| 250-sci-fi-sound-effects | 268 | 84.0 MB | 6.8 MB |
| rpg-sound-pack | 182 | 77.4 MB | 2.8 MB |
| warrior-voice-pack | 114 | 33.2 MB | 2.2 MB |
| win-victory-game-over-jingles | 37 | 101.8 MB | 5.1 MB |
| sci-fi-game-fx | 73 | 29.2 MB | 2.3 MB |
| cicifyre-rpg-voice-starter | 90 | 9.4 MB | 0.9 MB |
| breaks-hits-bangs | 93 | 19.0 MB | 1.1 MB |
| cluckfox-rain-and-thunder | 5 | 43.1 MB | 2.8 MB |
| frostbite-full-album-2022 | 15 | 16.4 MB | 11.0 MB |
| brainzplayz-retro-sounds-32-bit | 60 | 3.3 MB | 0.7 MB |
| sci-fi-beeps-terminals | 33 | 9.0 MB | 0.6 MB |
| platformer-action-sfx | 19 | 7.1 MB | 0.4 MB |
| magic-sound-effects | 171 | 11.8 MB | 11.8 MB |
| **Total** | **1382** | **613.0 MB** | **59.5 MB** |

## Two rules the script learned

| Case | Rule |
|---|---|
| `__MACOSX/._*` entries | Skipped. They are macOS resource forks, not audio, and they were counting as conversion failures |
| A source that is already OGG | Left untouched below 400 KB. Re-encoding a lossy file costs quality and saves almost nothing |

Each kit carries an `OGG.md` listing its converted files.

## Repeat it

```
python3 tools/tovorbis.py play/assets/audio          # in place, per-folder quality
python3 tools/packconv.py                            # the uploaded packs, into the library
```
