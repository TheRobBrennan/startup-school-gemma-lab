#!/usr/bin/env bash
# Pull still frames from a video and ask local Gemma 4 models what they see in each one.
# Usage: labs/02-hockey-frames/run.sh <video> "<seconds> ..." [model ...]
#   CROP=w:h:x:y crops each frame before asking (ffmpeg crop syntax).
#   THINK=false turns thinking off and writes to results-nothink/ instead of results/.
# Frames are saved under labs/02-hockey-frames/frames/, which is gitignored: footage belongs to its owners.
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
VIDEO="${1:?usage: run.sh <video> \"<seconds> ...\" [model ...]}"
TIMES="${2:?give the seconds to grab, for example \"29 30 31\"}"
shift 2
MODELS=("$@")
[[ ${#MODELS[@]} -gt 0 ]] || MODELS=(gemma4:e4b gemma4:26b)
FRAMES="$DIR/frames"
THINK="${THINK:-true}"
OUT="$DIR/results"
[[ "$THINK" == "false" ]] && OUT="$DIR/results-nothink"
mkdir -p "$FRAMES" "$OUT"
TSV="$OUT/results.tsv"
printf 'model\tseconds\tgen_tok\ttok_per_s\n' > "$TSV"

PROMPT='This is a still frame from a hockey broadcast. Answer in exactly these lines and nothing else:
Teams: <the two teams on the score bug>
Score: <away>-<home>
Period: <period>
Clock: <mm:ss>
Zone: <which zone the puck is in, from the shooting team point of view>
Skaters: <count of skaters visible, per team, goalies counted separately>
Confidence: <low, medium, or high>'

for t in $TIMES; do
  frame="$FRAMES/frame-${t}s.jpg"
  filter="scale=960:-1"
  [[ -n "${CROP:-}" ]] && filter="crop=${CROP},scale=960:-1"
  ffmpeg -v error -y -ss "$t" -i "$VIDEO" -frames:v 1 -vf "$filter" "$frame"
  b64=$(base64 < "$frame" | tr -d '\n')
  for model in "${MODELS[@]}"; do
    echo "=== $model @ ${t}s"
    resp=$(jq -n --arg m "$model" --arg p "$PROMPT" --arg i "$b64" --argjson th "$THINK" \
      '{model:$m,prompt:$p,images:[$i],stream:false,think:$th,keep_alive:"5m"}' | curl -s http://localhost:11434/api/generate -d @-)
    safe="${model//[:\/]/_}"
    echo "$resp" | jq -r '.response' | tee "$OUT/${safe}-${t}s.txt"
    echo "$resp" | jq -r --arg m "$model" --arg t "$t" \
      '[$m,$t,.eval_count,(.eval_count/(.eval_duration/1e9)*10|round/10)]|@tsv' >> "$TSV"
  done
done
for model in "${MODELS[@]}"; do ollama stop "$model" >/dev/null 2>&1 || true; done
echo "Saved $TSV"
