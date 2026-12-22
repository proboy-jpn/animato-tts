# "Everyone can see how many lies you've told" (Ray's first video)

A 62 second vertical story video, voice only. Setup and models are the same as in `../story-video`.

```
npm install
cd voice && mkdir -p l2          # put f.onnx and v.bin here (see ../story-video/README.md)
python rec.py 0 1                # records every line of lines.txt: text | pitch | speed | loudness | pause | range
python clean.py                  # removes small hisses after lines, writes vo_raw.wav
python timeline.py PATH_TO_PARAKEET   # word timings -> tl.json
ffmpeg -y -i vo_raw.wav -af "highpass=f=95,equalizer=f=250:t=q:w=1:g=-1,treble=g=2:f=7000,acompressor=threshold=-16dB:ratio=1.5:attack=12:release=160:makeup=1.2,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=44100" -ac 2 ../mixn.wav
cd .. && node go.js sheet        # preview frames in sh/
bash render.sh                   # lies-town.mp4
node pfp_go.js sheet             # profile pictures
```

The narrator uses only male stock voices (blend at the top of `voice/rec.py`).
