# Decoding Urban Form

A narrated demonstration of GenEnv’s Vancouver zoning explorer. A resident explores what could be built on a neighbouring lot, and a planner compares two rezoning options along West 20th Avenue.

**[Download the current 4:55 demo](https://github.com/Yeony7626/decoding-urban-form-demo/releases/download/v1.0.0/decoding-urban-form-demo-4m55s.mp4)** · [Release notes](https://github.com/Yeony7626/decoding-urban-form-demo/releases/tag/v1.0.0) · [Earlier narrated cuts](https://github.com/Yeony7626/decoding-urban-form-demo/releases/tag/archived-drafts)

The recorded planner comparison uses an incorrect R1-1 baseline. Its estimate of about 40 additional homes is unreliable. RT-7 home counts are marked as future work.

## Explore the project

- [Live Vancouver zoning explorer](https://map-explorer-9f6r.onrender.com/)
- [R1-1 knowledge graph and envelope viewer on Claude](https://claude.ai/artifact/Sym717q8wY6xB7Rv692yEV)
- [Motion film on Claude](https://claude.ai/artifact/3viGzZMK2bu1Qm9PcbKNo3)
- [Graphics storyboard on Claude](https://claude.ai/artifact/48EQAQshahmgTcuj65YZ4h) and [local storyboard](docs/graphics-storyboard.html)
- [Original production brief](docs/video-brief.md), [current narration and shot list](docs/video-script.md), and [timed subtitles](docs/captions.srt)
- [Source for all 12 film scenes](film/src/), [screen recordings](recordings/), and [production tools](tools/)

## Preview the scenes locally

From the repository root, run `node tools/serve.mjs` and open [the preview](http://localhost:8765/tools/preview.html). Pick a scene and scrub to inspect its animation, recordings and captions. The release MP4 includes the final narration and the 18-second timing adjustment to the by-law page scene.

After editing the narration, run `node tools/make-captions.mjs` to rebuild the SRT file and the captions displayed by the scenes.
