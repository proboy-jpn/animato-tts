# Story video pipeline

3D story videos in a blocky toy style, 1080x1920. Everything is code: no AI video credits.

- `voice/voice.py`: only the script text (the `L` block, one line per shot) is used. `voice/record.py` records it with the calm young male narrator voice, and `voice/timeline.py` aligns every word with speech recognition (`tl.json`).
- `world.js`: town, cloud town, characters, faces, props. `film.js`: one function per shot, plus captions.
- `sound.py`: music, effects and the final mix, timed from `tl.json`.

```
npm install        # also needs Playwright with Chromium, and ffmpeg
pip install kokoro-onnx soundfile numpy scipy praat-parselmouth sherpa-onnx
# models: kokoro-v1.0.onnx as voice/f.onnx, voices-v1.0.bin as voice/v.bin
#   (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0)
# and sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8 (github.com/k2-fsa/sherpa-onnx, release asr-models)
cd voice && mkdir -p l2 && python record.py && python timeline.py PATH_TO_PARAKEET
ffmpeg -y -i vo_raw.wav -af "highpass=f=80,equalizer=f=3000:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2:attack=8:release=120:makeup=1.5,alimiter=limit=0.9" -ar 24000 vo.wav && cd ..
ffmpeg -y -i voice/vo.wav -af loudnorm=I=-14:TP=-1.5:LRA=7,aresample=44100 -ac 2 mixn.wav   # voice only; for music and effects run sound.py and use mix.wav instead
node go.js sheet   # quick preview frames in sh/
bash render.sh     # gravity-town-final.mp4
```
