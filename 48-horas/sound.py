"""build/timeline.json + voice.wav -> build/mix.wav: original score and sound design, synthesised."""
import json,os,numpy as np,soundfile as sf
B=os.path.dirname(os.path.abspath(__file__))+'/build';TL=json.load(open(B+'/timeline.json'));SR=48000;D=TL['duration'];N=int((D+1)*SR);rng=np.random.default_rng(3)
Z={s['id']:s for s in TL['scenes']};at=lambda i:Z[i]['t0'];end=lambda i:Z[i]['t1'];ln=lambda i,j:Z[i]['lines'][j]['t0'];le=lambda i,j:Z[i]['lines'][j]['t1']
mus=np.zeros((N,2));fx=np.zeros((N,2));wet=np.zeros((N,2));f=lambda m:440*2**((m-69)/12);T=lambda d:np.arange(int(d*SR))/SR
def add(b,t,x,p=.5,g=1.):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n>0:
        if x.ndim==1:b[i:i+n,0]+=g*x[:n]*np.cos(p*np.pi/2)*1.414;b[i:i+n,1]+=g*x[:n]*np.sin(p*np.pi/2)*1.414
        else:b[i:i+n]+=g*x[:n]
def filt(x,lo=0,hi=1e9,o=2):
    n=2**int(np.ceil(np.log2(len(x)+4800)));X=np.fft.rfft(x,n);q=np.fft.rfftfreq(n,1/SR);H=1/np.sqrt(1+(q/hi)**(2*o))
    if lo:H=H/np.sqrt(1+(lo/np.maximum(q,1e-3))**(2*o))
    return np.fft.irfft(X*H,n)[:len(x)]
def env(n,a,r):t=np.arange(n)/SR;return np.clip(t/a,0,1)**1.5*np.clip((n/SR-t)/r,0,1)**1.5
def saw(fr,t,k):return sum(np.sin(2*np.pi*fr*h*t+h*h)/h**1.25 for h in range(1,k))
def strings(t0,d,notes,g=.05,bright=9,a=1.5,r=2.5):
    t=T(d+r);e=env(len(t),a,r)
    for m in notes:
        for det,p in((-.07,.15),(.0,.5),(.08,.85)):
            v=.05*np.sin(2*np.pi*(4.7+det*3)*t+rng.uniform(0,6));s=saw(f(m+det),t+v*.004,min(bright,int(9000/f(m))))
            add(mus,t0,s*e*g*.5,p);add(wet,t0,s*e*g*.35,1-p)
def sub(t0,d,m,g=.2,a=1,r=2):t=T(d+r);add(mus,t0,env(len(t),a,r)*g*(np.sin(2*np.pi*f(m)*t)+.3*np.sin(4*np.pi*f(m)*t+.4)))
def piano(t0,m,g=.16,p=.5):
    t=T(4.5);x=sum(np.sin(2*np.pi*f(m)*h*(1+.0004*h*h)*t)*np.exp(-t*(.7+.55*h))/h**1.5 for h in range(1,8))*np.minimum(t/.004,1);add(mus,t0,x*g,p);add(wet,t0,x*g*.9,1-p)
def boom(t0,g=.9,lo=34):
    t=T(4.5);x=np.sin(2*np.pi*(lo*t+22*(1-np.exp(-t*9))/9*6))*np.exp(-t*1.15);n=filt(rng.normal(size=len(t)),30,260)*np.exp(-t*5)*5;y=np.tanh((x+n*.6)*1.5)*g;add(fx,t0,y);add(wet,t0,y*.5)
def braam(t0,d,notes,g=.24):
    t=T(d);e=np.minimum(t/.06,1)*np.exp(-t*1.1)*np.clip((d-t)/.4,0,1);x=sum(saw(f(m+q),t,26) for m in notes for q in(-.08,.0,.09));x=filt(np.tanh(x*.6),30,1700)*e
    add(mus,t0,x*g);add(wet,t0,x*g*.8)
def riser(t1,d,g=.16):
    t=T(d);k=t/d;n=rng.normal(size=(len(t),));a=filt(n,300,1500)*k**2*(1-k)+filt(n,1500,7000)*k**4;s=np.sin(2*np.pi*np.cumsum(90*2**(k*2.2))/SR)*k**3*.35;x=(a*2+s)*g*np.clip((d-t)/.03,0,1);add(fx,t1-d,x,.35);add(fx,t1-d,np.roll(x,300),.65)
def whoosh(t0,d=1.3,g=.12,p0=.2,p1=.8):
    t=T(d);e=np.sin(np.pi*t/d)**2.5;x=filt(rng.normal(size=len(t)),180,1400)*e*g*3;k=t/d;p=(p0+(p1-p0)*k)*np.pi/2;add(fx,t0,np.stack([x*np.cos(p),x*np.sin(p)],1))
def heart(t0,g=.5):
    for o,q in((0,1),(.24,.7)):t=T(.4);add(fx,t0+o,g*q*np.sin(2*np.pi*(46*t+1.2*(1-np.exp(-t*30))))*np.exp(-t*13)*np.minimum(t/.004,1))
def tick(t0,g=.10,hi=False):t=T(.09);x=filt(rng.normal(size=len(t)),1800 if hi else 1000,6500)*np.exp(-t*85)*g*4+np.sin(2*np.pi*(2300 if hi else 1500)*t)*np.exp(-t*110)*g;add(fx,t0,x,.5+rng.uniform(-.1,.1));add(wet,t0,x*.5)
def noise(t0,d,lo,hi,g,a=1.5,r=1.5,mod=0):
    n=int(d*SR)
    x=np.stack([filt(rng.normal(size=n),lo,hi) for _ in(0,1)],1)*env(n,a,r)[:,None]*g
    if mod:x*=(1+mod*np.sin(2*np.pi*.23*np.arange(n)/SR))[:,None]
    add(fx,t0,x)
def cello(t0,m,g=.10,p=.4):t=T(.34);x=filt(saw(f(m),t,18)*np.minimum(t/.008,1)*np.exp(-t*9),60,2600);add(mus,t0,x*g,p);add(wet,t0,x*g*.4,1-p)
# --- night city
c=at('city');noise(c,end('city')-c+.8,900,7500,.030,2.5,1.2);noise(c,end('city')-c,60,220,.05,3,1.5,.4);sub(c+.4,11,26,.17,3,2);strings(c+2,9,[50,57,62],.028,6,3,3)
for q,m in((2.2,74),(5.4,69),(8.3,70),(10.4,62)):piano(c+q,m,.10,.6)
# --- droplets, virus reveal
d=at('drop');whoosh(d-.5);sub(d,9,25,.16,1.5,1);strings(d+.5,8,[49,56,61,62],.026,7,3,1);noise(d,9,200,900,.018,2,1,.5);t=T(.5);add(wet,ln('drop',0)+1.0,filt(rng.normal(size=len(t)),250,2200)*np.exp(-t*11)*.5)
riser(at('title')+1.25,3.4,.2)
# --- title
h=at('title')+1.25;boom(h,1.0);braam(h,4.6,[26,38,45,50],.17);strings(h,5,[62,69,74],.03,10,.4,2);heart(h+3.2,.4);heart(h+4.2,.4)
# --- cells
c=at('cells');sub(c,12,26,.18,1,1);noise(c,12,80,420,.05,1.5,.5,.5);strings(c+.3,5.2,[50,53,57],.03,7,2,1.5);strings(c+5.4,6.2,[50,56,59],.036,10,1.5,.6)
for i in range(26):
    q=ln('cells',1)+2.2+i*.17
    if q<end('cells')-.2:cello(q,38+(i%4==3),.05+.0035*i,.3+.4*(i%2))
riser(end('cells'),3.2,.17)
# --- fever
b=at('body');boom(b,.75);sub(b,11,24,.2,.5,1.5);strings(b,11.4,[48,55,60,63],.034,9,1.2,1);noise(b,12,1800,5200,.007,3,1,.6)
q=b+1;i=0
while q<end('body')-.6:heart(q,.42);q+=.92-.022*i;i+=1
braam(ln('body',2)+1.55,3,[24,36,43],.13)
# --- clock: ticks and ostinato
c=at('clock');boom(c,.55);k=0;q=c
while q<end('clock')-.05:tick(q,.075 if k%2 else .10,k%2==0);q+=.5;k+=1
prog=[[38,50,45,50],[34,46,41,46],[31,43,38,43],[33,45,40,45]];n=int((end('clock')-c)/.25)
for i in range(4,n):
    p=prog[(i//16)%4];cello(c+i*.25,p[i%4],.065+.045*i/n+(.03 if i%8==0 else 0),.35+.3*(i%2))
for i in range(int(n/16)+1):
    p=prog[i%4];L=min(4,end('clock')-c-i*4)
    if L>.5:strings(c+i*4,L,[p[1]+12,p[2]+12,p[0]+24],.026+.004*i,8,1,1);sub(c+i*4,L-.3,p[0]-12 if p[0]>36 else p[0],.15,.3,.8)
# --- room
r=at('room');noise(r,end('room')-r+.5,700,4500,.011,1.5,1);sub(r,16,29,.10,2,2)
for i,ch in enumerate([[53,57,60,64],[52,55,60,64],[50,53,57,60],[46,53,57,62]]):strings(r+.3+i*4.1,4.1,ch,.024,5,1.6,1.8)
for q,m in((1.2,72),(2.6,76),(4.2,79),(5.3,76),(8.4,72),(10,74),(12.4,69),(14,77),(15.4,76)):piano(r+q,m,.10,.45)
for j in range(4):
    g0=r+2+j*4.19;noise(g0,1.9,300,1300,.010,.9,.9);noise(g0+2.1,1.7,200,900,.008,.7,.9)
t=T(.25);[add(wet,ln('room',0)+2.75+o,np.sin(2*np.pi*np.cumsum(np.linspace(500,1300+o*900,len(t)))/SR)*np.exp(-t*22)*.13) for o in(0,.23,.41)]
q=ln('room',2)+1.8;t=T(.05);add(fx,q,filt(rng.normal(size=len(t)),900,6000)*np.exp(-t*160)*.9);sub(q,3,24,.2,.02,1)
# --- blood
w=at('blood');whoosh(w-.6,1.6,.2);noise(w,end('blood')-w,50,380,.11,.8,.4,.35);sub(w,11,26,.2,.5,.6);q=w+.4
while q<end('blood')-.4:heart(q,.36);q+=.909
n=int((end('blood')-w)/.2);P=[[38,50,53,57],[34,46,50,53],[36,48,52,55],[33,45,49,52]]
for i in range(3,n):p=P[(i//15)%4];cello(w+i*.2,p[[0,2,1,3,2][i%5]],.075+.05*i/n,.25+.5*(i%2))
for i in range(4):strings(w+i*3,min(3,max(.6,end('blood')-w-i*3)),[m+12 for m in P[i][1:]]+[P[i][0]+24],.034+.004*i,11,.6,.8)
g0=ln('blood',1)+3.1;boom(g0,.6);strings(g0,3,[62,69,74,78],.022,10,.3,1.5)
# --- alarm: music stops, pulse only
a=at('alarm');boom(a,1.0,30);braam(a,4,[25,32,37,38],.15);sub(a,14,25,.13,.5,1.5);q=a
while q<end('alarm')-.7:heart(q,.62);q+=1/1.75
for q in np.arange(a+1.2,end('alarm')-1,2/1.75*2):t=T(.34);add(wet,q,np.sin(2*np.pi*880*t)*env(len(t),.01,.05)*.035)
strings(a+2,11,[61,62,68],.018,8,4,1.5);boom(ln('alarm',2)+.1,.7);noise(a,14,2500,6000,.004,2,1)
# --- dawn: major, open
w=at('dawn');riser(w+1.2,1.4,.05)
for i,ch in enumerate([[50,57,62,66,69],[55,59,62,67,71],[47,54,59,62,69],[45,52,57,61,64]]):strings(w+.8+i*3.05,3.05,ch,.028+.003*i,8,1.2,1.8);sub(w+.8+i*3.05,2.9,[38,31,35,33][i],.12,.6,1)
for i,m in enumerate([78,81,86,83,81,78,74,81,78,76]):piano(w+1.2+i*1.15,m,.12,.35+.03*i)
for i in range(16):t=T(.16);f0=rng.uniform(3000,4600);q=w+1+rng.uniform(0,11);[add(wet,q+j*.11,np.sin(2*np.pi*(f0*t+rng.uniform(300,900)*np.sin(2*np.pi*16*t)/50))*env(len(t),.02,.06)*.012,rng.uniform(.1,.9)) for j in range(rng.integers(2,5))]
# --- the virus returns, antibodies answer
r=at('ret');boom(r,.5);sub(r,13.5,26,.16,.6,1);strings(r,5.4,[50,53,57,61],.03,8,1.2,.8);[whoosh(ln('ret',0)+1.65+i*.95,.7,.09,.2+.3*i,.8-.3*i) for i in range(3)]
v=ln('ret',1);n=int((end('ret')-v)/.2);P=[[38,50,54,57],[43,55,59,62],[35,47,50,54],[33,45,49,52]]
for i in range(n):p=P[(i//10)%4];cello(v+i*.2,p[i%4],.05+.05*i/n,.25+.5*(i%2))
for i in range(5):
    L=min(2,end('ret')-v-i*2)
    if L>.3:strings(v+i*2,L,[m+12 for m in P[i%4][1:]],.024+.005*i,10,.4,1)
for i in range(60):t=T(.5);add(wet,v+1.2+rng.uniform(0,3.6),np.sin(2*np.pi*f(rng.choice([86,90,93,98]))*t)*np.exp(-t*11)*.02,rng.uniform(.1,.9))
riser(ln('ret',2),1.8,.09);boom(ln('ret',2)-.35,.35)
# --- finale
e=at('end');o=le('end',1)+1.3
for i,ch in enumerate([[50,57,62,66],[47,54,59,62,66],[43,50,59,62,67]]):strings(e+i*2.2,2.2,ch,.03+.006*i,9,1,1.2);sub(e+i*2.2,2.1,[38,35,31][i],.14,.4,.8)
riser(o,2.6,.17);boom(o,1.0);braam(o,5,[26,38,45,50,54],.15);strings(o,6.5,[62,66,69,74,78],.036,10,.3,3.5);sub(o,6,26,.2,.05,3);piano(o+4.6,74,.12);piano(o+5.9,69,.10);piano(o+7.3,62,.12)
# --- hall, voice, mix
L=int(3.6*SR);t=np.arange(L)/SR;n=2**int(np.ceil(np.log2(N+L)));q=np.fft.rfftfreq(n,1/SR);out=mus*.95+fx
v,sr=sf.read(B+'/voice.wav');v=np.interp(np.arange(int(len(v)/sr*SR))/SR,np.arange(len(v))/sr,v);v=np.pad(v,(0,max(0,N-len(v))))[:N];v=filt(v,75,1e9);v=v+.35*filt(v,90,220)
r=np.sqrt(np.convolve(v**2,np.ones(2400)/2400,'same'));pk=np.percentile(r[r>.01],90);gain=np.where(r>pk*.35,(np.maximum(r,1e-6)/(pk*.35))**-.4,1.);v=v*gain;v/=np.sqrt(np.mean(v[r>.02]**2))
for ch in(0,1):
    ir=rng.normal(size=L)*np.exp(-t*1.9)*np.minimum(t/.015,1);I=np.fft.rfft(ir,n)/np.sqrt((ir**2).sum())/(1+(q/3200)**2)
    X=np.fft.rfft(wet[:,ch],n)*1.0+np.fft.rfft(v,n)*.0035;out[:,ch]+=np.fft.irfft(X*I,n)[:N]
duck=np.convolve(np.clip(r/pk*2,0,1),np.hanning(24000)/np.hanning(24000).sum(),'same');bed=out/np.percentile(np.abs(out),99.5)*.42;bed*=(1-.50*duck)[:,None]
m=bed+.115*v[:,None];Tm=np.arange(N)/SR;m*=np.clip((D-Tm)/.8,0,1)[:,None];m=np.tanh(m*1.15)/1.15;sf.write(B+'/mix.wav',m[:int(D*SR)],SR)
