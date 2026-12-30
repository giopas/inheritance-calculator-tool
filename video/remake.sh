#!/bin/sh
# npm run video: builds the app, takes the pictures, checks the words against it, and makes the video in video/output.
cd "$(dirname "$0")/.." || exit 1
py=python3
# Playwright may be in an environment of its own
for p in python3 "$HOME"/.venvs/*/bin/python .venv/bin/python; do
  "$p" -c "import playwright" 2>/dev/null && { py=$p; break; }
done
node build.mjs && "$py" video/take_pictures.py || exit 1
python3 video/make_video.py --stills --anyway > /dev/null &
python3 video/make_video.py; made=$?
wait
echo "Every scene on one sheet: video/output/all-scenes.png"
exit $made
