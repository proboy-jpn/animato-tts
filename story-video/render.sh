cd "$(dirname "$0")"; N=$(python3 -c "import json,math;print(math.ceil(json.load(open('voice/tl.json'))['total']*30))"); rm -f r?.log part[0-3].mp4
A=$((N*28/100)); B=$((N*62/100)); node go.js range 0 $A 0 > r0.log 2>&1 & node go.js range $A $B 1 > r1.log 2>&1 & node go.js range $B $N 2 > r2.log 2>&1 & wait
grep -hE 'done|ERR|FAIL' r?.log
ffmpeg -v error -y -f concat -safe 0 -i p.txt -i mixn.wav -c:v libx264 -preset medium -crf 20 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart gravity-town-final.mp4
ffprobe -v error -count_packets -show_entries stream=nb_read_packets,duration -of compact gravity-town-final.mp4; echo frames $N
