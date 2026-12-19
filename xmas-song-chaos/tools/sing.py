#!/usr/bin/env python3
"""Rendert die Gesangsspuren (Alt und Bariton) mit echtem Liedtext.

Ablauf: Noten + Liedtext aus index.html (tools/dump-notes.js) -> Phoneme je Wort (espeak-ng)
-> Silben auf Noten legen, Tonhöhe der Note + Vibrato setzen -> MBROLA singt -> MP3 in voices/.

Benötigt: espeak-ng, mbrola, mbrola-de6/de7/us1/us2/br3/br4/it3/it4/nl2/nl3, ffmpeg, node + playwright.
Aufruf:   python3 tools/sing.py
"""
import json, math, os, subprocess, sys, tempfile, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'voices')
VOICE = {('de', 'al'): 'de7', ('de', 'ba'): 'de6', ('en', 'al'): 'us1', ('en', 'ba'): 'us2', ('pt', 'al'): 'br4', ('pt', 'ba'): 'br3',
         ('it', 'al'): 'it4', ('it', 'ba'): 'it3', ('nl', 'al'): 'nl3', ('nl', 'ba'): 'nl2'}
VOWELS = {
  'de': {'a', 'a:', 'e', 'e:', 'E', 'E:', 'i', 'i:', 'I', 'o', 'o:', 'O', 'u', 'u:', 'U', 'y', 'y:', 'Y',
         '2', '2:', '9', '@', '6', 'aI', 'aU', 'OY'},
  'en': {'i', 'I', 'E', '{', 'A', 'V', 'O', 'U', 'u', '@', 'r=', 'EI', 'AI', 'OI', '@U', 'aU', '3', '3`', '@`',
         'e', 'o', 'a', 'Q', 'i:', 'u:', 'A:', 'O:', 'I@', 'e@', 'U@'},
  # brasilianisches Portugiesisch (MBROLA br3/br4); w und y sind auch Gleitlaute, überzählige werden verworfen
  'it': {'i/', 'a', 'a1', 'e', 'e1', 'E', 'E1', 'i', 'i1', 'o', 'o1', 'O', 'O1', 'u', 'u1'},
  'nl': {'a', 'a:', 'e', 'e:', 'i', 'o', 'o:', 'u', 'y', '@', 'A', 'E', 'I', 'O', 'Y', 'Au', 'Ei', '9y', '2:'},
  'pt': {'a', 'e', 'ee', 'E', 'i', 'o', 'oo', 'O', 'u', 'y', 'w', '@', 'an', 'am', 'en', 'em', 'in', 'im', 'on', 'om', 'un', 'um'},
}
# Aussprache-Hilfen für espeak (Anzeige im Spiel bleibt unverändert)
SAY = {"heav'n": 'heaven', 'Tis': 'tiz'}

def hz(m): return 440 * 2 ** ((m - 69) / 12)

def phones(word, voice):
    out = subprocess.run(['espeak-ng', '-v', 'mb-' + voice, '-q', '--pho', word], capture_output=True, text=True).stdout
    res = []
    for line in out.splitlines():
        t = line.split()
        if len(t) >= 2 and t[0] != '_': res.append((t[0], int(t[1])))
    return res

def syllables(word, n, voice, lang):
    """Teilt die Phoneme eines Wortes in n Silben: (Anlaut, Vokal, Auslaut)."""
    ph = phones(SAY.get(word, word), voice)
    isv = lambda p: p in VOWELS[lang]
    nuc = [k for k, (p, _) in enumerate(ph) if isv(p)]
    # silbisches l/n/m am Wortende ("jingle", "carol"): Schwa einfügen
    # silbisches l/n/m zwischen Konsonanten ("gentlemen"): ebenso
    for k in range(len(ph) - 1, 0, -1):
        if len(nuc) >= n: break
        if ph[k][0] in ('l', 'n', 'm') and not isv(ph[k - 1][0]) and (k + 1 == len(ph) or not isv(ph[k + 1][0])):
            ph.insert(k, ('@', 50)); nuc = [j for j, (p, _) in enumerate(ph) if isv(p)]
    while len(nuc) > n:   # zu viele Vokale: die kürzesten werden wie Konsonanten behandelt
        nuc.remove(min(nuc, key=lambda k: ph[k][1]))
    if len(nuc) < n:
        print(f'  Warnung: "{word}" hat {len(nuc)} statt {n} Silben', file=sys.stderr)
        nuc += [nuc[-1]] * (n - len(nuc))
    starts = [0]
    for k in range(1, n):
        gap = nuc[k] - nuc[k - 1] - 1
        starts.append(nuc[k] - (1 if gap >= 1 else 0))
    out = []
    for k in range(n):
        a, v = starts[k], nuc[k]
        b = starts[k + 1] if k + 1 < n else len(ph)
        if k + 1 < n and starts[k + 1] <= v: b = v + 1
        out.append((ph[a:v], ph[v], ph[v + 1:b]))
    return out

def render(song, part):
    lang, voice = song['lang'], VOICE[(song['lang'], part)]
    notes = sorted(({**n, **s} for n, s in zip(song[part], song['syl'])), key=lambda x: x['off'])
    words = song['words']
    sy = {w: syllables(''.join(c for c in words[w]['text'] if c.isalpha() or c in "'‿").replace('‿', ' '), words[w]['n'], voice, lang)
          for w in {n['w'] for n in notes}}
    # Silben-Spannen: eine Silbe beginnt auf ihrer Note, "_"-Noten verlängern sie
    spans, cnt = [], {}
    for n in notes:
        if n['mel'] and spans: spans[-1]['notes'].append(n); continue
        k = cnt.get(n['w'], 0); cnt[n['w']] = k + 1
        spans.append({'syl': sy[n['w']][min(k, len(sy[n['w']]) - 1)], 'notes': [n]})
    total = song['len'] * 60 / song['bpm'] * 1000
    lines, cur = [], 0
    def emit(p, d, pts):
        nonlocal cur
        d = max(1, int(round(d)))
        lines.append(f'{p} {d} ' + ' '.join(f'{x:.0f} {y:.1f}' for x, y in pts)); cur += d
    for sp in spans:
        st = sp['notes'][0]['off'] * 1000
        en = (sp['notes'][-1]['off'] + sp['notes'][-1]['dur']) * 1000
        if st > cur + 1: emit('_', st - cur, [])
        D = en - cur
        on, vow, co = sp['syl']
        on = [(p, min(d, 80)) for p, d in on]; co = [(p, min(d, 90)) for p, d in co]
        C = sum(d for _, d in on + co)
        f = min(1, .45 * D / C) if C else 1
        f0, f1 = hz(sp['notes'][0]['m']), hz(sp['notes'][-1]['m'])
        for p, d in on: emit(p, d * f, [(0, f0), (100, f0)])
        V = D - C * f
        v0 = cur
        pts, t = [], 0.0
        for n in sp['notes']:   # Tonhöhe je Note, Übergänge 30 ms, Vibrato nach 150 ms
            ns, ne, fq = n['off'] * 1000 - v0, (n['off'] + n['dur']) * 1000 - v0, hz(n['m'])
            ns = max(ns, 0)
            if pts: pts.append((ns + 15, fq))
            t = ns + (20 if pts else 0)
            while t < ne - 30:
                age = t - ns
                depth = .018 * min(1, max(0, (age - 150) / 250))
                pts.append((t, fq * (1 + depth * math.sin(2 * math.pi * 5.4 * age / 1000))))
                t += 40
            pts.append((ne - 30, fq))
        pts = sorted({(round(max(0, min(100, x / V * 100))), y) for x, y in pts if V > 0})
        emit(vow[0], V, pts or [(0, f0), (100, f1)])
        for p, d in co: emit(p, d * f, [(0, f1), (100, f1)])
    emit('_', max(1, total - cur), [])   # MBROLA braucht eine Schlusspause
    with tempfile.TemporaryDirectory() as tmp:
        pho, wav = os.path.join(tmp, 'x.pho'), os.path.join(tmp, 'x.wav')
        open(pho, 'w').write('\n'.join(lines) + '\n')
        r = subprocess.run(['mbrola', '-e', f'/usr/share/mbrola/{voice}/{voice}', pho, wav], capture_output=True, text=True)
        if r.returncode: sys.exit(r.stderr)
        with wave.open(wav) as w:
            sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32)
        x *= .89 * 32767 / max(1, np.abs(x).max())
        with wave.open(wav, 'w') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(x.astype(np.int16).tobytes())
        mp3 = os.path.join(OUT, f'{song["idx"]}-{part}.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-ac', '1', '-ar', '22050', '-b:a', '48k', mp3], check=True)
    print(f'  {os.path.basename(mp3)}: {len(x) / sr:.1f} s (Soll {total / 1000:.1f} s)')

def main():
    os.makedirs(OUT, exist_ok=True)
    env = dict(os.environ, NODE_PATH=subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip())
    data = json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools', 'dump-notes.js')], capture_output=True, text=True, env=env, check=True).stdout)
    for w in data['warn']: print('Warnung:', w)
    for song in data['songs']:
        print(song['title'])
        for part in ('al', 'ba'): render(song, part)

if __name__ == '__main__':
    main()
