#!/bin/sh
# Rebuild the film. Needs the Lemo-Opuscar library (render + audio tools): LIB=/path/to/lemo-opuscar sh build.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
"$LIB/.venv/bin/python" "$HERE/prep.py"
cd "$LIB"
node core/render/events.mjs "$HERE"
"$LIB/.venv/bin/python" "$HERE/mix.py"
# wide 1920x1080 for YouTube and the site, tall 1080x1920 for stories and TikTok: same timeline, same sound
node core/render/video.mjs "$HERE" --fps 24 --workers 2 --out "$HERE/out/video.mp4" & a=$!
node core/render/video.mjs "$HERE" --fps 24 --workers 2 --size 1080x1920 --out "$HERE/out/video_vertical.mp4" & b=$!
wait $a; wait $b
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/yousef-doors-art-deco.mp4" 24 1
sh core/render/mux.sh "$HERE/out/video_vertical.mp4" "$HERE/out/mix.wav" "$HERE/yousef-doors-art-deco-vertical.mp4" 24 1
