#!/bin/bash
# Trial, not in the game: one figure as a true solid (the Barrow Thane). run.sh <what...>: stills | film. Makes art/process/trial3d/out.
set -e; cd "$(dirname "$0")/src"; mkdir -p ../out /tmp/fr; pip install -q --break-system-packages trimesh || true
gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC pen.c -o pen.so -lm; AO=64 python3 thane.py | tail -2
for w in "$@"; do case $w in
stills) python3 final.py full ../out; python3 final.py room ../out; python3 final.py turn ../out;;
film) command -v ffmpeg || { sudo apt-get update -qq; sudo apt-get install -y -qq ffmpeg; }; python3 final.py frames 0 1 /tmp/fr; for i in 0 1 2; do python3 final.py frames $((i*72)) $((i*72+72)) /tmp/fr & done; wait
 ffmpeg -v error -y -framerate 30 -i /tmp/fr/f%04d.png -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -movflags +faststart ../out/trial3d_full.mp4;;
esac; done; rm -rf ../out/thane.pkl pen.so __pycache__
