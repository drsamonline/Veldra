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

Five packs, 491 files, converted from WAV and MP3 at quality 3.

| Kit | Files | Before | After |
|---|---|---|---|
| freesfx | 222 | 169.3 MB | 11.1 MB |
| warrior-voice-pack | 114 | 33.2 MB | 2.2 MB |
| cicifyre-rpg-voice-starter | 90 | 9.4 MB | 0.9 MB |
| brainzplayz-retro-sounds-32-bit | 60 | 3.3 MB | 0.7 MB |
| cluckfox-rain-and-thunder | 5 | 43.1 MB | 2.8 MB |
| **Total** | **491** | **258.3 MB** | **17.7 MB** |

Each kit carries an `OGG.md` listing its converted files.

## Repeat it

```
python3 tools/tovorbis.py play/assets/audio          # in place, per-folder quality
python3 tools/packconv.py                            # the uploaded packs, into the library
```
