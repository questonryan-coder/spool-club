#!/bin/bash
# Shipping encode: from the treated 4K master (video) + SOURCE audio stream-copied (Nov 26 law).
# 2 segments x 5s, video only; audio muxed at final assembly. Web bitrate: CRF 21, maxrate 12M.
set -u
cd "$(dirname "$0")"
SRC=../../intro.mp4
MASTER=spool-intro-master-4k.mp4
WORK=work
X264="-c:v libx264 -preset fast -crf 21 -maxrate 12M -bufsize 24M -threads 2 -x264-params rc-lookahead=16:ref=2 -r 24"

build_seg () { # $1=start $2=dur $3=out
  for try in 1 2 3; do
    ffmpeg -v error -y -ss "$1" -t "$2" -i "$MASTER" -an $X264 "$3" && return 0
    echo "ship seg $3 attempt $try failed (exit $?), retrying..." >&2
    sleep 5
  done
  return 1
}

build_seg 0 5    "$WORK/ship1.mp4" || exit 1
build_seg 5 5.03 "$WORK/ship2.mp4" || exit 1

printf "file '%s'\n" "ship1.mp4" "ship2.mp4" > "$WORK/concat-ship.txt"
(cd "$WORK" && ffmpeg -v error -y -f concat -safe 0 -i concat-ship.txt -c copy ship-video.mp4) || exit 1

ffmpeg -v error -y -i "$WORK/ship-video.mp4" -i "$SRC" -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart spool-intro-ship-4k.mp4 || exit 1
echo "SHIP DONE"
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height -show_entries format=duration,size -of default=noprint_wrappers=1 spool-intro-ship-4k.mp4
