// joga uma partida inteira sozinho (bots), tira fotos e anota anomalias de física: node tools/play.js saida [nFotos] [apg|city] [A|D]
const puppeteer=require('puppeteer'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'..'),out=process.argv[2]||'/tmp/play',NS=+process.argv[3]||60,MODE=process.argv[4]||'apg',TEAM=process.argv[5]||'A';
let h=fs.readFileSync(R+'/index.html','utf8');
const L='file://'+R+'/node_modules/three/';
h=h.replace(/https:\/\/cdnjs[^"]*three\.min\.js/,L+'build/three.min.js').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.128\.0\//g,L);
const k=h.lastIndexOf('})();\n</script>');
h=h.slice(0,k)+';window.__ev=s=>eval(s);\n'+h.slice(k);
h=h.replace('<script src','<script>window.__raf=null;window.__ui=1;window.requestAnimationFrame=f=>{window.__raf=f;return 1};</script><script src');
fs.writeFileSync(R+'/tools/_play.html',h);
const INIT=`{ const q=document.getElementById('ldb'); if(q) q.parentNode.parentNode.remove(); }
LIVE.forceAuto=true; ${MODE==='apg'?"LIVE.mission='apg';":""} LIVE.start='navio'; LIVE.noHangar=true; newMatch('${TEAM}'); startRound();
window.__P={an:[],n:0,seen:{},mx:{car:0,man:0,carV:0}};
window.__step=function(n){ const P=window.__P, rs=renderScene; renderScene=()=>{}; let ev=null;
  for(let i=0;i<n;i++){ window.__now=(window.__now||performance.now())+16.7; frame(window.__now); P.n++;
    if(P.n%6) continue;
    for(const b of DYN){ if(!b.car||b.gone) continue; const g=mGroundY(b.p.x,b.p.z,b.p.y+1), hh=b.p.y-g, v=b.v.length(), w=b.w.length(); if(!(hh===hh)||!(v===v)){ ev=ev||{k:'carNaN',p:[b.p.x,b.p.y,b.p.z]}; continue; }
      if(HOOK.o&&HOOK.o.b===b) continue; P.mx.car=Math.max(P.mx.car,hh); P.mx.carV=Math.max(P.mx.carV,v);
      const id='c'+DYN.indexOf(b); if((hh>7||v>75||w>14||hh<-2.5)&&!(P.seen[id]>P.n-600)){ P.seen[id]=P.n; ev={k:'car',h:+hh.toFixed(1),v:+v.toFixed(1),vy:+b.v.y.toFixed(1),w:+w.toFixed(1),drv:!!b.drv,p:[b.p.x,b.p.y,b.p.z],t:+time.toFixed(1)}; P.an.push(ev); } }
    for(let j=0;j<fighters.length;j++){ const f=fighters[j]; if(!f.alive||!f.spawned||LIVE.mode[j]!=='chao'||f.jumping||f.deck||f.car||f.zp||f.ld) continue; const g=mGroundY(f.pos.x,f.pos.z,f.pos.y+1), hh=f.pos.y-g, v=Math.hypot(f.vel.x,f.vel.z);
      const id='f'+j; if((hh<-3||v>70||!(hh===hh))&&!(P.seen[id]>P.n-600)){ P.seen[id]=P.n; ev={k:'man',i:j,h:+hh.toFixed(1),v:+v.toFixed(1),vy:+(f.vy||0).toFixed(1),p:[f.pos.x,f.pos.y,f.pos.z],t:+time.toFixed(1),st:['dn','rag','gu','vt','sl','rl','bur','seaT'].filter(q=>f[q]).join()}; P.an.push(ev); } }
    if(ev) break; }
  renderScene=rs; return JSON.stringify({ev,phase:R.phase,t:+time.toFixed(1),n:P.n}); };
window.__shot=function(kind,ev){ const P=window.__P; P.k=(P.k||0)+1; let info=kind; const look=(p,d,hgt)=>{ let best=null,bt=-1; for(let a=0;a<6.28;a+=.785){ const dir=new V3(Math.cos(a),.38,Math.sin(a)).normalize(), o=new V3(p.x,p.y+2.5,p.z), r=rayWorld(o,dir,d); const t=Math.min(r.t,d); if(t>bt){ bt=t; best=dir; } } const t=Math.max(4,bt-1.5); camera.position.set(p.x+best.x*t,p.y+2.5+best.y*t+(hgt||0),p.z+best.z*t); camera.fov=58; camera.lookAt(p.x,p.y+2,p.z); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };
  if(kind==='ev'&&ev){ look(new V3(ev.p[0],ev.p[1],ev.p[2]),16); info='ev '+JSON.stringify(ev); }
  else if(kind==='car'){ const Lc=DYN.filter(b=>b.car&&!b.gone&&b.drv); if(!Lc.length) return ''; const b=Lc[P.k%Lc.length]; look(b.p,13); info='car v='+b.v.length().toFixed(0); }
  else if(kind==='fight'){ const Lf=fighters.filter((f,j)=>f.alive&&f.spawned&&LIVE.mode[j]==='chao'&&!f.deck&&time-(f.shotT||-9)<2); const Lg=Lf.length?Lf:fighters.filter((f,j)=>j&&f.alive&&f.spawned&&LIVE.mode[j]==='chao'&&!f.deck); if(!Lg.length) return ''; const f=Lg[P.k%Lg.length]; look(f.pos,9); info='fight '+(Lf.length?'tiro ':'')+f.team+' '+f.weapon; }
  else if(kind==='air'){ const La=[]; planes.forEach((p,j)=>{ if(p.alive&&LIVE.mode[j]==='aviao'&&!p.landState) La.push(p); }); helis.forEach((q,j)=>{ if(q.alive&&LIVE.mode[j]==='heli'&&!q.landed) La.push(q); }); if(!La.length) return ''; const v=La[P.k%La.length]; look(v.pos,24); info='air '+(v instanceof Heli?'heli':'aviao'); }
  else if(kind==='wide'){ const c=[[CITY.x,CITY.y,CITY.z],[ALTO.x,ALTO.y,ALTO.z],[RWY.x,CITY.y,RWY.z0]][P.k%3]; const a=P.k*.37; camera.position.set(c[0]+Math.cos(a)*190,c[1]+95,c[2]+Math.sin(a)*190); camera.fov=60; camera.lookAt(c[0],c[1]+8,c[2]); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); info='wide '+(P.k%3); }
  else if(kind==='site'){ const Ls=(typeof APGS!=='undefined'?APGS:[]); if(!Ls.length) return ''; const s=Ls[P.k%Ls.length]; look(sitePos(s),26,6); info='site '+s.name; }
  else if(kind==='wreck'){ const hs=city.houses.filter(q=>q.hp<q.hpMax||!q.alive); if(!hs.length) return ''; const q=hs[P.k%hs.length]; look(new V3(CITY.x+q.x,CITY.y+4,CITY.z+q.z),34,8); info='wreck hp '+q.hp+'/'+q.hpMax; }
  else info='player '+LIVE.mode[0]+(fighters[0].alive?'':' morto');
  renderScene(); const i=renderer.info.render; window.__im=renderer.domElement.toDataURL('image/jpeg',.86); return info; };`;
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',protocolTimeout:900000,args:['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await b.newPage(); const [W,H]=(process.env.SZ||'960x540').split('x').map(Number); await p.setViewport({width:W,height:H});
 p.on('console',m=>{const t=m.text(); if(m.type()==='error') console.log('CONSOLE',t.slice(0,600))}); p.on('pageerror',e=>console.log('PAGEERR',String(e.stack||e).slice(0,900)));
 await p.goto('file://'+R+'/tools/_play.html',{waitUntil:'load',timeout:300000}); await new Promise(r=>setTimeout(r,700)); await p.evaluate(()=>{ for(let i=0;i<60&&window.__raf;i++){ const f=window.__raf; window.__raf=null; try{ f(performance.now()); }catch(e){} } }); /* termina o aquecimento da abertura, que devolve o corte por câmera */
 fs.mkdirSync(out,{recursive:true}); const log=[];
 const ev=s=>p.evaluate(s=>{ try{ return String(window.__ev('(function(){'+s+'\n})()')); }catch(e){ return 'ERR '+(e.stack||e); } },s);
 console.log('init',await ev(INIT+'return "ok";'));
 const KINDS=['player','fight','car','player','air','site','fight','wide','player','wreck','car','fight'];
 const STEP=+process.env.STEP||150; let n=0, evShots=0, t0=Date.now();
 const snap=async(kind,e)=>{ const info=await ev(`return window.__shot(${JSON.stringify(kind)},${JSON.stringify(e||null)});`); if(!info) return false; const name=String(n).padStart(3,'0');
   if(kind==='player'){ await p.evaluate(async()=>{ let i=document.getElementById('__im'); if(!i){ i=new Image(); i.id='__im'; i.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:0;pointer-events:none'; const c=document.querySelector('canvas'); c.parentNode.insertBefore(i,c.nextSibling); } i.src=window.__im; await i.decode(); }); await p.screenshot({path:`${out}/${name}.jpg`,type:'jpeg',quality:84}); }
   else { const im=await p.evaluate(()=>window.__im); fs.writeFileSync(`${out}/${name}.jpg`,Buffer.from(im.split(',')[1],'base64')); }
   log.push(name+' '+info); console.log(name,info.slice(0,230)); n++; return true; };
 let ki=0, end=0;
 while(n<NS){ const r=JSON.parse(await ev(`return window.__step(${STEP});`)); if(String(r).startsWith('ERR')){ console.log(r); break; }
   if(r.ev&&evShots<NS/4){ evShots++; await snap('ev',r.ev); continue; }
   for(let tr=0;tr<KINDS.length;tr++){ if(await snap(KINDS[ki++%KINDS.length])) break; }
   if(r.phase!=='play'){ if(++end>3) break; } }
 const fin=await ev('return JSON.stringify({an:window.__P.an,mx:window.__P.mx,t:time,phase:R.phase,win:R.lastWin,why:R.reason});');
 fs.writeFileSync(out+'/log.txt',log.join('\n')+'\n'+fin+'\n'); console.log('FIM',fin.slice(0,3000),'seg',((Date.now()-t0)/1000)|0);
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
