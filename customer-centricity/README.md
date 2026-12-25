# Customer Centricity: explainer video

`customer-centricity.mp4` (1920x1080, 30 fps, 3:33) has an English female voice-over and burned-in subtitles.
`customer-centricity.en.srt` holds the same subtitles as a file.

| File | Purpose |
|---|---|
| `script.json` | Storyline: spoken text, optionally followed by the subtitle text |
| `voice.py` | Creates the voice-over, timing and `.srt` |
| `scenes.js` | Animated graphics, timed to the voice |
| `music.py` | Generates the original background music; its level is `MUSIC_LUFS` in `render.js` |
| `render.js` | Renders the video (`node render.js`), sound only (`node render.js audio`) or stills (`node render.js 12.5 40`) |

## Rebuild

Needs ffmpeg, Node with Playwright, the Inter font, and `pip install kokoro-onnx soundfile`.
Download `kokoro-v1.0.onnx` and `voices-v1.0.bin` from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0, then:

    python voice.py <folder with the two files>
    python music.py
    node render.js

The voice is `af_heart`; change `VOICE` in `voice.py` for another.

## Sources

- 43% retention, 28% revenue growth, 33% profitability growth: Forrester, B2B Summit North America, May 2024,
  https://www.forrester.com/press-newsroom/forrester-b2b-summit-north-america-2024-new-research
- Watermelon effect: https://www.computerweekly.com/opinion/Watermelon-SLAs-making-sense-of-green-and-red-alerts
