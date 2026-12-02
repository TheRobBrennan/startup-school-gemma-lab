# Lab: Ollama and LM Studio

The same four prompts through the same Gemma 4 models in each local runtime, on a 64 GB MacBook Pro.

```bash
python3 -I labs/03-runtime-comparison/bench.py ollama   http://localhost:11434/v1 gemma4:e4b
python3 -I labs/03-runtime-comparison/bench.py lmstudio http://localhost:1234/v1  gemma-4-e4b-it-mlx
```

`bench.py` talks to any OpenAI-compatible server and uses only the Python standard library. It sends the prompts from `labs/01-model-comparison/prompts.txt`, caps each answer at 300 tokens, and records time to first token and tokens per second after the first token. A warm-up call pays the model load first. Answers land in `results/`.

## Setup
- Ollama 0.40.19: `gemma4:e4b` (llama.cpp runner) and `gemma4:26b` (MLX runner)
- LM Studio 0.4.28: `lmstudio-community` MLX 4-bit builds of E4B (6.86 GB) and 26B A4B (15.64 GB), loaded with `lms load`, served with `lms server start`
- Unsloth Studio: skipped, it needs a large piped installer and Ollama against LM Studio already answered the question

## Results

| Model | Runtime | First token | Tokens per second |
|---|---|---|---|
| e4b | Ollama | 0.21 s | 33.1 |
| e4b | LM Studio | 0.29 s | 40.7 |
| 26b | Ollama | 0.44 s | 44.4 |
| 26b | LM Studio | 0.38 s | 50.9 |

- LM Studio decodes about 23% faster on e4b and 15% faster on 26b. Ollama is a little quicker to the first token on e4b, LM Studio on 26b.
- LM Studio loaded the 26B in 17.8 s and reported 14.57 GiB, e4b 6.39 GiB.
- Both runtimes run the 26B at 44 to 51 tokens per second, fast enough that the model matters more than the runtime.
- Downloads: `lms get` takes a Hugging Face URL, runs in parallel pieces, and the app keeps going if the CLI aborts.

## Caveats
- One run per prompt, other work was using the machine at times, so treat gaps under 10% as noise.
- The two runtimes did not do identical work. Ollama thinks by default, so its 300 tokens include reasoning, while LM Studio answered p1 in about 100 tokens. Tokens per second is the comparable number, not answer length.
- Ollama's e4b and 26b use different runners, and the LM Studio builds are MLX 4-bit, so quantization is close but not identical.
- Memory is what each runtime reports, not a measured footprint.

## Not measured
Which app is most enjoyable by hand is a personal call, not a number.
