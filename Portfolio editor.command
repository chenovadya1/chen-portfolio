#!/bin/zsh
# Double-click to open the portfolio with the project on/off panel.
# Keep the Terminal window open while you edit; close it when you're done.
cd "$(dirname "$0")"
lsof -ti tcp:5240 -sTCP:LISTEN | xargs kill 2>/dev/null
sleep 0.5
(sleep 1; open "http://localhost:5240/?preview=on") &
python3 tools/serve.py
