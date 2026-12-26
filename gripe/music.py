"""build/timeline.json -> build/music.wav: original, generated background music that follows the chapters."""
import json, os, numpy as np, soundfile as sf
B = os.path.dirname(os.path.abspath(__file__)) + "/build"
TL = json.load(open(B + "/timeline.json")); at = {s["id"]: s["t0"] for s in TL["scenes"]}
SR, D = 48000, TL["duration"]; BAR = 60/76*4; N = int((D+6)*SR); rng = np.random.default_rng(7)
f = lambda m: 440*2**((m-69)/12)
# (bass, pad notes) as MIDI numbers
WARM = [(36,[55,60,64,71]),(33,[55,60,64,69]),(41,[57,60,64,69]),(43,[55,60,62,69])]      # C  Am  F  Gsus
DARK = [(33,[52,57,60,67]),(41,[53,57,60,64]),(38,[53,57,60,65]),(40,[52,55,59,62])]      # Am F   Dm Em
LIFT = [(41,[57,60,64,67]),(43,[55,59,62,69]),(33,[55,60,64,69]),(36,[55,60,64,67])]      # F  G   Am C
dry = np.zeros((N, 2)); keys = np.zeros((N, 2))
def add(buf, t0, sig, pan):
    i = int(t0*SR); n = min(len(sig), N-i)
    if n > 0: buf[i:i+n, 0] += sig[:n]*np.cos(pan*np.pi/2); buf[i:i+n, 1] += sig[:n]*np.sin(pan*np.pi/2)
def pad(t0, m, dur):
    t = np.arange(int((dur+1.8)*SR))/SR; env = np.minimum(t/1.1, 1)*np.clip((dur+1.8-t)/1.8, 0, 1); env = env*env*(3-2*env)
    for det, pan in ((-.05, .2), (.05, .8)):
        p = 2*np.pi*f(m+det)*t + rng.uniform(0, 6.28)
        add(dry, t0, env*.05*sum(np.sin(k*p)/k**2.3 for k in range(1, 6)), pan)
def bass(t0, m, dur):
    t = np.arange(int((dur+.5)*SR))/SR; env = np.minimum(t/.15, 1)*np.clip((dur+.5-t)/.6, 0, 1)
    p = 2*np.pi*f(m)*t; add(dry, t0, env*.10*(np.sin(p)+.35*np.sin(2*p)), .5)
def key(t0, m, v, pan):
    t = np.arange(int(2.6*SR))/SR; p = 2*np.pi*f(m)*t
    add(keys, t0, v*.10*np.minimum(t/.006, 1)*(np.exp(-t*2.2)*np.sin(p)+.25*np.exp(-t*5)*np.sin(2*p)+.06*np.exp(-t*9)*np.sin(4*p)), pan)
bars = int(np.ceil(D/BAR)); last, k = None, 0
for b in range(bars):
    t0 = b*BAR; mid = t0+BAR/2
    sec = "dark" if at["cardR"] <= mid < at["cardL"] else "lift" if mid >= at["cardL"] else "warm"
    k = 0 if sec != last else k+1; last = sec
    lo, ch = {"warm": WARM, "dark": DARK, "lift": LIFT}[sec][k % 4]
    end = b >= bars-2
    if end: lo, ch = WARM[0]                                     # finish at home on C
    for m in ch: pad(t0, m, BAR)
    bass(t0, lo, BAR)
    if b < 1 or end: continue
    pat = {"warm": [(0,0),(1.5,2),(3,1),(5,3)], "dark": [(0,0),(3,2)], "lift": [(0,0),(1.5,2),(3,1),(4,3),(5.5,2),(7,1)]}[sec]
    for e, n in pat: key(t0+e*BAR/8+rng.uniform(0, .012), ch[n]+12, rng.uniform(.75, 1), .3+.13*n)
# soft room: convolve with decaying, darkened noise
L = int(2.6*SR); t = np.arange(L)/SR; size = 2**int(np.ceil(np.log2(N+L))); fr = np.fft.rfftfreq(size, 1/SR); out = np.zeros((N, 2))
for c in range(2):
    ir = rng.normal(size=L)*np.exp(-t*2.6)*np.minimum(t/.02, 1); I = np.fft.rfft(ir, size)/np.sqrt((ir**2).sum())/(1+(fr/2200)**2)
    X = np.fft.rfft(dry[:, c]*.25+keys[:, c]*.6, size)
    out[:, c] = dry[:, c]+keys[:, c]+np.fft.irfft(X*I, size)[:N]
    out[:, c] = np.fft.irfft(np.fft.rfft(out[:, c], size)*(1/(1+(fr/3500)**4))*(fr**2/(fr**2+45**2)), size)[:N]
out = out[:int(D*SR)]; T = np.arange(len(out))/SR
out *= (np.minimum(T/1.5, 1)*np.clip((D-T)/3.0, 0, 1))[:, None]
sf.write(B+"/music.wav", out/np.abs(out).max()*.7, SR)
