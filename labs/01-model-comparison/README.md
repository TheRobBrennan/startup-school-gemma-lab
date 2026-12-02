# Lab: compare local models

Same four prompts through `gemma4:e4b`, `gemma4:12b`, and `gemma4:26b` in Ollama 0.40.19 on a 64 GB MacBook Pro, thinking on, default settings.

```bash
labs/01-model-comparison/run.sh            # all three models
labs/01-model-comparison/run.sh gemma4:12b # one model
```

Needs Ollama running and `jq`. Writes `results/results.tsv`, one `results/<model>-pN.txt` per answer, and the run log.

## What it measures
- Speed: load time and generated tokens per second, from Ollama's own timing fields
- Memory: the SIZE `ollama ps` reports while the model is loaded
- Accuracy and feel: the saved answers, read by hand. There is no automated scoring.

## Results

| Model | Disk | Reported memory | Load | Tokens per second | Generated tokens (p1-p4) |
|---|---|---|---|---|---|
| gemma4:e4b | 9.6 GB | 3.9 GB | 6.4 s | 25 to 26.5 | 274, 1653, 635, 850 |
| gemma4:12b | 7.6 GB | 1.2 GB | 6.2 s | 9.4 to 10.6 | 741, 1291, 346, 948 |
| gemma4:26b | 16 GB | 16 GB | 10.6 s | 26 to 36 | 664, 1759, 441, 913 |

Prompts: p1 explain mixture-of-experts, p2 Python top-n words, p3 hockey points arithmetic (correct answer 8), p4 local vs hosted tradeoff.

## Findings
- The 26B model, a mixture of experts, runs as fast as the 4B model and about 2.5 times faster than the dense 12B, because only a few billion parameters are active per token.
- The 12B dense model is the slowest per token and gives the least speed for its size.
- All three got the hockey arithmetic right (8 points).
- p2: all three used `collections.Counter` with a regex. e4b added type hints and a docstring, 26b added a runnable example.
- Reported memory for 12b (1.2 GB) is not its real footprint. The llama.cpp runner memory-maps the weights, so treat that column as unreliable for it.
- Generated token counts include thinking, so they vary between runs of the same prompt. Compare tokens per second, not answer length.

## Thinking off
`THINK=false` reruns e4b and 26b with thinking off and writes to `results-nothink/`.

| Model | Tokens per second | Generated tokens (p1-p4) |
|---|---|---|
| gemma4:e4b | 30 to 42 | 110, 1270, 299, 286 |
| gemma4:26b | 38 to 48 | 86, 709, 236, 200 |

- 26b generates about a quarter of the tokens it did with thinking on (664, 1759, 441, 913), so answers arrive in seconds.
- Both still got the hockey arithmetic right, 8 points.
- Reported memory dropped for e4b (1.8 GB against 3.9 GB), which again points at memory mapping, so do not read it as a footprint.

## Next
- Ollama against LM Studio, done in [lab 03](../03-runtime-comparison/README.md), Unsloth Studio skipped
