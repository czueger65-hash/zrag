# Sobreviver à gripe: vídeo explicativo

`gripe.mp4` (1920x1080, 30 fps, 3:23), voz feminina em português e legendas embutidas. `gripe.pt.srt` contém as mesmas legendas.
`share/` é a página com capítulos e fontes; ela espera `gripe.mp4` na mesma pasta.

## Refazer

Requer ffmpeg, Node com Playwright, a fonte Inter e `pip install kokoro-onnx soundfile`, além de `kokoro-v1.0.onnx` e
`voices-v1.0.bin` de https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

    python voice.py <pasta com os dois arquivos>
    python music.py
    node render.js

O texto falado está em `script.json` (o segundo valor de uma linha, se houver, é a legenda); as animações em `scenes.js`.
