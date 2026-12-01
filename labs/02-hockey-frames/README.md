# Lab: what can a local model see in hockey footage

Pull still frames from a clip and ask a local Gemma 4 for the teams, score, period, clock, zone, and player count.

```bash
CROP=990:549:45:559 labs/02-hockey-frames/run.sh <video> "34 35 36"            # e4b and 26b
labs/02-hockey-frames/run.sh <video> "34 35 36" gemma4:12b                     # one model
```

Needs Ollama, `ffmpeg`, and `jq`. `CROP=w:h:x:y` crops each frame first. Frames land in `frames/`, which is gitignored. Only the text answers are committed.

## Footage
The test clip is an NHL broadcast clip (Ottawa at Carolina, first period) shown inside a Hockey Analytics promo video. The footage belongs to its owners, so no frames or video are in this repo.

## Single frames, not video
Ollama takes images, not video, so this lab asks about one still at a time. A real video test means choosing frames, as this script does, or a runtime with native video input.

## Results
Three frames at 34, 35, and 36 seconds, graded by eye against the picture, one run each, thinking on.

| Field | gemma4:e4b | gemma4:26b |
|---|---|---|
| Teams, score, period, clock (4 fields) | 12 of 12 | 12 of 12 |
| Zone (Carolina attacking, Ottawa end) | 0 of 3, said center ice | 3 of 3 |
| Skater counts | 1 of 3, vague | 2 of 3 |
| Generated tokens per frame | 684 to 969 | 3010 to 11893 |

- Both read the score bug perfectly, including the clock ticking from 19:42 to 19:40.
- Only the 26B understood where the puck was relative to the net.
- Counting players was the weak spot for both. At 35 seconds 26b put the goalie on the wrong team.
- The 26B thinks much longer per frame, so a frame took 1.5 to 8 minutes instead of about 30 seconds.
- Ground truth is my own read of the frames, not a labelled dataset.

An earlier attempt at 29 to 31 seconds landed on a keyboard screen of the promo, and e4b correctly answered N/A for every field.

## Next
- Frames sampled across a whole clip, to see if the clock and score hold up
- Thinking off, to cut the 26B time per frame
- 12B and the vision-specific settings
