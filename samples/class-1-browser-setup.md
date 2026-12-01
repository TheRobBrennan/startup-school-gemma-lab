# Try Gemma without a local setup

From a Class 1 slide. Not run here yet. Cloud hosted, so nothing private goes in.

- [Google AI Studio](https://aistudio.google.com): shown reading a receipt photo into JSON
- Google Colab, via [gemma.ai](https://gemma.ai):

```python
from transformers import pipeline

pipe = pipeline(
    "image-text-to-text",
    "google/gemma-4-E4B-it")
```
