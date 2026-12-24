// confere no Chrome de verdade que as amostras decodificam e que sai som: node tools/snd.js
const puppeteer=require('puppeteer'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'..'); let h=fs.readFileSync(R+'/index.html','utf8');
const L='file://'+R+'/node_modules/three/';
h=h.replace(/https:\/\/cdnjs[^"]*three\.min\.js/,L+'build/three.min.js').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.128\.0\//g,L);
const k=h.lastIndexOf('})();\n</script>'); h=h.slice(0,k)+';window.__ev=s=>eval(s);\n'+h.slice(k);
h=h.replace('<script src','<script>window.__raf=null;window.requestAnimationFrame=f=>{window.__raf=f;return 1};</script><script src');
fs.writeFileSync(R+'/tools/_snd.html',h);
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',protocolTimeout:600000,args:['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
 const p=await b.newPage(); p.on('pageerror',e=>console.log('PAGEERR',String(e.stack||e).slice(0,600))); p.on('console',m=>{ if(m.type()==='error') console.log('CONSOLE',m.text().slice(0,300)); });
 await p.goto('file://'+R+'/tools/_snd.html',{waitUntil:'load',timeout:300000}); await new Promise(r=>setTimeout(r,800));
 const ev=s=>p.evaluate(s=>{ try{ return String(window.__ev('(function(){'+s+'\n})()')); }catch(e){ return 'ERR '+(e.stack||e); } },s);
 console.log('init',await ev(`initAudio(); window.__an=AC.createAnalyser(); window.__an.fftSize=2048; master.connect(window.__an); window.__lv=()=>{ const d=new Float32Array(2048); window.__an.getFloatTimeDomainData(d); let s=0,m=0; for(const v of d){ s+=v*v; m=Math.max(m,Math.abs(v)); } return [Math.sqrt(s/2048),m]; }; return AC.state+' sr '+AC.sampleRate;`));
 await new Promise(r=>setTimeout(r,2500));
 console.log('decodificadas',await ev(`return Object.keys(SMP.b).length+'/'+Object.keys(SMPD).length+' '+Object.keys(SMP.b).map(k=>k+':'+SMP.b[k].duration.toFixed(2)).join(' ');`));
 const one=async(name,code,wait)=>{ await ev(code+'; return 1;'); let mx=0, rm=0; const t0=Date.now(); while(Date.now()-t0<(wait||500)){ const r=JSON.parse(await ev('return JSON.stringify(window.__lv());')); mx=Math.max(mx,r[1]); rm=Math.max(rm,r[0]); await new Promise(r=>setTimeout(r,25)); } console.log(name.padEnd(10),'pico',mx.toFixed(3),'rms',rm.toFixed(3),mx>.01?'OK':'SEM SOM'); return mx; };
 for(const n of ['rifle','smg','pistol','sniper','rocket','mg','boom','boom2','collapse','crash','ric','thud','stepc1','stepc2','stepg1','stepg2','land','whiz','reload','glass','splash','missile']){ await one(n,`smp('${n}',.6,1)`,n==='collapse'||n==='boom'?900:450); await new Promise(r=>setTimeout(r,n==='collapse'||n==='boom'||n==='sniper'?1500:500)); }
 for(const n of ['plane','heli','car','skid','sea','wind','birds']){ await one('laço '+n,`smpSet('${n}',.5,1)`,1200); await ev(`smpSet('${n}',0,1); return 1;`); await new Promise(r=>setTimeout(r,700)); }
 console.log('laços',await ev(`return Object.keys(SMP.lp).map(k=>k+':'+(SMP.lp[k].dead?'morto':SMP.lp[k].s.loopStart.toFixed(2)+'-'+SMP.lp[k].s.loopEnd.toFixed(2))).join(' ');`));
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
