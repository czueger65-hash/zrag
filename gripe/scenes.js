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
const BL='#5FA8F5';
function card(word){return{draw(s){const k=po(s.t,.15,.6);al(k,()=>T(word,940,600+(1-k)*50,230,WH,700,'center'))},
 dot(s){g.font='700 230px "Inter Display"';const w=g.measureText(word).width,k=cl((s.t-.35)/.7),b=k<.55?1-Math.pow(k/.55,2):Math.sin((k-.55)/.45*Math.PI)*.14;return{x:940+w/2+40,y:578-b*330,r:24,a:1}}}}
S.cardR=card('Reconhecer');S.cardA=card('Agir cedo');S.cardL=card('Aliviar');S.cardN=card('Não recair');
// moment inside line j at fraction f
const at=(s,j,f=0)=>s.c(j)+s.d(j)*f;
const row=(k,y,col,txt)=>al(k,()=>{disc(156,y-15,12,col);T(txt,192,y,46,WH,600)});
const note=(k,txt)=>al(k,()=>T(txt,140,850,28,GR,500));
function virus(x,y,r,a=1,col=RD,rot=0){if(r<=0||a<=0)return;al(a,()=>{for(let i=0;i<8;i++){const b=rot+i*TAU/8;line([[x+Math.cos(b)*r*.8,y+Math.sin(b)*r*.8],[x+Math.cos(b)*r*1.4,y+Math.sin(b)*r*1.4]],col,r*.16);disc(x+Math.cos(b)*r*1.45,y+Math.sin(b)*r*1.45,r*.17,col)}disc(x,y,r,col)})}
function cross(x,y,s,col,k=1,w=16){if(k<=0)return;const a=cl(k*2),b=cl(k*2-1);line([[x-s,y-s],[x-s+2*s*a,y-s+2*s*a]],col,w);if(b>0)line([[x+s,y-s],[x+s-2*s*b,y-s+2*s*b]],col,w)}
// face on the yellow dot: mood -1 sad .. 1 happy; eyes: 'o' open, 'x' knocked out, '-' asleep
function face(d,mood,eyes='o',a=1){const u=d.r/58;al(a,()=>{for(const q of[-1,1]){const x=d.x+q*20*u,y=d.y-12*u;
  if(eyes=='o')disc(x,y,6.5*u,'#000000');else if(eyes=='x'){const e=7*u;line([[x-e,y-e],[x+e,y+e]],'#000000',5*u);line([[x+e,y-e],[x-e,y+e]],'#000000',5*u)}
  else{g.beginPath();g.arc(x,y-3*u,9*u,.15*Math.PI,.85*Math.PI);g.strokeStyle='#000000';g.lineWidth=5*u;g.lineCap='round';g.stroke()}}
  g.beginPath();g.moveTo(d.x-21*u,d.y+(22-mood*5)*u);g.quadraticCurveTo(d.x,d.y+(22+mood*15)*u,d.x+21*u,d.y+(22-mood*5)*u);g.strokeStyle='#000000';g.lineWidth=6*u;g.lineCap='round';g.stroke()})}
// thermometer: bulb at (x,y), tube length L, direction rot (0 = up)
function therm(x,y,L,w,lev,rot=0,col=RD){g.save();g.translate(x,y);g.rotate(rot);box(-w/2,-L,w,L,w/2,'#000000',WH,5);disc(0,0,w*.95,'#000000');arc(0,0,w*.95,-Math.PI/2+.55,TAU-Math.PI/2-.55,WH,5);disc(0,0,w*.62,col);line([[0,0],[0,-L*lev*.9]],col,w*.4);for(let i=1;i<6;i++)line([[w/2+12,-L*i/6],[w/2+(i%2?28:40),-L*i/6]],GR,4);g.restore()}
// person from the front, as in Back-Pusher; the head is the yellow dot at (x,y)
function body(x,y,col='#6A6A6A'){line([[x-50,y+66],[x-150,y+106],[x-190,y+390]],col,6);line([[x+50,y+66],[x+150,y+106],[x+190,y+390]],col,6);line([[x-112,y+180],[x-108,y+640]],col,6);line([[x+112,y+180],[x+108,y+640]],col,6);line([[x-10,y+640],[x,y+430],[x+10,y+640]],col,6)}
function moon(x,y,r){g.beginPath();g.arc(x,y,r,.35*Math.PI,1.55*Math.PI);g.quadraticCurveTo(x-r*.35,y+r*.05,x+r*Math.cos(.35*Math.PI),y+r*Math.sin(.35*Math.PI));g.fillStyle=WH;g.fill()}
function mug(x,y,t,k=1){box(x-80,y-70,160,150,22,'#000000',WH,6);g.beginPath();g.arc(x+82,y,38,-1.3,1.3);g.strokeStyle=WH;g.lineWidth=6;g.stroke();
 for(let i=0;i<3;i++){const p=[];for(let j=0;j<=16;j++)p.push([x-42+i*42+Math.sin(j*.55+t*3+i)*9,y-95-j*5.5]);al(k*.8,()=>line(p,GR,5))}}
function glass(x,y,h,lev){const w=h*.62;const p=(q)=>[[x-w/2+w*.1*(1-q),y-h*q],[x+w/2-w*.1*(1-q),y-h*q]];const[a,b]=p(0),[c,d]=p(lev);g.beginPath();g.moveTo(...a);g.lineTo(...c);g.lineTo(...d);g.lineTo(...b);g.fillStyle=BL;g.fill();line([[x-w/2,y-h],a,b,[x+w/2,y-h]],WH,6)}
const BY=640; // bed, seen from the side; head rests on the pillow
function bed(x,y,t,k=1){al(k,()=>{box(x-330,y+30,130,50,24,WH);const br=Math.sin(t*1.7)*7;
 g.beginPath();g.moveTo(x-185,y+84);g.quadraticCurveTo(x-175,y-30-br,x-60,y-34-br);g.quadraticCurveTo(x+60,y-38-br,x+160,y-10);g.quadraticCurveTo(x+300,y-20,x+330,y+84);g.closePath();g.fillStyle=BL;g.fill();
 line([[x-370,y-90],[x-370,y+190]],WH,10);line([[x-370,y+100],[x+370,y+100]],WH,10);line([[x+370,y+20],[x+370,y+190]],WH,10)})}
const bedHead=(x,y)=>({x:x-240,y:y-8,r:50,a:1});

S.hook={draw(s){const t=s.t;al(po(t,0,.5),()=>line([[300,720],[1620,720]],DK,5));
  s.after=()=>{const d=S.hook.dot(s),q=(t-at(s,1,.2))/1.3,hit=q>.5;face(d,hit?-1:1,hit?'x':'o',po(t,.2,.4));
   const x=mix(-520,2100,cl(q));if(q>0&&q<1){box(x-300,360,420,300,18,'#000000',WH,7);box(x+135,450,170,210,18,'#000000',WH,7);box(x+205,480,75,75,10,null,WH,6);T('GRIPE',x-90,535,84,RD,700,'center');for(const w of[-210,20,215]){disc(x+w,672,46,'#000000');arc(x+w,672,40,0,TAU,WH,8);const a=x/40;line([[x+w-24*Math.cos(a),672-24*Math.sin(a)],[x+w+24*Math.cos(a),672+24*Math.sin(a)]],GR,6)}}
   if(q>1)for(let i=0;i<3;i++){const a=t*3+i*TAU/3;disc(d.x+Math.cos(a)*92,d.y-72+Math.sin(a)*20,8,WH)}}},
 dot(s){const q=(s.t-at(s,1,.2))/1.3,b=q<.5?Math.abs(Math.sin(s.t*3.6))*34*cl((.5-q)*4):0;return{x:960,y:mix(662,674,io((q-.5)*8))-b,r:58,a:1}}};

const FX=1470,FY=190;
S.title={draw(s){const t=s.t;const k=po(t,s.c(0),.7);al(k,()=>{T('Sobreviver',136,330+(1-k)*30,168,WH,700);T('à gripe',136,500+(1-k)*30,168,WH,700)});
 al(po(t,.3,.7),()=>body(FX,FY));
 ['Reconhecer','Agir cedo','Aliviar','Não recair'].forEach((n,i)=>{const q=po(t,at(s,1,[.3,.47,.65,.8][i]),.5);al(q,()=>{T(String(i+1),140+(i%2)*430,640+(i>>1)*92+(1-q)*20,54,Y,700);T(n,190+(i%2)*430,640+(i>>1)*92+(1-q)*20,54,WH,600)})});
 s.after=()=>{const d=S.title.dot(s),q=po(t,.7,.6);face(d,-.7,'o',po(t,.5,.4));al(q,()=>therm(d.x+128,d.y+62,110,20,.8,-1.15))}},
 dot(s){return{x:FX,y:FY,r:62,a:1}}};

const LX=1000,LY=760,LW=720,LH=470;
const slow=u=>LY-LH*.42*Math.sin(Math.PI*Math.pow(cl(u),.9)),fast=u=>{u=cl(u);return LY-LH*(1/(1+Math.exp(-(u-.2)*42)))*(1-Math.pow(Math.max(0,(u-.3)/.7),1.6)*.75)};
S.s1={u:s=>pr(s.t,s.c(1)+.1,2),draw(s){const t=s.t;head(s,'Primeiros sinais',['Aos poucos','ou de repente?']);
 al(po(t,.2,.6),()=>{line([[LX,LY-540],[LX,LY],[LX+LW+40,LY]],DK,5);T('Tempo',LX+LW+40,LY+50,32,GR,500,'right');T('Mal-estar',LX+22,LY-515,32,GR,500)});
 const P=(f,u)=>{const p=[];for(let i=0;i<=90;i++)p.push([LX+LW*i/90*u,f(i/90*u)]);return p},a=pr(t,s.c(0)+.2,1.6),b=S.s1.u(s);
 if(a>0)line(P(slow,a),GR,8);if(b>0)line(P(fast,b),RD,10);
 row(po(t,s.c(0)+.3,.5),640,GR,'Resfriado: aos poucos');row(po(t,s.c(1)+.2,.5),720,RD,'Gripe: de repente');note(po(t,.6,.6),'Representação esquemática. Fonte: CDC');
 s.after=()=>{const d=S.s1.dot(s);face(d,mix(1,-1,cl((b-.1)*8)),'o',po(t,.7,.3))}},
 dot(s){const u=S.s1.u(s);return{x:LX+LW*u,y:fast(u)-40,r:40,a:1}}};

S.s2={draw(s){const t=s.t,x=1400,y=170;head(s,'Primeiros sinais',['O que você sente']);al(po(t,.2,.6),()=>body(x,y));
 const q=[at(s,0,.22),at(s,0,.42),at(s,0,.6),at(s,0,.78),at(s,1,.15)].map(a=>po(t,a,.5)),pu=.5+.5*Math.sin(t*5);
 ['Febre ou calafrios','Dor no corpo','Dor de cabeça','Cansaço muito forte','Tosse e dor de garganta'].forEach((n,i)=>row(q[i],510+i*72,RD,n));
 al(q[0],()=>therm(x+330,y+210,230,34,mix(.2,.85,pr(t,at(s,0,.22),1.2))));
 al(q[1]*(.55+.45*pu),()=>{for(const[a,b]of[[-150,106],[150,106],[-172,250],[172,250],[-110,470],[110,470]])disc(x+a,y+b,17,RD)});
 al(q[2]*(.4+.6*pu),()=>{arc(x,y,86,-2.5,-.65,RD,9);arc(x,y,106,-2.3,-.85,RD,7)});
 al(q[4]*(.55+.45*pu),()=>{disc(x,y+92,15,RD);for(let i=0;i<4;i++){const w=(t*1.1+i/4)%1;al(1-w,()=>disc(x-75-w*150,y+30+(i-1.5)*46*w,9,RD))}});
 al(q[3],()=>{box(x-62,y+215,124,56,12,'#000000',WH,5);box(x+64,y+232,10,22,4,WH);box(x-54,y+223,mix(108,16,pr(t,at(s,0,.78),1.2)),40,7,RD)});
 al(po(t,s.c(2),.5),()=>{T('Nem todo mundo tem febre.',140,880,42,Y,600)});
 s.after=()=>face(S.s2.dot(s),-1,'o',po(t,.5,.4))},
 dot(s){const c=s.t>at(s,0,.22)?Math.sin(s.t*38)*2.5*cl(1-(s.t-at(s,0,.22))/1.5):0;return{x:1400+c,y:170,r:62,a:1}}};

S.x1={draw(s){const t=s.t;head(s,'Cuidado','Gripe, covid|ou dengue?'.split('|'));
 [[0,-105,WH,'Gripe',0,-265],[-120,95,GR,'Covid',-205,345],[120,95,BL,'Dengue',205,345]].forEach(([a,b,c,n,lx,ly],i)=>{const q=po(t,.25+i*.35,.6);al(q,()=>{arc(1370+a,470+b,205*mix(.7,1,q),0,TAU,c,7);T(n,1370+lx,i?825:135,46,c,600,'center')})});
 row(po(t,s.c(1),.5),640,Y,'Fazer um teste');row(po(t,at(s,1,.5),.5),720,Y,'Ou procurar atendimento');
 s.after=()=>face(S.x1.dot(s),-.4,'o',po(t,.6,.4))},dot(s){return{x:1370+Math.sin(s.t*2)*5,y:492,r:54,a:1}}};

S.h1={draw(s){const t=s.t,R=265,e=pr(t,s.c(2)-.2,.7);head(s,'O tempo conta',['As primeiras','48 horas']);const k=S.h1.k(s);
 al(1-e,()=>{arc(CX,CY,R,0,TAU,DK,30);if(k>0)arc(CX,CY,R,-Math.PI/2,-Math.PI/2+TAU*k,GN,30);for(let i=0;i<8;i++){const a=i*TAU/8;line([[CX+Math.cos(a)*(R-50),CY+Math.sin(a)*(R-50)],[CX+Math.cos(a)*(R-34),CY+Math.sin(a)*(R-34)]],GR,5)}
  T(Math.round(48*k)+' h',CX,CY+45,130,WH,700,'center')});
 row(po(t,s.c(1),.5),640,GN,'Antiviral: melhor até 48 horas');row(po(t,at(s,2,.05),.5),720,GN,'Cerca de 1 dia a menos');row(po(t,at(s,2,.62),.5),800,Y,'Só com receita médica');
 al(e,()=>{const b=pr(t,s.c(2)+.1,1.1),w=620;T('Sem antiviral',1060,390,38,GR,600);box(1060,412,w*b,64,14,GR);T('Com antiviral, início cedo',1060,560,38,WH,600);box(1060,582,w*.82*b,64,14,GN);
  al(po(t,at(s,2,.35),.5),()=>{g.setLineDash([4,14]);line([[1060+w*.82,500],[1060+w*.82,690]],WH,4);line([[1060+w,500],[1060+w,690]],WH,4);g.setLineDash([]);T('cerca de 1 dia',1060+w*.91,740,38,WH,600,'center')})});
 note(po(t,s.c(2)+.5,.5),'Esquema. Fonte: CDC')},
 k:s=>pr(s.t,s.c(0)+.2,2.6),
 dot(s){const a=-Math.PI/2+TAU*S.h1.k(s),e=pr(s.t,s.c(2)-.2,.7);return{x:mix(CX+Math.cos(a)*265,1060+620*.82*pr(s.t,s.c(2)+.1,1.1),e),y:mix(CY+Math.sin(a)*265,614,e),r:34,a:1}}};

S.h2={draw(s){const t=s.t,c=po(t,s.c(1),.6),x=1370;head(s,'Mais risco',['Quem deve ligar','logo no dia 1']);
 ['Idosos','Gestantes','Crianças pequenas','Asma, diabetes, coração'].forEach((n,i)=>row(po(t,at(s,0,[0,.13,.27,.55][i]),.5),610+i*76,Y,n));
 al(po(t,.3,.6),()=>{const sh=c>0?Math.sin(t*30)*4*cl(1-(t-s.c(1))/1.2):0;box(x-130+sh,230,260,500,38,'#000000',WH,7);line([[x-32+sh,262],[x+32+sh,262]],GR,7);
  al(1-c,()=>T('Dia 1',x,640,56,WH,700,'center'));al(c,()=>{disc(x+sh,640,48,GN);check(x+sh,642,44,'#000000',c,9);T('Médico',x+sh,555,48,WH,600,'center');for(let i=0;i<3;i++){const w=(t*.7+i/3)%1;al((1-w)*.7,()=>{arc(x,480,190+w*150,-.5,.5,GN,7);arc(x,480,190+w*150,Math.PI-.5,Math.PI+.5,GN,7)})}})});
 s.after=()=>face(S.h2.dot(s),mix(-.8,.6,c),'o',po(t,.5,.4))},dot(s){return{x:1370,y:400,r:62,a:1}}};

S.h3={draw(s){const t=s.t,x=1300,y=590;head(s,'No primeiro dia',['Pare tudo']);bed(x,y,t,po(t,.1,.6));
 row(po(t,at(s,1,0),.5),560,RD,'Cancelar trabalho e treino');row(po(t,at(s,1,.4),.5),640,BL,'Beber aos poucos, o dia todo');row(po(t,at(s,1,.72),.5),720,WH,'Dormir o máximo possível');
 al(po(t,at(s,1,.4),.5),()=>{line([[1695,470],[1835,470]],WH,8);line([[1765,470],[1765,780]],WH,8);glass(1765,462,120,mix(.9,.35,pr(t,at(s,1,.45),2.5)))});
 al(po(t,at(s,1,.72),.6),()=>moon(1560,250,62));
 if(t>at(s,1,.75))for(let i=0;i<3;i++){const w=(t*.35+i/3)%1;al(Math.sin(w*Math.PI),()=>T('z',1110+w*150,520-w*250,50+w*50,WH,700,'center'))}
 al(po(t,s.c(2),.6),()=>T('Não é cura. É apoio para o corpo.',140,840,42,Y,600));
 s.after=()=>face(S.h3.dot(s),t>at(s,1,.72)?.5:-.7,t>at(s,1,.72)?'-':'o',po(t,.6,.3))},dot(s){return bedHead(1300,590)}};

S.h4={draw(s){const t=s.t;head(s,'Erro comum',['Antibiótico','contra gripe']);const v=1560,q=(t-s.c(1)-.1),f=cl(q/.9),b=cl((q-.9)/1.1);
 virus(v,470,105,po(t,.2,.5),RD,t*.25);
 const px=b>0?mix(1400,1290,out(b)):mix(1185,1400,io(f)),py=b>0?470+b*b*250:470;al(po(t,.3,.4)*(1-cl((b-.75)*4)),()=>{g.save();g.translate(px,py);g.rotate(b*2.6);box(-62,-26,124,52,26,WH);g.beginPath();g.roundRect(-62,-26,62,52,[26,0,0,26]);g.fillStyle=BL;g.fill();g.restore()});
 if(b>0&&b<.5)arc(v,470,185+b*60,2.7,3.6,WH,7);
 row(po(t,at(s,1,.05),.5),640,GN,'Contra bactérias: funciona');row(po(t,at(s,1,.5),.5),720,RD,'Contra o vírus da gripe: não');
 s.after=()=>face(S.h4.dot(s),b>0?-.9:.3,'o',po(t,.5,.4))},dot(s){return{x:1050,y:470,r:58,a:1}}};

S.r1={draw(s){const t=s.t,L=mix(.88,.4,pr(t,at(s,0,.4),2.2));head(s,'Febre e dor',['Remédio com cuidado']);
 row(po(t,at(s,0,.55),.5),530,GN,'Paracetamol, na dose da bula');row(po(t,at(s,1,.35),.5),610,Y,'Antigripal: conferir a composição');row(po(t,s.c(2),.5),690,RD,'Até os 18 anos: sem aspirina');row(po(t,s.c(3),.5),770,RD,'Suspeita de dengue: sem ibuprofeno');
 al(po(t,.2,.6),()=>therm(1640,690,430,56,L));
 const k=po(t,at(s,1,0),.6),two=po(t,at(s,1,.4),.6),warn=po(t,at(s,1,.7),.5);
 al(k,()=>{box(1080,520,190,220,16,'#000000',WH,6);T('Remédio',1175,580,36,WH,600,'center')});al(two,()=>{box(1300,520,190,220,16,'#000000',WH,6);T('Antigripal',1395,580,36,WH,600,'center')});
 al(warn,()=>{for(const x of[1175,1395]){box(x-80,625,160,64,32,Y);T('paracetamol',x,667,25,'#000000',700,'center')}T('Mesma substância, dose dobrada',1285,800,34,Y,600,'center')});
 s.after=()=>face(S.r1.dot(s),mix(.9,-.9,(L-.4)/.48),'o',po(t,.5,.4))},dot(s){return{x:1285,y:350,r:78,a:1}}};

S.r2={draw(s){const t=s.t;head(s,'Garganta, tosse, nariz',['Alívio simples']);const h=po(t,at(s,1,0),.6),n=po(t,s.c(2),.6);
 row(po(t,at(s,0,.5),.5),560,WH,'Bebidas mornas');row(h,640,Y,'Mel para a tosse');row(po(t,at(s,1,.5),.5),720,RD,'Nunca antes de 1 ano de idade');row(n,800,BL,'Soro fisiológico no nariz');
 al(po(t,.2,.6),()=>mug(1250,680,t));
 al(h,()=>{const y=mix(420,560,pr(t,s.c(1)+.4,1.4));g.save();g.translate(1500,y+90);g.rotate(.5);line([[0,0],[0,-170]],WH,10);g.beginPath();g.ellipse(0,32,34,46,0,0,TAU);g.fillStyle=Y;g.fill();g.strokeStyle=WH;g.lineWidth=7;g.stroke();g.restore()});
 al(n,()=>{box(1640,600,100,160,18,'#000000',BL,7);line([[1690,600],[1690,560]],BL,16);T('Soro',1690,695,34,BL,600,'center')});
 for(let i=0;n>0&&i<3;i++){const w=(t*.8+i/3)%1;al(n*(1-w),()=>disc(mix(1680,1452,w),mix(545,335,w)-Math.sin(w*Math.PI)*70,9,BL))}
 s.after=()=>face(S.r2.dot(s),mix(-.4,1,po(t,s.c(1),2)),'o',po(t,.5,.4))},dot(s){return{x:1370,y:320,r:80,a:1}}};

const day=d=>1000+d/16*760,ill=d=>LY-430*(d<1.2?io(d/1.2):Math.max(.0,.24*Math.exp(-Math.max(0,d-7)/7)+.76*(1-io((d-1.2)/5.8))));
S.r3={d:s=>s.t<s.c(1)?mix(.3,7,pr(s.t,s.c(0)+.1,2.4)):mix(7,15.5,pr(s.t,s.c(1),2.4)),draw(s){const t=s.t,D=S.r3.d(s);head(s,'Quanto tempo dura',['Dias, não horas']);
 al(po(t,.4,.6),()=>{g.fillStyle='rgba(240,82,61,.22)';g.fillRect(day(0),LY-470,day(7)-day(0),470);T('a pior fase',day(3.5),LY-490,34,RD,600,'center')});
 al(po(t,s.c(1),.6),()=>T('tosse e cansaço',day(11.6),LY-200,34,WH,600,'center'));
 al(po(t,.2,.6),()=>{line([[1000,LY],[1780,LY]],DK,5);for(const d of[1,3,7,14]){line([[day(d),LY],[day(d),LY+14]],GR,5);T('dia '+d,day(d),LY+56,32,GR,500,'center')}});
 const p=[];for(let i=0;i<=120;i++)p.push([day(D*i/120),ill(D*i/120)]);line(p,WH,8);
 row(po(t,at(s,0,.5),.5),540,RD,'Pior fase: 3 a 7 dias');row(po(t,at(s,1,.3),.5),620,WH,'Tosse: às vezes mais de 2 semanas');note(po(t,1,.5),'Esquema. Fonte: CDC');
 s.after=()=>face(S.r3.dot(s),mix(-1,.9,cl((D-2)/11)),'o',po(t,.6,.3))},dot(s){const D=S.r3.d(s);return{x:day(D),y:ill(D)-46,r:40,a:1}}};

S.alarm={draw(s){const t=s.t;al(po(t,.1,.4),()=>{T('Emergência',136,300,38,RD,600);T('Não espere',136,400,88,WH,700)});
 ['Falta de ar','Dor no peito','Confusão','Quase não urinar'].forEach((n,i)=>row(po(t,at(s,1,[0,.26,.52,.74][i]),.4),500+i*76,RD,n));row(po(t,s.c(2),.5),804,RD,'Febre que volta mais forte');
 const c=po(t,s.c(3),.6);al(po(t,.2,.5),()=>{for(let i=0;i<3;i++){const w=(t*.6+i/3)%1;al(1-w,()=>arc(CX,400,110+w*190,0,TAU,RD,9))}});
 al(c,()=>{box(1130,640,220,150,24,RD);T('192',1240,715,72,'#000000',700,'center');T('Brasil',1240,765,34,'#000000',600,'center');box(1390,640,220,150,24,RD);T('112',1500,715,72,'#000000',700,'center');T('Europa',1500,765,34,'#000000',600,'center')});
 s.after=()=>face(S.alarm.dot(s),-1,'o',po(t,.4,.4))},dot(s){return{x:CX+Math.sin(s.t*9)*3,y:400,r:84,a:1}}};

const ST=[[1010,760],[1200,650],[1390,540],[1580,430]];
S.n1={u:s=>pr(s.t,at(s,0,.35),.8)+pr(s.t,at(s,1,.36),.7)+pr(s.t,at(s,1,.55),.7)+pr(s.t,at(s,1,.8),.7),draw(s){const t=s.t;head(s,'A volta',['Degrau','por degrau']);
 row(po(t,at(s,0,.35),.5),640,GN,'24 horas sem febre');row(po(t,at(s,0,.65),.5),720,GN,'E sem remédio para febre');
 const u=S.n1.u(s);ST.forEach(([x,y],i)=>al(po(t,.2+i*.12,.5),()=>{const on=cl(u-i);box(x,y,186,840-y,10,lerpHex('#1C1C1C',GN,on*.9));T(['24 h','Caminhar','Trabalhar','Treinar'][i],x+93,y+50,i==0?44:36,on>.5?'#000000':WH,700,'center')}));
 note(po(t,s.c(1)+.4,.5),'Regra das 24 horas: CDC');s.after=()=>face(S.n1.dot(s),mix(-.6,1,cl(u/3)),'o',po(t,.6,.3))},
 dot(s){const u=S.n1.u(s),P=[[920,790],...ST.map(([x,y])=>[x+93,y-54])],p=along(P,u),h=u%1;return{x:p[0],y:p[1]-Math.sin(h*Math.PI)*60,r:48,a:1}}};

S.n2={draw(s){const t=s.t,x=1370,y=500,m=po(t,at(s,2,.55),.6),w=po(t,at(s,2,.25),.6),R=250;head(s,'Em casa',['Não passe','adiante']);
 al(po(t,.1,.6),()=>{line([[x-420,y-130],[x,y-390],[x+420,y-130]],WH,8);line([[x-370,y-160],[x-370,y+290],[x+370,y+290],[x+370,y-160]],WH,8)});
 al(w,()=>{box(x+345,y-60,50,150,4,'#000000');line([[x+370,y-60],[x+430,y-90]],BL,8);line([[x+370,y+90],[x+430,y+60]],BL,8);for(let i=0;i<3;i++){const p=[],o=(t*.8+i/3)%1;for(let j=0;j<=12;j++)p.push([x+470-o*70+j*7,y-20+i*36+Math.sin(j*.6)*7]);al(Math.sin(o*Math.PI),()=>line(p,BL,6))}});
 const pp=[[-250,30],[250,30],[-190,210],[190,210]];pp.forEach(([a,b],i)=>{const q=back(po(t,.3+i*.1,.5));disc(x+a,y+b,42*q,GR)});
 const e=po(t,s.c(1),.5);for(let i=0;i<14;i++){const a=i*2.4,z=(t*.45+i*.137)%1,rr=65+z*(m>.5?55:215);virus(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.85,11,e*(1-z),RD,a)}
 row(po(t,at(s,1,.3),.5),592,RD,'Mais contagioso: dias 1 a 3');row(po(t,at(s,2,0),.5),664,GN,'Lavar as mãos');row(w,736,GN,'Abrir as janelas');row(m,808,GN,'Máscara perto dos outros');
 s.after=()=>{const d=S.n2.dot(s);face(d,-.4,'o',po(t,.5,.4));al(m,()=>{box(d.x-42,d.y+2,84,48,16,WH);line([[d.x-42,d.y+12],[d.x-60,d.y-6]],WH,5);line([[d.x+42,d.y+12],[d.x+60,d.y-6]],WH,5);line([[d.x-24,d.y+20],[d.x+24,d.y+20]],GR,4);line([[d.x-24,d.y+34],[d.x+24,d.y+34]],GR,4)})}},dot(s){return{x:1370,y:500,r:62,a:1}}};

S.n3={draw(s){const t=s.t,x=1400,y=490,k=po(t,at(s,0,.6),.8);head(s,'A próxima gripe',['Vacina, todo ano']);
 const c=po(t,at(s,1,.62),.6);al(c,()=>{T('40 a 60%',132,640,170,Y,700);T('menos risco de adoecer',140,710,46,WH,600);T('Quando a vacina combina bem com os vírus. Fonte: CDC',140,765,28,GR,500)});
 al(po(t,at(s,2,.05),.5),()=>T('Vale também para quem já teve gripe.',140,850,42,WH,600));
 al(k,()=>{g.beginPath();g.moveTo(x,y-215);g.quadraticCurveTo(x+90,y-150,x+185,y-150);g.quadraticCurveTo(x+195,y+110,x,y+225);g.quadraticCurveTo(x-195,y+110,x-185,y-150);g.quadraticCurveTo(x-90,y-150,x,y-215);g.strokeStyle=GN;g.lineWidth=14*mix(.4,1,k);g.stroke()});
 const cols=[RD,'#F08A3D','#D45BD0'],many=po(t,at(s,2,.45),.8);
 for(let i=0;i<8;i++){const a=i*TAU/8+.2,z=(t*.32+i*.29)%1,hit=.62,through=i%2==0,R0=440,R1=255;let r=z<hit?mix(R0,R1,z/hit):(k<.5||through)?mix(R1,k<.5?70:95,(z-hit)/(1-hit)):mix(R1,R0,(z-hit)/(1-hit));
  const col=many>.5?cols[i%3]:RD;virus(x+Math.cos(a)*r*.95,y+Math.sin(a)*r*.8,20,Math.min(1,z*8,(1-z)*4)*po(t,.2,.5),col,a+t)}
 s.after=()=>face(S.n3.dot(s),mix(-.5,1,k),'o',po(t,.5,.4))},dot(s){return{x:1400,y:480,r:66,a:1}}};

S.n4={draw(s){const t=s.t,b=y=>770-y*11,k=pr(t,at(s,1,.5),1.4);head(s,'Todo dia',['Dormir bem','protege']);
 al(po(t,.2,.6),()=>line([[1030,770],[1730,770]],DK,5));al(po(t,at(s,1,.25),.5),()=>{T('6 horas ou menos',1200,822,34,WH,600,'center');T('mais de 6 horas',1550,822,34,WH,600,'center')});
 if(k>0){box(1110,b(39*k),180,770-b(39*k),12,RD);box(1460,b(18*k),180,770-b(18*k),12,GN);T(Math.round(39*k)+'%',1200,b(39*k)-26,72,WH,700,'center');T(Math.round(18*k)+'%',1550,b(18*k)-26,72,WH,700,'center')}
 al(po(t,at(s,1,.6),.6),()=>{T('Adoeceram após contato',140,620,46,WH,600);T('com o vírus do resfriado',140,678,46,WH,600);T('Prather et al., Sleep, 2015. Resfriado, não gripe',140,740,28,GR,500)});
 al(1-k,()=>moon(1690,250,56));s.after=()=>{const d=S.n4.dot(s);face(d,.8,'-',po(t,.5,.4));for(let i=0;i<3;i++){const w=(t*.35+i/3)%1;al(Math.sin(w*Math.PI),()=>T('z',d.x+60+w*100,d.y-30-w*120,34+w*36,WH,700,'center'))}}},
 dot(s){const k=pr(s.t,at(s,1,.5),1.4);return{x:mix(1370,1550,k),y:mix(480,400,k),r:mix(84,58,k),a:1}}};

S.outro={draw(s){const t=s.t,e=pr(t,s.c(1)-.25,.7);
 al(1-e,()=>['Reconhecer','Agir cedo','Aliviar','Não recair'].forEach((n,i)=>{const q=po(t,at(s,0,[0,.28,.54,.76][i]),.45);al(q,()=>{T(n,820,300+i*140+(1-q)*24,104,WH,700);check(730,268+i*140,56,GN,q,13)})}));
 al(e,()=>{bed(960,560,t);T('Boa recuperação!',960,270,130,WH,700,'center');T('Informação geral. Não substitui uma consulta médica.',960,850,34,GR,500,'center')});
 s.after=()=>face(S.outro.dot(s),1,e>.8&&t>at(s,1,.55)?'-':'o',po(t,.5,.4))},
 dot(s){const e=pr(s.t,s.c(1)-.25,.7),q=bedHead(960,560);return{x:mix(440,q.x,e),y:mix(478,q.y,e)-Math.sin(e*Math.PI)*120,r:mix(110,q.r,e),a:1}}};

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
