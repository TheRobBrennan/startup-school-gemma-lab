"""Time the same prompts against any OpenAI-compatible local server (Ollama, LM Studio, Unsloth Studio).

Usage: python3 -I labs/03-runtime-comparison/bench.py <runtime> <base_url> <model> [max_tokens]
  python3 -I labs/03-runtime-comparison/bench.py ollama http://localhost:11434/v1 gemma4:e4b
  python3 -I labs/03-runtime-comparison/bench.py lmstudio http://localhost:1234/v1 gemma-4-e4b-it-mlx-4bit

Measures time to first token (any token, reasoning or answer) and generated tokens per second after
the first token. Output is capped at max_tokens (default 300) so every runtime does the same work
whatever its thinking default is. Standard library only.
"""
import json
import sys
import time
import urllib.request
from pathlib import Path

PROMPTS = Path(__file__).resolve().parent.parent / "01-model-comparison" / "prompts.txt"
OUT = Path(__file__).resolve().parent / "results"


def run(base_url, model, prompt, max_tokens):
    body = json.dumps({
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": max_tokens,
        "stream": True,
        "stream_options": {"include_usage": True},
    }).encode()
    req = urllib.request.Request(f"{base_url}/chat/completions", body, {"Content-Type": "application/json"})
    start = time.perf_counter()
    first = None
    chunks = 0
    usage = None
    text = []
    with urllib.request.urlopen(req, timeout=600) as resp:
        for raw in resp:
            line = raw.decode().strip()
            if not line.startswith("data:") or line.endswith("[DONE]"):
                continue
            event = json.loads(line[5:])
            if event.get("usage"):
                usage = event["usage"]
            for choice in event.get("choices", []):
                delta = choice.get("delta", {})
                piece = delta.get("content") or delta.get("reasoning_content") or delta.get("reasoning") or ""
                if piece:
                    if first is None:
                        first = time.perf_counter()
                    chunks += 1
                    text.append(delta.get("content") or "")
    end = time.perf_counter()
    tokens = (usage or {}).get("completion_tokens") or chunks
    decode_s = max(end - (first or start), 1e-9)
    return {
        "ttft_s": round((first or end) - start, 2),
        "tokens": tokens,
        "tok_per_s": round(tokens / decode_s, 1),
        "answer": "".join(text),
    }


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    runtime, base_url, model = sys.argv[1:4]
    max_tokens = int(sys.argv[4]) if len(sys.argv) > 4 else 300
    OUT.mkdir(exist_ok=True)
    safe = model.replace("/", "_").replace(":", "_")
    prompts = [p for p in PROMPTS.read_text().splitlines() if p.strip()]
    rows = []
    # The first call pays the model load, so it is a warm-up and not recorded.
    run(base_url, model, "Say hi.", 8)
    for n, prompt in enumerate(prompts, 1):
        r = run(base_url, model, prompt, max_tokens)
        (OUT / f"{runtime}-{safe}-p{n}.txt").write_text(r.pop("answer"))
        rows.append(r)
        print(f"{runtime}\t{model}\tp{n}\tttft {r['ttft_s']}s\t{r['tokens']} tok\t{r['tok_per_s']} tok/s", flush=True)
    avg = lambda k: round(sum(r[k] for r in rows) / len(rows), 2)
    print(f"{runtime}\t{model}\tavg\tttft {avg('ttft_s')}s\t{avg('tok_per_s')} tok/s")
    with open(OUT / "results.tsv", "a") as f:
        for n, r in enumerate(rows, 1):
            f.write(f"{runtime}\t{model}\tp{n}\t{r['ttft_s']}\t{r['tokens']}\t{r['tok_per_s']}\n")


main()
