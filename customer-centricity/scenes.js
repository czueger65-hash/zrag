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

// ---- example slides: one per point, full width under a heading ----
function dhead(s,label,title){al(po(s.t,.15,.5),()=>T(label,140,130,34,GR,500));const k=po(s.t,.25,.6);al(k,()=>T(title,137,215+(1-k)*24,76,WH,700))}
// m: 1 sad, 0 neutral, -1 happy
function face(x,y,r,m,a=1){const q=r/58;al(a,()=>{disc(x-20*q,y-12*q,6.5*q,'#000000');disc(x+20*q,y-12*q,6.5*q,'#000000');
 g.beginPath();g.moveTo(x-23*q,y+(20+m*8)*q);g.quadraticCurveTo(x,y+(20-m*16)*q,x+23*q,y+(20+m*8)*q);g.strokeStyle='#000000';g.lineWidth=6*q;g.lineCap='round';g.stroke()})}

S.b1x={draw(s){const t=s.t,y1=350,y2=590,cx=i=>560+i*102;dhead(s,'Benefit 1: Customers stay','Income that continues');
 const cell=(i,y,at,n=1,o)=>{const k=po(t,at,.4);al(k,()=>{const w=82+(n-1)*102;o?(box(cx(i),y,w,120,14,null,RD,5),T(o,cx(i)+w/2,y+71,30,WH,600,'center')):box(cx(i),y+(1-k)*30,w,120,14,GN)})};
 al(po(t,s.c(0),.5),()=>T('Customer stays',140,y1+75,42,WH,600));for(let i=0;i<12;i++)cell(i,y1,s.c(0)+.2+i*.17);
 al(po(t,s.c(1)-.1,.5),()=>{T('Customer leaves',140,y2+75,42,WH,600);disc(505,y2+60,26,DK)});for(let i=0;i<5;i++)cell(i,y2,s.c(1)+i*.1);
 cell(5,y2,s.c(2),3,'Win a new one');cell(8,y2,s.c(2)+s.d(2)*.5,3,'Learn systems');cell(11,y2,s.c(2)+s.d(2)*.95);
 al(po(t,s.c(0)+.6,.5),()=>T('Income per month, over one year',560,790,32,GR,500))},
 dot(s){return{x:505,y:410,r:26,a:1}}};

S.b2x={top:s=>pr(s.t,s.c(1),.5)+pr(s.t,s.c(1)+s.d(1)*.42,.5)+pr(s.t,s.c(1)+s.d(1)*.78,.5),draw(s){const t=s.t,u=S.b2x.top(s);dhead(s,'Benefit 2: You grow faster','One service leads to the next');
 al(po(t,.3,.5),()=>line([[300,825],[820,825]],DK,5));
 ['Support','Cloud','Security'].forEach((n,i)=>{const k=cl(u-i);if(k>0)al(k*2,()=>{const y=820-(i+1)*132+(1-k)*20;box(360,y,400,122,18,'#000000',WH,6);T(n,560,y+77,48,WH,600,'center')})});
 const d=S.b2x.dot(s);[270,415,560].forEach((y,i)=>{const at=s.c(2)+.25+i*.28,k=pr(t,at,.6),q=back(po(t,at+.5,.5));if(k<=0)return;const a=[d.x+75,d.y],b=[1270,y];
  line([a,[mix(a[0],b[0],k),mix(a[1],b[1],k)]],GR,4);disc(1330,y,40*q,Y);al(po(t,at+.5,.4),()=>T('New customer',1400,y+15,44,WH,600))})},
 dot(s){const u=S.b2x.top(s);return{x:560,y:820-48-u*132-Math.sin((u%1)*Math.PI)*45,r:44,a:1}}};

S.b3x={draw(s){const t=s.t;dhead(s,'Benefit 3: You become a partner','Same request, two reactions');
 const q=po(t,s.c(0)+.3,.5);al(q,()=>{box(290,290,620,120,28,null,Y,5);T('“We need 10 laptops.”',600,366,46,WH,600,'center')});
 al(po(t,s.c(1)-.1,.5),()=>{box(140,480,790,370,28,null,GR,5);T('Supplier',190,550,38,GR,500);T('“Here is your quote.”',190,640,54,WH,600)});
 al(po(t,s.c(2)-.1,.5),()=>{box(990,480,790,370,28,null,WH,6);T('Partner',1040,550,38,GR,500);T('“Who are they for?”',1040,640,54,WH,600)});
 al(po(t,s.c(2)+s.d(2)*.5,.5),()=>T('A new team, starting Monday',1040,710,40,Y,500));
 ['Laptops','Accounts','Access'].forEach((n,i)=>{const at=s.c(3)+s.d(3)*[.1,.28,.5][i],x=1040+[0,245,510][i];al(po(t,at,.4),()=>{check(x+18,785,34,GN,po(t,at,.4),8);T(n,x+48,799,38,WH,600)})})},
 dot(s){return{x:200,y:350,r:48,a:1}}};

S.m1x={draw(s){const t=s.t,d=s.d(1),c=s.c(1);dhead(s,'Mistake 1: Measuring only the service','One ticket, two views');
 al(po(t,s.c(0)+.2,.5),()=>{box(140,290,790,540,28,null,GR,5);T('The report',190,375,44,GR,500)});
 [['Answered in 10 minutes',.17],['Solved in 4 hours',.5]].forEach(([n,f],i)=>{const k=po(t,c+f*d,.4);al(k,()=>{T(n,190,490+i*95,50,WH,600);check(850,474+i*95,42,GN,k,9)})});
 al(po(t,c+.8*d,.4),()=>{box(190,690,690,96,20,GN);T('Target met',535,755,50,'#000000',700,'center')});
 const k=po(t,s.c(2)-.1,.5);al(k,()=>{box(990,290,790,540,28,null,RD,6);T('The customer',1040,375,44,GR,500)});
 al(po(t,s.c(2)+s.d(2)*.35,.5),()=>T('“I missed my deadline.”',1385,755,54,WH,600,'center'));
 s.after=()=>face(1385,540,92,pr(t,s.c(2)+.6,.6),k)},
 dot(s){return{x:1385,y:540,r:92,a:1}}};

const PA=[150,-90,30].map(v=>v*Math.PI/180);
function wedge(x,y,i,off,fill,stroke){const a=PA[i],ox=x+Math.cos(a)*off,oy=y+Math.sin(a)*off,h=Math.PI/3;g.beginPath();g.arc(ox,oy,205,a-h,a+h);g.arc(ox,oy,88,a+h,a-h,true);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=stroke;g.lineWidth=6;g.lineJoin='round';g.stroke()}
S.m2x={draw(s){const t=s.t,z=pr(t,s.c(3)+.1,1.1);dhead(s,'Mistake 2: Leaving it to one department','Everyone knows a part');
 [['Sales','knows the goals',610,700,'right'],['Delivery','knows the system',1215,400,'left'],['Support','knows the problems',1310,700,'left']].forEach(([n,w,x,y,l],i)=>{const k=po(t,s.c(i)-.05,.5);
  al(po(t,.2,.5),()=>wedge(960,600,i,22+z*48,lerpHex('#000000',WH,k*(1-z*.75)),lerpHex('#8C8C8C',WH,k*(1-z*.6))));
  al(k*(1-z*.45),()=>{T(n,x,y,56,WH,700,l);T(w,x,y+54,40,GR,500,l)})})},
 dot(s){const z=pr(s.t,s.c(3)+.1,1.1);return{x:960,y:600,r:mix(62,40,z),a:mix(1,.5,z)}}};

const SAD=[1,4,5,7,8],QT=[[],[4,7],[4,7,1,8],[4,7,1,8,5]],fx=(c,i)=>200+c*420+(i%5)*72,fy=i=>i<5?440:520;
S.m3x={draw(s){const t=s.t;dhead(s,'Mistake 3: You ask, but never act','Silence is not satisfaction');
 QT.forEach((q,c)=>{const at=c==0?.3:s.c(0)+[0,.9,1.9,s.c(1)-s.c(0)+.5][c],k=po(t,at,.5);al(k,()=>{T('Survey '+(c+1),172+c*420,370,42,WH,600);
  for(let i=0;i<10;i++){const quiet=q.includes(i),x=fx(c,i),y=fy(i);if(quiet)arc(x,y,25,0,TAU,'#5A5A5A',4);else{disc(x,y,28,Y);if(c||i!=4)face(x,y,28,SAD.includes(i)?1:-1)}}
  T((10-q.length)+' answers',172+c*420,625,42,GR,500)})});
 al(po(t,s.c(2),.5),()=>{box(1432,690,320,90,20,GN);T('Score: good',1592,750,44,'#000000',700,'center')});
 al(po(t,s.c(2)+s.d(2)*.5,.5),()=>T('5 unhappy customers, no longer heard',1380,750,44,RD,600,'right'));
 s.after=()=>face(fx(0,4),fy(4),28,1,po(t,.4,.4))},
 dot(s){return{x:fx(0,4),y:fy(4),r:28,a:1}}};

S.s1x={end:s=>mix(1560,1010,pr(s.t,s.c(3)+.1,1.1)),tip:s=>mix(300,1560,pr(s.t,s.c(2)+.1,1.7)),draw(s){const t=s.t,e=S.s1x.end(s),shr=pr(t,s.c(3)+.1,1.1);dhead(s,'Strategy 1: Measure outcomes','Measure until it works again');
 al(po(t,.3,.5),()=>{T('Problem starts',300,820,36,GR,500,'center');g.setLineDash([3,14]);line([[300,330],[300,770]],DK,4);g.setLineDash([])});
 const k=pr(t,s.c(1)+.2,1.3);al(po(t,s.c(1),.4),()=>{T('“How fast did we close the ticket?”',330,375,42,WH,600);line([[300,430],[mix(302,900,k),430]],WH,30)});
 al(po(t,s.c(1)+1.3,.4),()=>{T('Ticket closed',900,820,36,WH,600,'center');g.setLineDash([3,14]);line([[900,470],[900,770]],DK,4);g.setLineDash([])});
 const u=Math.min(S.s1x.tip(s),e);al(po(t,s.c(2),.4),()=>{T('“How soon was the customer working again?”',330,585,42,Y,600);line([[300,650],[Math.max(302,u),650]],Y,30)});
 al(po(t,s.c(2)+1.6,.4),()=>{const lx=Math.max(e,1190);T('Working again',mix(e,lx,shr),820,36,Y,600,'center');g.setLineDash([3,14]);line([[e,700],[e,770]],DK,4);g.setLineDash([])});
 al(po(t,s.c(2)+1.6,.5)*(1-shr*2),()=>T('Still waiting',1230,722,38,RD,600,'center'))},
 dot(s){const z=po(s.t,s.c(2)-.3,.3);return{x:Math.min(S.s1x.tip(s),S.s1x.end(s)),y:650,r:40,a:1}}};

S.s2x={draw(s){const t=s.t,j=pr(t,s.c(0)+.2,1.2);dhead(s,'Strategy 2: One owner per customer','What the owner does');
 al(po(t,.15,.5),()=>{for(let i=0;i<3;i++)wedge(490,580,i,mix(70,0,j),lerpHex('#3A3A3A',WH,j),j>.98?'#000000':'#000000')});
 if(j>.8)arc(490,580,232,-Math.PI/2,-Math.PI/2+TAU*pr(t,s.c(0)+1.2,.8)+.001,Y,9);
 ['Knows the customer’s goals','Leads the regular review','Gets problems fixed'].forEach((n,i)=>{const k=po(t,s.c(i+1),.5),y=430+i*150;al(k,()=>{check(900,y-4,52,Y,k,11);T(n,970+(1-k)*30,y+18,60,WH,600)})})},
 dot(s){const c=s.c(4);return{x:490,y:580,r:62*(1+.09*Math.sin(cl((s.t-c)/1.2)*Math.PI*4)),a:1}}};

S.s3x={draw(s){const t=s.t;dhead(s,'Strategy 3: Close the loop','Show what their answer changed');
 al(po(t,s.c(0)+s.d(0)*.22,.5),()=>{T('You said',145,340,38,GR,500);box(140,365,1060,150,28,null,Y,6);T('Password resets take too long.',195,458,54,WH,600)});
 const k=pr(t,s.c(1)-.1,.5);al(k,()=>{const y=mix(540,585,k);line([[670,540],[670,y+20]],WH,7);if(k>.8)line([[648,583],[670,607],[692,583]],WH,7)});
 al(po(t,s.c(1)+.1,.5),()=>{T('We changed',145,615,38,GR,500);box(140,640,1060,150,28,null,WH,6);T('Reset it yourself, in 2 minutes.',195,733,54,WH,600);check(1125,714,48,GN,po(t,s.c(1)+s.d(1)*.8,.5),11)});
 s.after=()=>face(1500,575,130,mix(1,-1,pr(t,s.c(2)-.3,.9)),po(t,.5,.5))},
 dot(s){const h=cl((s.t-s.c(2)-.3)/.8);return{x:1500,y:575,r:130*(1+.05*Math.sin(h*Math.PI)),a:1}}};

// ---- "For your company" slides: one per point, marked by the yellow badge ----
function yhead(s,label,title){al(po(s.t,.1,.5),()=>{box(140,88,316,58,29,Y);T('For your company',298,128,34,'#000000',700,'center');T(label,484,129,34,GR,500)});
 const k=po(s.t,.25,.6);al(k,()=>T(title,137,225+(1-k)*24,76,WH,700))}
function pill(x,y,w,h,txt,k,c=WH,size=48){al(k,()=>{box(x,y+(1-k)*30,w,h,h/2,null,c,6);T(txt,x+w/2,y+(1-k)*30+h/2+size*.35,size,WH,600,'center')})}
function dash(x,y,w,h,r,c){g.setLineDash([10,16]);box(x,y,w,h,r,null,c,4);g.setLineDash([])}
function head2(x,y,a,c){const q=(v)=>[x-Math.cos(a+v)*26,y-Math.sin(a+v)*26];line([q(.6),[x,y],q(-.6)],c,7)}

S.b1y={f:s=>mix(.04,.7,pr(s.t,s.c(1)-.1,1.8)),draw(s){const t=s.t,f=S.b1y.f(s);yhead(s,'Benefit 1: Customers stay','Income you can plan with');
 al(po(t,.3,.5),()=>{T('Next year’s income',140,365,42,GR,500);box(140,400,1640,140,24,null,DK,5);box(140,400,1640*f,140,24,GN)});
 al(po(t,s.c(1)+1.1,.5),()=>T('Already under contract',200,487,50,'#000000',700));al(po(t,s.c(1)+1.8,.5),()=>T('Still to win',1580,487,44,GR,500,'center'));
 ['Hire','Train','Invest'].forEach((n,i)=>pill(140+i*570,650,500,130,n,po(t,s.c(2)+s.d(2)*[.18,.32,.48][i],.5),WH,56))},
 dot(s){return{x:140+1640*S.b1y.f(s),y:470,r:46,a:1}}};

S.b2y={draw(s){const t=s.t;yhead(s,'Benefit 2: You grow faster','Less effort for each sale');
 const row=(names,y,at,dt)=>names.forEach((n,i)=>{const k=po(t,at+i*dt,.45),x=140+i*336,l=i==names.length-1;al(k,()=>{if(i)line([[x-36,y+55],[x-6,y+55]],GR,5);box(x,y,296,110,18,l?GN:null,l?null:WH,5);T(n,x+148,y+69,40,l?'#000000':WH,l?700:600,'center')})});
 al(po(t,s.c(1)-.2,.5),()=>T('New customer',140,350,42,GR,500));row(['First call','Meeting','Tender','Negotiation','Contract'],380,s.c(1),.45);
 al(po(t,s.c(2)-.2,.5),()=>T('Customer who trusts you',140,630,42,Y,600));row(['Conversation','Contract'],660,s.c(2)+.3,.9)},
 dot(s){const k=pr(s.t,s.c(2)-.3,.8),h=cl((s.t-s.c(3))/1);return{x:mix(960,880,k),y:mix(560,715,k),r:mix(56,48,k)*(1+.12*Math.sin(h*Math.PI)),a:1}}};

S.b3y={j:s=>pr(s.t,s.c(1)+s.d(1)*.5,1.2),draw(s){const t=s.t,j=S.b3y.j(s),X=[300,740,1180,1620];yhead(s,'Benefit 3: You become a partner','You are invited earlier');
 al(po(t,.3,.6),()=>line([[300,560],[1620,560]],DK,6));['Idea','Plan','Budget','Order'].forEach((n,i)=>al(po(t,.35+i*.12,.5),()=>{disc(X[i],560,14,GR);T(n,X[i],420,54,WH,600,'center')}));
 const x=mix(1620,740,j);al(po(t,s.c(0)+.3,.5),()=>{arc(x,560,92,0,TAU,WH,7);T('You',x,715,48,WH,600,'center')});
 al(po(t,s.c(2)+.3,.5),()=>T('Shape the solution',740,800,50,GN,600,'center'));al(po(t,s.c(2)+s.d(2)*.6,.5),()=>T('Lower your price',1620,800,50,GR,600,'center'))},
 dot(s){return{x:mix(300,740,S.b3y.j(s)),y:560,r:54,a:1}}};

function melon(x,y,R){disc(x,y,R,'#1E8A4A');disc(x,y,R*.93,'#EAF5DC');disc(x,y,R*.85,RD);for(let i=0;i<12;i++){const a=i/12*TAU+.2,r=R*(i%2?.62:.38);g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.ellipse(r,0,R*.05,R*.027,0,0,TAU);g.fillStyle='#000000';g.fill();g.restore()}}
S.m1y={draw(s){const t=s.t,z=pr(t,s.c(3)+s.d(3)*.45,.6);yhead(s,'Mistake 1: Measuring only the service','Check your monthly report');
 al(po(t,s.c(0),.5),()=>{box(140,290,790,560,28,null,GR,5);T('About us',190,372,48,WH,600);box(990,290,790,560,28,null,GR,5);T('About the customer',1040,372,48,WH,600)});
 ['Tickets','Response time','Uptime'].forEach((n,i)=>{const k=po(t,s.c(1)+s.d(1)*[.42,.6,.83][i],.4);al(k,()=>{box(190,420+i*135,690,110,18,'#1C1C1C');T(n,225,490+i*135,46,WH,600);check(825,474+i*135,42,GN,k,9)});
  al(po(t,s.c(2)+.3+i*.3,.4)*(1-z),()=>dash(1040,420+i*135,690,110,18,GR))});
 if(z>0)al(z*2,()=>melon(1385,610,190*back(z)))},
 dot(s){const z=pr(s.t,s.c(3)+s.d(3)*.45,.6);return{x:mix(1700,1385,z),y:mix(357,610,z),r:mix(30,40,z),a:1}}};

S.m2y={draw(s){const t=s.t,cx=960,cy=590,R=250,z=po(t,s.e(1)-.75,.5);yhead(s,'Mistake 2: Leaving it to one department','Who owns this customer?');
 [['Sales','“Ask Delivery.”'],['Delivery','“Ask Support.”'],['Support','“Ask Sales.”']].forEach(([n,q],i)=>{const x=cx+Math.cos(PA[i])*R,y=cy+Math.sin(PA[i])*R;
  al(po(t,.4+i*.12,.5),()=>box(x-160,y-62,320,124,24,'#000000',WH,6));const k=po(t,s.c(1)+.1+i*.55,.4);
  al(po(t,.4+i*.12,.5),()=>T(n,x,y+mix(17,-8,k),48,WH,700,'center'));al(k,()=>T(q,x,y+40,36,GR,500,'center'));
  const a0=[172,307,56][i]*Math.PI/180,a1=a0+[54,53,65][i]*Math.PI/180,u=pr(t,s.c(1)+.35+i*.55,.5);if(u>0){const e=mix(a0,a1,u);arc(cx,cy,R,a0,e,RD,7);if(u>.6)head2(cx+Math.cos(e)*R,cy+Math.sin(e)*R,e+Math.PI/2-.08,RD)}});
 al(z,()=>T('Owner: nobody',1400,612,58,RD,700));s.after=()=>al(po(t,s.c(0)+s.d(0)*.55,.4),()=>T('?',cx,cy+3,88,'#000000',700,'center'))},
 dot(s){return{x:960,y:562,r:62,a:1}}};

S.m3y={draw(s){const t=s.t;yhead(s,'Mistake 3: You ask, but never act','Check your last survey');
 ['What did you learn?','What did you change?','Who told the customer?'].forEach((n,i)=>{const at=s.c(1)+s.d(1)*[0,.34,.66][i],k=po(t,at,.45),y=300+i*185,m=po(t,at+.75,.4);
  al(k,()=>{box(140,y+(1-k)*24,1100,150,26,null,i&&m>.5?RD:WH,6);T(n,195,y+(1-k)*24+94,56,WH,600)});if(i==0)check(1155,y+74,52,GN,m,11);else al(m,()=>T('?',1155,y+103,84,RD,700,'center'))});
 s.after=()=>face(1510,560,125,pr(t,s.c(1)+s.d(1)*.4,1),po(t,.5,.5))},
 dot(s){return{x:1510,y:560,r:125,a:1}}};

S.s1y={draw(s){const t=s.t,z=pr(t,s.c(2)+.5,.9);yhead(s,'Strategy 1: Measure outcomes','First step: one new question');
 al(po(t,s.c(0)+.3,.5),()=>{box(140,300,780,520,28,null,WH,6);T('Ticket closed',195,385,42,GR,500)});
 al(po(t,s.c(1)-.1,.5),()=>T('Can you work again?',195,520,66,WH,700));
 const y=po(t,s.c(1)+s.d(1)*.5,.4),n=po(t,s.c(1)+s.d(1)*.75,.4);al(y,()=>{box(195,620,320,120,24,Y);T('Yes',355,699,54,'#000000',700,'center')});al(n,()=>{box(545,620,320,120,24,null,GR,5);T('No',705,699,54,WH,600,'center')});
 al(po(t,s.c(2)-.2,.5),()=>{box(1000,300,780,520,28,null,GR,5);T('Monthly report',1055,385,42,GR,500);
  ['Response time','Uptime'].forEach((q,i)=>{const yy=420+(i+z)*128;box(1050,yy,680,108,18,'#1C1C1C');T(q,1140,yy+69,44,GR,600)})});
 al((z-.5)*2,()=>{box(1050,420,680,108,18,'#000000',Y,6);T('Working again',1140,490,46,Y,700)})},
 dot(s){const z=pr(s.t,s.c(2)+.3,1.1);return{x:mix(840,1095,z),y:mix(372,474,z)-Math.sin(z*Math.PI)*90,r:mix(36,24,z),a:1}}};

S.s2y={draw(s){const t=s.t;yhead(s,'Strategy 2: One owner per customer','First step: ten names');
 for(let i=0;i<10;i++){const x=i<5?140:1020,y=325+(i%5)*82,k=po(t,s.c(0)+.7+i*.14,.4),q=po(t,s.c(1)+.3+i*.24,.4);al(k,()=>{disc(x+30,y,19,Y);T('Customer '+(i+1),x+75,y+14,40,WH,600);g.setLineDash([3,13]);line([[x+340,y],[x+620,y]],DK,4);g.setLineDash([])});
  if(q>0){line([[x+340,y],[mix(x+342,x+620,q),y]],WH,5);al(q,()=>{disc(x+690,y-15,14,WH);g.beginPath();g.arc(x+690,y+28,27,Math.PI,TAU);g.closePath();g.fillStyle=WH;g.fill()})}}
 pill(140,745,760,110,'Time for the role',po(t,s.c(2)+.5,.5),Y);pill(1020,745,760,110,'The right to decide',po(t,s.c(2)+s.d(2)*.6,.5),Y)},
 dot(s){return{x:170,y:325,r:21,a:1}}};

const dayXY=i=>[140+(i%10)*164,300+Math.floor(i/10)*172];
S.s3y={u:s=>19*pr(s.t,s.c(1)+.1,s.d(1)*.38)+10*pr(s.t,s.c(1)+s.d(1)*.52,s.d(1)*.38),draw(s){const t=s.t,u=S.s3y.u(s);yhead(s,'Strategy 3: Close the loop','First step: 30 days');
 const M={0:['Survey',0],19:['Fix',19],29:['Tell',29]};for(let i=0;i<30;i++){const [x,y]=dayXY(i),on=u>=i-.05&&t>s.c(0);al(po(t,.3+i*.03,.35),()=>{const m=M[i];box(x,y,148,148,18,m&&on?WH:on?'#3A3A3A':'#161616');T(String(i+1),x+18,y+44,32,m&&on?'#000000':on?WH:'#8C8C8C',600);if(m&&on)T(m[0],x+74,y+122,40,'#000000',700,'center')})}},
 dot(s){const u=S.s3y.u(s),i=Math.min(28,Math.floor(u)),a=dayXY(i),b=dayXY(i+1),k=u-i;return{x:mix(a[0],b[0],k)+108,y:mix(a[1],b[1],k)+42,r:24,a:1}}};

let TL;const mk=(i,t)=>{const s=TL.scenes[i];return{t:t-s.t0,c:j=>s.lines[j].t0-s.t0,d:j=>s.lines[j].t1-s.lines[j].t0,e:j=>s.lines[j].t1-s.t0,len:s.t1-s.t0}};
function subtitle(t){for(const s of TL.scenes)for(const l of s.lines)if(t>=l.t0-.05&&t<l.t1+.25){
  g.font='600 44px Inter';const w=l.text.split(' ');let rows=[l.text];
  if(g.measureText(l.text).width>1250){let best=1e9;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),mw=Math.max(g.measureText(a).width,g.measureText(b).width),m=mw>1250?mw+1e4:mw-(/[.?:]"?$/.test(a)?400:/,$/.test(a)?200:0);if(m<best){best=m;rows=[a,b]}}}
  g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle=WH;rows.forEach((r,i)=>g.fillText(r,960,(rows.length>1?954:982)+i*58));return}}
function draw(t){let i=TL.scenes.findIndex(s=>t<s.t1);if(i<0)i=TL.scenes.length-1;
 g.globalAlpha=1;g.fillStyle='#000000';g.fillRect(0,0,W,H);
 const sc=TL.scenes[i],s=mk(i,t),D=S[sc.id],last=i==TL.scenes.length-1,fade=last?1:cl((s.len-s.t)/.3);
 al(fade,()=>D.draw(s));
 let d=D.dot(s);if(i>0&&s.t<.7){const p=S[TL.scenes[i-1].id].dot(mk(i-1,sc.t0)),k=io(s.t/.7);d={x:mix(p.x,d.x,k),y:mix(p.y,d.y,k),r:mix(p.r,d.r,k),a:mix(p.a,d.a,k)}}
 al(d.a,()=>disc(d.x,d.y,d.r,Y));if(s.after)al(fade,s.after);
 subtitle(t);
 if(last){const z=cl((s.t-s.len+.6)/.5);if(z>0){g.fillStyle=`rgba(0,0,0,${z})`;g.fillRect(0,0,W,H)}}}
