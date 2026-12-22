# Story video pipeline

3D story videos in a blocky toy style, 1080x1920. Everything is code: no AI video credits.

- `voice/voice.py`: the script (one line per shot), narration and word timings (`tl.json`). `fix.py` re-records lines that need pauses. Run it before `voice.py`.
- `world.js`: town, cloud town, characters, faces, props. `film.js`: one function per shot, plus captions.
- `sound.py`: music, effects and the final mix, timed from `tl.json`.

```
npm install                      # also needs Playwright with Chromium, and ffmpeg
pip install kokoro-onnx soundfile numpy
# put kokoro-v1.0.int8.onnx as voice/k.onnx and voices-v1.0.bin as voice/v.bin
# (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0)
(cd voice && python fix.py && python voice.py) && python sound.py
node go.js sheet                 # quick preview frames in sh/
node go.js range 0 1889 0        # full render to part0.mp4, 30 fps
ffmpeg -i part0.mp4 -i mix.wav -af loudnorm=I=-14:TP=-1.5 -c:v copy -c:a aac out.mp4
```
