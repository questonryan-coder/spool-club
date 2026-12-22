#!/bin/bash
# Spool Club intro upgrade — treated 4K master build (segmented, memory-lean, workspace-local).
# Source: ../../intro.mp4 (960x540, 24fps, 10.03s, H264+AAC) — design/edit/timing untouched.
# Chain (uniform across all 4 segments): light denoise -> lanczos 4K -> unsharp -> fine grain alls=2.
# Segments are VIDEO ONLY; source audio is muxed back at final assembly (Nov 26 law).
# NOTE: /tmp is a 512MB tmpfs on this box — all intermediates live in ./work (workspace disk).
set -u
cd "$(dirname "$0")"
SRC=../../intro.mp4
WORK=work
mkdir -p "$WORK" proof
VF="hqdn3d=1.2:1.2:5:5,scale=3840:2160:flags=lanczos+accurate_rnd,unsharp=5:5:0.8:3:3:0.2,noise=alls=2:allf=t+u,format=yuv420p"
X264="-c:v libx264 -preset fast -crf 14 -threads 2 -x264-params rc-lookahead=16:ref=2 -r 24"

build_seg () { # $1=start $2=dur $3=out
  for try in 1 2 3; do
    ffmpeg -v error -y -ss "$1" -t "$2" -i "$SRC" -vf "$VF" -an $X264 "$3" && return 0
    echo "seg $3 attempt $try failed (exit $?), retrying..." >&2
    sleep 5
  done
  return 1
}

build_seg 0   2.5 "$WORK/seg1.mp4" || exit 1
build_seg 2.5 2.5 "$WORK/seg2.mp4" || exit 1
build_seg 5   2.5 "$WORK/seg3.mp4" || exit 1
build_seg 7.5 2.6 "$WORK/seg4.mp4" || exit 1

printf "file '%s'\n" "seg1.mp4" "seg2.mp4" "seg3.mp4" "seg4.mp4" > "$WORK/concat.txt"
(cd "$WORK" && ffmpeg -v error -y -f concat -safe 0 -i concat.txt -c copy master-video.mp4) || exit 1

# FINAL ASSEMBLY — source audio muxed back in, stream-copied (Nov 26 law).
ffmpeg -v error -y -i "$WORK/master-video.mp4" -i "$SRC" -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart spool-intro-master-4k.mp4 || exit 1
echo "MASTER DONE"
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height -show_entries format=duration,size -of default=noprint_wrappers=1 spool-intro-master-4k.mp4
