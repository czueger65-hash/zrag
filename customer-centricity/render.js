// node render.js            -> full video;  node render.js 3.5 20 ... -> stills into build/
const {chromium}=require('playwright'),fs=require('fs'),{spawn,execFileSync}=require('child_process');
const B=__dirname+'/build',FPS=30,WORKERS=4,TL=JSON.parse(fs.readFileSync(B+'/timeline.json'));
const html=`<body style="margin:0;background:#000"><canvas id=c width=1920 height=1080></canvas><script>${fs.readFileSync(__dirname+'/scenes.js','utf8')}</script>`;
async function page(br){const p=await br.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.setContent(html);
 await p.evaluate(async tl=>{TL=tl;for(const f of ['500 40px "Inter Display"','600 40px "Inter Display"','700 40px "Inter Display"','600 40px Inter'])await document.fonts.load(f)},TL);return p}
const shot=(p,t,q)=>p.evaluate(([t,q])=>{draw(t);return cv.toDataURL('image/jpeg',q).slice(23)},[t,q]).then(b=>Buffer.from(b,'base64'));
(async()=>{const stills=process.argv.slice(2).map(Number);
 if(stills.length){const br=await chromium.launch(),p=await page(br);for(const t of stills)fs.writeFileSync(`${B}/still-${String(t.toFixed(1)).padStart(5,'0')}.jpg`,await shot(p,t,.9));await br.close();return}
 const N=Math.ceil(TL.duration*FPS),per=Math.ceil(N/WORKERS);
 await Promise.all([...Array(WORKERS)].map(async(_,w)=>{const br=await chromium.launch(),p=await page(br);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','17','-preset','fast','-threads','1','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',`${B}/seg${w}.mp4`],{stdio:['pipe','inherit','inherit']});
  const done=new Promise((r,j)=>ff.on('close',c=>c?j(Error('ffmpeg '+c)):r()));
  for(let f=w*per;f<Math.min(N,(w+1)*per);f++){if(!ff.stdin.write(await shot(p,f/FPS,.95)))await new Promise(r=>ff.stdin.once('drain',r))}
  ff.stdin.end();await done;await br.close()}));
 fs.writeFileSync(B+'/list.txt',[...Array(WORKERS)].map((_,w)=>`file seg${w}.mp4`).join('\n'));
 execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-i',B+'/list.txt','-i',B+'/voice.wav','-c:v','copy','-af','loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000','-ac','2','-c:a','aac','-b:a','192k','-movflags','+faststart',__dirname+'/customer-centricity.mp4'],{stdio:'inherit'});
})();
