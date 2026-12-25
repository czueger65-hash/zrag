"""script.json -> build/voice.wav, build/timeline.json, subtitles .srt. Usage: voice.py <dir with kokoro model files>"""
import json, sys, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
here = os.path.dirname(os.path.abspath(__file__)); out = f"{here}/build"; os.makedirs(out, exist_ok=True)
VOICE, SPEED, LEAD, GAP, TAIL, END = "af_heart", 0.97, 0.55, 0.32, 0.55, 3.2
k = Kokoro(f"{sys.argv[1]}/kokoro-v1.0.onnx", f"{sys.argv[1]}/voices-v1.0.bin")
script = json.load(open(f"{here}/script.json"))
t, clips, scenes, sr = 0.0, [], [], 24000
for i, s in enumerate(script):
    start, lines = t, []
    t += LEAD
    for j, l in enumerate(s["lines"]):
        a, sr = k.create(l[0], voice=VOICE, speed=SPEED, lang="en-us")
        idx = np.where(np.abs(a) > 0.01)[0]
        a = a[max(0, idx[0]-600): idx[-1]+2400]
        if j: t += GAP
        clips.append((t, a)); d = len(a)/sr
        lines.append({"t0": round(t, 3), "t1": round(t+d, 3), "text": l[-1]}); t += d
    t += END if i == len(script)-1 else TAIL
    scenes.append({"id": s["id"], "t0": round(start, 3), "t1": round(t, 3), "lines": lines})
buf = np.zeros(int(t*sr)+1, np.float32)
for at, a in clips:
    n = int(at*sr); buf[n:n+len(a)] += a[:len(buf)-n]
sf.write(f"{out}/voice.wav", buf, sr)
json.dump({"duration": t, "scenes": scenes}, open(f"{out}/timeline.json", "w"), indent=1)
f = lambda x: "%02d:%02d:%02d,%03d" % (x//3600, x//60 % 60, x % 60, round(x*1000) % 1000)
L = [l for s in scenes for l in s["lines"]]
open(f"{here}/customer-centricity.en.srt", "w").write("".join(f"{i+1}\n{f(l['t0'])} --> {f(l['t1']+.2)}\n{l['text']}\n\n" for i, l in enumerate(L)))
print("duration", round(t, 1)); [print(s["id"], s["t0"], s["t1"]) for s in scenes]
