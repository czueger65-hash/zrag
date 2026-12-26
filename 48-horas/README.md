# 48 HORAS: curta sobre uma noite de gripe

`48-horas.mp4` (1920x1080, imagem 2.39:1, 24 fps, 2:38), narração em português e legendas embutidas. `share/` é a página com cenas e fontes.

| Arquivo | Função |
|---|---|
| `script.json` | Narração, legendas e pausas de cada cena |
| `voice.py` | Voz, tempos (`build/timeline.json`) e `.srt` |
| `film.js` | Cenas 3D (three.js), pós-produção e textos na tela |
| `sound.py` | Trilha e efeitos sonoros sintetizados, mixados com a voz |
| `render.js` | Quadros avulsos (`stills 24 96`) ou trechos (`range <quadro inicial> <final> <nome>`) |

## Refazer

Requer ffmpeg, Node com Playwright, `npm i three@0.170.0`, fontes Inter e `pip install kokoro-onnx soundfile`, além de
`kokoro-v1.0.onnx` e `voices-v1.0.bin` (https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).

    mkdir build
    python voice.py <pasta com os dois arquivos>
    python sound.py
    node render.js range 0 3803 pic
    ffmpeg -i build/pic.mp4 -i build/mix.wav -af loudnorm=I=-15:TP=-1.5 -c:v libx264 -crf 20 -c:a aac -ar 48000 48-horas.mp4
