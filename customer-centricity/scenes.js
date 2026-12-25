// Deterministic animation: draw(t) paints the frame at second t. The yellow dot is always the customer.
const W=1920,H=1080,TAU=Math.PI*2;
const Y='#FFC629',WH='#F5F4F0',GR='#8C8C8C',DK='#3A3A3A',GN='#37C871',RD='#F0523D';
const cv=document.getElementById('c'),g=cv.getContext('2d');
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(a,b,k)=>a+(b-a)*k;
const io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}, out=x=>1-Math.pow(1-cl(x),3);
const pr=(t,a,d=.6)=>io((t-a)/d), po=(t,a,d=.6)=>out((t-a)/d);
const back=x=>{x=cl(x);const c=1.5;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const lerpHex=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(mix(v,B[i],k)))})`};
function al(a,f){g.save();g.globalAlpha*=cl(a);f();g.restore()}
function T(s,x,y,size,col=WH,w=600,align='left'){g.font=`${w} ${size}px "Inter Display"`;g.fillStyle=col;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(s,x,y)}
function disc(x,y,r,col){if(r<=0)return;g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=col;g.fill()}
function arc(x,y,r,a,b,col,w=5){if(r<=0)return;g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.stroke()}
function line(p,col,w=5){g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke()}
function box(x,y,w,h,r,fill,stroke,lw=5){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function check(x,y,s,col,k=1,w=7){if(k<=0)return;const a=[x-s*.5,y+s*.02],b=[x-s*.12,y+s*.4],c=[x+s*.55,y-s*.4];
 const k1=cl(k/.35),k2=cl((k-.35)/.65),p=[a,[mix(a[0],b[0],k1),mix(a[1],b[1],k1)]];if(k2>0)p.push([mix(b[0],c[0],k2),mix(b[1],c[1],k2)]);line(p,col,w)}
function along(P,u){u=cl(u,0,P.length-1);const i=Math.min(Math.floor(u),P.length-2),k=u-i;return[mix(P[i][0],P[i+1][0],k),mix(P[i][1],P[i+1][1],k)]}
// left-hand heading used by all nine points
function head(s,label,lines){const a=po(s.t,s.c(0),.5);al(a,()=>T(label,140,300,38,GR,500));
 lines.forEach((l,i)=>{const k=po(s.t,s.c(0)+.15+i*.12,.6);al(k,()=>T(l,136,400+i*100+(1-k)*30,88,WH,700))})}
const CX=1370,CY=490;

const S={};
S.hook={draw(s){const n=9,m=5,p=118,x0=960-(n-1)*p/2,y0=460-(m-1)*p/2;
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){if(i==4&&j==2)continue;const d=Math.hypot(i-4,j-2);
  const a=po(s.t,.0+d*.04,.35),k=po(s.t,s.c(0)+.1+d*.22,.35),x=x0+i*p,y=y0+j*p;
  al(a,()=>{box(x-46,y-46,92,92,18,lerpHex('#1C1C1C',GN,k));check(x,y,40,'#000000',k,9)})}
  // the customer turns unhappy: eyes appear, mouth bends down
  const f=pr(s.t,s.c(1)+.45,.5),sad=pr(s.t,s.c(1)+.8,.6);if(f>0)s.after=()=>{const d=S.hook.dot(s);al(f,()=>{
   disc(d.x-20,d.y-12,6.5,'#000000');disc(d.x+20,d.y-12,6.5,'#000000');
   g.beginPath();g.moveTo(d.x-23,d.y+20+sad*8);g.quadraticCurveTo(d.x,d.y+20-sad*16,d.x+23,d.y+20+sad*8);g.strokeStyle='#000000';g.lineWidth=6;g.lineCap='round';g.stroke()})}},
 dot(s){const k=pr(s.t,s.c(1)+.2,.6),q=cl((s.t-s.c(1)-.9)/.8);return{x:960+Math.sin(q*Math.PI*5)*7*(1-q),y:460,r:mix(40,58,k)*back(po(s.t,0,.6)),a:1}}};

S.title={draw(s){const t=s.t,e=pr(t,s.c(2)-.15,.8),k=po(t,s.c(0),.8);
 al(k,()=>T('Customer Centricity',960,230+(1-k)*30,132,WH,700,'center'));
 const names=['Tickets','Contracts','Systems','Projects'];
 al(1-e,()=>{[150,235].forEach((r,i)=>arc(960,560,r*mix(.6,1,po(t,s.c(1)+i*.15,.8)),0,TAU,`rgba(140,140,140,${.55*po(t,s.c(1)+i*.15,.8)})`,3));
  names.forEach((n,i)=>{const q=po(t,s.c(1)+.3+i*.2,.7),a=i*TAU/4+.5+t*.22,R=mix(i%2?330:60,i%2?235:150,q),x=960+Math.cos(a)*R*1.0,y=560+Math.sin(a)*R;
   al(q,()=>{g.font='600 32px "Inter Display"';const w=g.measureText(n).width+44;box(x-w/2,y-31,w,62,31,'#000000',WH,3);T(n,x,y+11,32,WH,600,'center')})})});
 [['3','benefits',.13],['3','mistakes',.32],['3','strategies',.52]].forEach(([n,w,f],i)=>{const q=po(t,s.c(2)+f*s.d(2),.6),x=960+(i-1)*440;
  al(q,()=>{T(n,x,690+(1-q)*40,220,WH,700,'center');T(w,x,770+(1-q)*40,56,GR,500,'center')})})},
 dot(s){const k=pr(s.t,s.c(0)-.1,1.0),e=pr(s.t,s.c(2)-.15,.8);return{x:960,y:mix(mix(460,560,k),370,e),r:mix(58,34,e)*(1+.05*Math.sin(s.t*3)),a:1}}};

function card(word){return{draw(s){const k=po(s.t,.15,.6);al(k,()=>T(word,960-20,600+(1-k)*50,230,WH,700,'center'))},
 dot(s){g.font='700 230px "Inter Display"';const w=g.measureText(word).width,k=cl((s.t-.35)/.7),b=k<.55?1-Math.pow(k/.55,2):Math.sin((k-.55)/.45*Math.PI)*.14;
  return{x:960-20+w/2+40,y:578-b*330,r:24,a:1}}}}
S.cardB=card('3 benefits');S.cardM=card('3 mistakes');S.cardS=card('3 strategies');

const seeds=[...Array(22)].map((_,i)=>{const a=i*2.39996,r=95+Math.sqrt(i/22)*120;return[a,r]});
S.b1={draw(s){const t=s.t;head(s,'Benefit 1',['Customers stay']);
 const cn=s.c(1)+.75,k=po(t,cn,1.4);al(po(t,cn,.4),()=>{T(Math.round(43*k)+'%',132,690,200,Y,700);T('better customer retention',140,755,44,WH,500);T('Forrester, 2024. Customer-obsessed B2B firms',140,812,28,GR,500)});
 const close=pr(t,s.c(1)-.2,.9),gap=mix(.42,0,close),R=290;
 al(po(t,.2,.6),()=>arc(CX,CY,R,gap,TAU-gap+.001,WH,7));
 for(let i=0;i<4;i++){const q=cl((t-.3-i*.42)/2.2);const x=CX+mix(120,560,q),y=CY+Math.sin(i*2+q*5)*32;al(Math.min(q*6,(1-q)*2.5),()=>disc(x,y,15,GR))}
 seeds.forEach(([a,r],i)=>{const q=back(po(t,.3+i*.03,.5)),A=a+t*.18;disc(CX+Math.cos(A)*r,CY+Math.sin(A)*r,15*q,WH)})},
 dot(s){return{x:CX,y:CY,r:48,a:1}}};

const LX=1000,LY=760,LW=700,LH=500;
const g1=u=>LY-LH/1.28*Math.pow(u,1.7), g2=u=>LY-LH*Math.pow(u,1.7);
S.b2={u:s=>pr(s.t,s.c(1)-.1,3),draw(s){const t=s.t;head(s,'Benefit 2',['You grow faster']);const u=S.b2.u(s);
 al(po(t,.3,.6),()=>line([[LX,LY-540],[LX,LY],[LX+LW+60,LY]],DK,4));
 const P=f=>{const p=[];for(let i=0;i<=60;i++){const v=i/60*u;p.push([LX+LW*v,f(v)])}return p};
 if(u>0){line(P(g1),GR,7);line(P(g2),Y,9);disc(LX+LW*u,g1(u),12,GR)}
 al(pr(t,s.c(1)+2.4,.6),()=>{T('Customer-obsessed',LX+LW-50,g2(1)+8,34,Y,600,'right');T('Others',LX+LW+30,g1(1)+12,34,GR,600)});
 [['28%','faster revenue growth',1],['33%','higher profitability growth',2]].forEach(([n,l,i])=>{const at=s.c(i)+s.d(i)*.55,k=po(t,at,1);
  al(po(t,at,.4),()=>{const y=560+(i-1)*150;T(Math.round(parseInt(n)*k)+'%',136,y,120,Y,700);T(l,425,y-4,36,WH,500)})});
 al(po(t,s.c(1)+1,.6),()=>T('Forrester, 2024. B2B firms, compared with others',140,812,28,GR,500))},
 dot(s){const u=S.b2.u(s);return{x:LX+LW*u,y:g2(u),r:26,a:1}}};

S.b3={j:s=>pr(s.t,s.c(2)-.1,1.1),draw(s){const t=s.t,j=S.b3.j(s);head(s,'Benefit 3',['You become','a partner']);
 const x=mix(CX-260,CX,j),R=mix(105,215,j);
 al(po(t,.2,.6),()=>{arc(x,CY,R,0,TAU,WH,7);al(1-j*2,()=>T('You',x,CY+15,46,WH,600,'center'))});
 const p=po(t,s.c(1),.6)*(1-j*1.6);
 al(p,()=>{g.setLineDash([4,18]);line([[x+R+30,CY],[CX+260-80,CY]],GR,5);g.setLineDash([]);
  const o=Math.sin(t*3.2)*22,bx=CX+10+o;box(bx-75,CY-40,150,80,14,'#000000',GR,4);T('Price',bx,CY+14,40,WH,600,'center')});
 al((j-.6)*2.5,()=>T('Shared goals',CX,CY+R+112,50,WH,600,'center'));
 if(j>.9){const q=(t*.6)%1;al((1-q)*.5*(j-.9)*10,()=>arc(CX,CY,215+q*45,0,TAU,WH,3))}},
 dot(s){const j=S.b3.j(s);return{x:mix(CX+260,CX,j),y:CY,r:mix(52,72,j),a:1}}};

S.m1={k:s=>pr(s.t,s.c(2)+s.d(2)*.5,.9),draw(s){const t=s.t,k=S.m1.k(s),R=290;head(s,'Mistake 1',['Measuring only','the service']);
 al(po(t,.2,.5),()=>{const q=mix(.85,1,back(po(t,.2,.7)));g.save();g.translate(CX,CY);g.scale(q,q);
  disc(0,0,R,GN);g.save();g.beginPath();g.arc(0,0,R,0,TAU);g.clip();
  const m=po(t,s.c(1),.8);[-1.5,-.9,-.3,.3,.9,1.5].forEach(v=>{g.beginPath();for(let i=0;i<=40;i++){const y=mix(-R,R,i/40),b=Math.sqrt(Math.max(0,1-(y/R)**2)),x=Math.sin(v*.95)*R*b+Math.sin(i*1.1)*9*b;i?g.lineTo(x,y):g.moveTo(x,y)}
   g.strokeStyle=`rgba(12,92,48,${m})`;g.lineWidth=34;g.stroke()});g.restore();
  check(0,0,150,'#000000',po(t,s.c(0)+.5,.6)*(m<.5?1:0)||0,24);
  if(k>0){g.save();g.beginPath();g.rect(mix(R+5,-R-5,k),-R-5,2*R+10,2*R+10);g.clip();disc(0,0,R,'#1E8A4A');disc(0,0,R-16,'#EAF5DC');disc(0,0,R-38,RD);
   for(let i=0;i<14;i++){const a=i/14*TAU+.2,r=i%2?185:135;g.save();g.rotate(a);g.beginPath();g.ellipse(r,0,14,7,0,0,TAU);g.fillStyle='#000000';g.fill();g.restore()}g.restore();
   if(k<1)line([[mix(R,-R,k),-Math.sqrt(Math.max(0,1-(1-2*k)**2))*R],[mix(R,-R,k),Math.sqrt(Math.max(0,1-(1-2*k)**2))*R]],WH,6)}
  g.restore()});
 al(po(t,s.c(0)+.8,.5)*(1-k*2.5),()=>T('The report: all green',CX,CY+R+75,46,GN,600,'center'));
 al((k-.6)*2.5,()=>T('The experience: red',CX,CY+R+75,46,RD,600,'center'))},
 dot(s){const k=S.m1.k(s);return{x:CX,y:CY,r:k>.5?mix(0,58,back((k-.5)*2)):mix(24,0,po(s.t,.25,.4)),a:1}}};

const BX=[CX-300,CX,CX+300],BN=['Sales','Delivery','Support'];
S.m2={draw(s){const t=s.t;head(s,'Mistake 2',['Leaving it to one','department']);
 BN.forEach((n,i)=>al(po(t,.25+i*.12,.5),()=>{box(BX[i]-120,CY-60,240,270,22,null,WH,6);T(n,BX[i],CY+270,42,WH,600,'center')}));
 // progress is wiped at every hand-over
 const u=S.m2.u(s),i=Math.min(2,Math.floor(u+.5));if(u>=0){const f=cl(t<s.c(2)?.0+pr(t,S.m2.at(s,i)+.45,.5):1);
  const z=pr(t,s.c(2)+s.d(2)*.6,.5);al(1,()=>{box(BX[i]-80,CY+155,160,16,8,DK);const w=160*.8*f*(1-z);if(w>8)box(BX[i]-80,CY+155,w,16,8,Y)});
  al(z,()=>T('0%',BX[i],CY+130,44,RD,700,'center'))}},
 at:(s,i)=>i==0?s.c(1)-.6:s.c(1)+s.d(1)*(i==1?.5:.76),
 u:s=>pr(s.t,S.m2.at(s,1),.6)+pr(s.t,S.m2.at(s,2),.6),
 dot(s){const u=S.m2.u(s),f=u%1,z=pr(s.t,s.c(2)+s.d(2)*.6,.5);return{x:mix(BX[0],BX[2],u/2),y:CY+30-Math.sin(f*Math.PI)*190,r:mix(46-u*7,24,z),a:mix(1,.75,z)}}};

S.m3={draw(s){const t=s.t;head(s,'Mistake 3',['You ask,','but never act']);const bx=CX+210,by=CY+230;
 const N=9,t0=s.c(1)-.7,dt=s.d(1)*.085;
 for(let i=0;i<N;i++){const k=pr(t,t0+i*dt,.75);if(k<=0)continue;const rot=((i*37)%11-5)*.018,x=mix(CX-260,bx+((i*53)%17-8)*1.5,k),y=mix(CY,by-30-i*46,k)-Math.sin(k*Math.PI)*110;
  g.save();g.translate(x,y);g.rotate(rot+(1-k)*-.3);g.scale(mix(.3,1,k),mix(.3,1,k));const c=lerpHex(WH,'#6A6A6A',pr(t,s.c(1)+s.d(1)*.7,.8));
  box(-120,-19,240,38,8,c,'#000000',5);for(let q=0;q<5;q++)disc(-72+q*36,0,8,'#000000');g.restore()}
 al(po(t,.3,.5),()=>line([[bx-160,by-60],[bx-160,by],[bx+160,by],[bx+160,by-60]],WH,7));
 al(po(t,.4,.5),()=>T('Survey results',bx,by+65,42,WH,600,'center'));
 al(pr(t,s.c(1)+s.d(1)*.68,.5),()=>T('No change',CX-260,by+65,42,RD,600,'center'))},
 dot(s){const z=pr(s.t,s.c(1)+s.d(1)*.68,1),p=s.t>s.c(1)-.7&&z<=0?1+.06*Math.sin(s.t*14):1;return{x:CX-260,y:CY+z*60,r:mix(72,40,z)*p,a:mix(1,.45,z)}}};

S.s1={draw(s){const t=s.t;head(s,'Strategy 1',['Measure','outcomes']);
 [['SLA','Was the system up?',s.c(1),WH],['XLA','Could people do their work?',s.c(2),Y]].forEach(([n,q,at,c],i)=>{const k=po(t,at,.6),y=230+i*290,x=980;
  al(k,()=>{const o=(1-k)*50;box(x,y+o,790,240,28,null,c,6);T(n,x+50,y+o+108,84,c,700);T(q,x+50,y+o+182,42,WH,500);
   if(i==0){arc(x+675,y+o+95,48,0,TAU,WH,6);check(x+675,y+o+95,44,WH,po(t,at+s.d(1)*.6,.5),9)}})});
 const f=po(t,s.c(1)+.4,.5);al(f*(1-pr(t,s.c(2)+.3,.5)),()=>T('Service level agreement',984,215,32,GR,500));
 al(po(t,s.c(2)+.4,.5),()=>T('Experience level agreement',984,805,32,GR,500));
 const ck=po(t,s.c(2)+s.d(2)*.72,.5);s.after=()=>check(980+675,520+95,50,'#000000',ck,10)},
 dot(s){const k=pr(s.t,s.c(2)+.2,.9),a=back(po(s.t,.1,.6));return{x:mix(CX,1655,k),y:mix(CY,615,k)-Math.sin(k*Math.PI)*0,r:mix(70*(1-po(s.t,s.c(1)-.2,.4)),56,k),a:1}}};

S.s2={draw(s){const t=s.t,j=pr(t,s.c(1)+.1,1.4),R=250;head(s,'Strategy 2',['One owner','per customer']);
 al(po(t,.2,.5),()=>{BN.forEach((n,i)=>{const a=-Math.PI/2+(i-1)*TAU/3,tx=CX+Math.cos(a)*R,ty=CY+30+Math.sin(a)*R,x=mix(BX[i],tx,j),y=mix(CY+75,ty,j),w=mix(240,220,j),h=mix(270,84,j);
   if(i==0&&j>.4)al((j-.4)*1.7,()=>arc(CX,CY+30,R,0,TAU*cl((j-.4)/.6),Y,7));});
  BN.forEach((n,i)=>{const a=-Math.PI/2+(i-1)*TAU/3,tx=CX+Math.cos(a)*R,ty=CY+30+Math.sin(a)*R,x=mix(BX[i],tx,j),y=mix(CY+75,ty,j),w=mix(240,220,j),h=mix(270,84,j);
   box(x-w/2,y-h/2,w,h,mix(22,42,j),'#000000',WH,6);T(n,x,y+15,42,WH,600,'center')})});
 },
 dot(s){const j=pr(s.t,s.c(1)+.1,1.4);return{x:CX,y:mix(200,CY+30,j),r:mix(44,80,j)*(1+(j>=1?.04*Math.sin(s.t*4):0)),a:1}}};

S.s3={ang:s=>{const d=s.d(1),c=s.c(1);return(pr(s.t,c+d*.14,.7)+pr(s.t,c+d*.42,.7)+pr(s.t,c+d*.86,.8))},
 draw(s){const t=s.t,R=240,u=S.s3.ang(s);head(s,'Strategy 3',['Close the loop']);const cy=CY+30;
 al(po(t,.2,.6),()=>arc(CX,cy,R,0,TAU,DK,8));if(u>0)arc(CX,cy,R,-Math.PI/2,-Math.PI/2+u*TAU/3,Y,10);
 [['Ask',0],['Fix',.22],['Tell',.45]].forEach(([n,f],i)=>{const a=-Math.PI/2+i*TAU/3,x=CX+Math.cos(a)*R,y=cy+Math.sin(a)*R,k=po(t,s.c(1)+f*s.d(1),.4);
  al(po(t,.3+i*.1,.5),()=>{disc(x,y,62,'#000000');arc(x,y,62,0,TAU,k>0?lerpHex('#8C8C8C',WH,k):GR,6);
   const [lx,ly,al2]=i==0?[x,y-90,'center']:i==1?[x+90,y+20,'left']:[x-90,y+20,'right'];T(n,lx,ly,58,k>.5?WH:GR,700,al2)})})},
 dot(s){const a=-Math.PI/2+S.s3.ang(s)*TAU/3;return{x:CX+Math.cos(a)*240,y:CY+30+Math.sin(a)*240,r:36,a:1}}};

S.outro={draw(s){const t=s.t,e=pr(t,s.e(2)+.25,.8),q=po(t,s.c(1)-.1,.7),k=po(t,s.c(0),.6);
 al(k*(1-pr(t,s.c(1)-.45,.4)),()=>T('Start small',960,680+(1-k)*30,150,WH,700,'center'));
 al(q*(1-e),()=>{T('What would make',960,640+(1-q)*30,116,WH,700,'center');T('your work easier?',960,765+(1-q)*30,116,WH,700,'center')});
 const c=po(t,s.c(2),.9);arc(960,360,mix(60,150,c),-Math.PI/2,-Math.PI/2+TAU*Math.max(.0001,c),c>0?WH:'rgba(0,0,0,0)',8);
 al(e,()=>{T('Customer Centricity',960,720,132,WH,700,'center');T('Put the customer at the center',960,800,50,Y,500,'center');
  T('Figures: Forrester, B2B Summit North America, May 2024. Results are correlations, not guarantees.',960,1000,26,GR,500,'center')})},
 dot(s){return{x:960,y:360,r:72*(1+.05*Math.sin(s.t*3.2)),a:1}}};

let TL;const mk=(i,t)=>{const s=TL.scenes[i];return{t:t-s.t0,c:j=>s.lines[j].t0-s.t0,d:j=>s.lines[j].t1-s.lines[j].t0,e:j=>s.lines[j].t1-s.t0,len:s.t1-s.t0}};
function subtitle(t){for(const s of TL.scenes)for(const l of s.lines)if(t>=l.t0-.05&&t<l.t1+.25){
  g.font='600 44px Inter';const w=l.text.split(' ');let rows=[l.text];
  if(g.measureText(l.text).width>1250){let best=1e9;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(g.measureText(a).width,g.measureText(b).width);if(m<best){best=m;rows=[a,b]}}}
  g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=WH;rows.forEach((r,i)=>g.fillText(r,960,(rows.length>1?954:982)+i*58));return}}
function draw(t){let i=TL.scenes.findIndex(s=>t<s.t1);if(i<0)i=TL.scenes.length-1;
 g.globalAlpha=1;g.fillStyle='#000000';g.fillRect(0,0,W,H);
 const sc=TL.scenes[i],s=mk(i,t),D=S[sc.id],last=i==TL.scenes.length-1,fade=last?1:cl((s.len-s.t)/.3);
 al(fade,()=>D.draw(s));
 let d=D.dot(s);if(i>0&&s.t<.7){const p=S[TL.scenes[i-1].id].dot(mk(i-1,sc.t0)),k=io(s.t/.7);d={x:mix(p.x,d.x,k),y:mix(p.y,d.y,k),r:mix(p.r,d.r,k),a:mix(p.a,d.a,k)}}
 al(d.a,()=>disc(d.x,d.y,d.r,Y));if(s.after)al(fade,s.after);
 subtitle(t);
 if(last){const z=cl((s.t-s.len+.6)/.5);if(z>0){g.fillStyle=`rgba(0,0,0,${z})`;g.fillRect(0,0,W,H)}}}
