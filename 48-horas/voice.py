"""script.json -> build/voice.wav, timeline.json, .srt. Usage: voice.py <kokoro dir>. Voice is slowed and lowered by resampling (PITCH)."""
import json,sys,os,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
here=os.path.dirname(os.path.abspath(__file__));k=Kokoro(sys.argv[1]+'/kokoro-v1.0.onnx',sys.argv[1]+'/voices-v1.0.bin')
PITCH,SPEED,FPS=.90,.98,24
t=0;clips=[];scenes=[]
for s in json.load(open(here+'/script.json')):
    st=t;t+=s['lead'];L=[]
    for j,l in enumerate(s['lines']):
        a,sr=k.create(l[0],voice='pm_alex',speed=SPEED,lang='pt-br')
        i=np.where(np.abs(a)>.01)[0];a=a[max(0,i[0]-600):i[-1]+2400]
        a=np.interp(np.arange(0,len(a)-1,PITCH),np.arange(len(a)),a).astype(np.float32)
        if j:t+=s['gap']
        clips.append((t,a));L.append(dict(t0=round(t,3),t1=round(t+len(a)/sr,3),text=l[-1]));t+=len(a)/sr
    t=np.ceil((t+s['tail'])*FPS)/FPS
    scenes.append(dict(id=s['id'],t0=round(st,4),t1=round(t,4),lines=L))
b=np.zeros(int(t*24000)+1,np.float32)
for a0,a in clips:
    n=int(a0*24000);b[n:n+len(a)]+=a[:len(b)-n]
sf.write(here+'/build/voice.wav',b,24000);json.dump(dict(duration=t,scenes=scenes),open(here+'/build/timeline.json','w'),indent=1)
f=lambda x:'%02d:%02d:%02d,%03d'%(x//3600,x//60%60,x%60,round(x*1000)%1000)
open(here+'/48-horas.pt.srt','w').write(''.join(f"{i+1}\n{f(l['t0'])} --> {f(l['t1']+.25)}\n{l['text']}\n\n" for i,l in enumerate(l for s in scenes for l in s['lines'])))
print('duration',t);[print(s['id'],s['t0'],s['t1']) for s in scenes]
