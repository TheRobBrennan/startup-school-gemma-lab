#!/usr/bin/env bash
# Run every prompt in prompts.txt through each model in Ollama and record speed and memory.
# Usage: [THINK=false] labs/01-model-comparison/run.sh [model ...]   (default: gemma4:e4b gemma4:12b gemma4:26b)
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
MODELS=("$@")
[[ ${#MODELS[@]} -gt 0 ]] || MODELS=(gemma4:e4b gemma4:12b gemma4:26b)
THINK="${THINK:-true}"
OUT="$DIR/results"
[[ "$THINK" == "false" ]] && OUT="$DIR/results-nothink"
mkdir -p "$OUT"
TSV="$OUT/results.tsv"
printf 'model\tprompt\tload_s\tprompt_tok\tgen_tok\ttok_per_s\tloaded_mem\n' > "$TSV"

for model in "${MODELS[@]}"; do
  echo "=== $model"
  ollama stop "$model" >/dev/null 2>&1 || true
  n=0
  while IFS= read -r prompt; do
    n=$((n + 1))
    resp=$(jq -n --arg m "$model" --arg p "$prompt" --argjson th "$THINK" '{model:$m,prompt:$p,stream:false,think:$th,keep_alive:"5m"}' \
      | curl -s http://localhost:11434/api/generate -d @-)
    safe="${model//[:\/]/_}"
    echo "$resp" | jq -r '.response' > "$OUT/${safe}-p${n}.txt"
    mem=$(ollama ps | awk -v m="$model" '$1==m {print $3 $4}')
    row=$(echo "$resp" | jq -r --arg m "$model" --arg n "p$n" --arg mem "${mem:-?}" \
      '[$m,$n,(.load_duration/1e9*100|round/100),.prompt_eval_count,.eval_count,(.eval_count/(.eval_duration/1e9)*10|round/10),$mem]|@tsv')
    echo "$row" | tee -a "$TSV"
  done < "$DIR/prompts.txt"
  ollama stop "$model" >/dev/null 2>&1 || true
done
echo "Saved $TSV"
