// perfil de CPU de um trecho de jogo: node tools/prof.js "<cenas de preparo separadas por vírgula>" "<código a medir>"
const puppeteer=require('puppeteer'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'..'); let h=fs.readFileSync(R+'/index.html','utf8');
const L='file://'+R+'/node_modules/three/';
h=h.replace(/https:\/\/cdnjs[^"]*three\.min\.js/,L+'build/three.min.js').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.128\.0\//g,L);
const k=h.lastIndexOf('})();\n</script>'); h=h.slice(0,k)+';window.__ev=s=>eval(s);\n'+h.slice(k);
h=h.replace('<script src','<script>window.__raf=null;window.requestAnimationFrame=f=>{window.__raf=f;return 1};</script><script src');
fs.writeFileSync(R+'/tools/_prof.html',h); const S=require('./scenes.js');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',protocolTimeout:600000,args:['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
 const p=await b.newPage(); p.on('pageerror',e=>console.log('PAGEERR',String(e.stack||e).slice(0,600)));
 await p.goto('file://'+R+'/tools/_prof.html',{waitUntil:'load',timeout:300000}); await new Promise(r=>setTimeout(r,700));
 await p.evaluate(()=>{ for(let i=0;i<60&&window.__raf;i++){ const f=window.__raf; window.__raf=null; try{ f(performance.now()); }catch(e){} } });
 const ev=s=>p.evaluate(s=>{ try{ return String(window.__ev('(function(){'+s+'\n})()')); }catch(e){ return 'ERR '+(e.stack||e); } },s);
 for(const n of (process.argv[2]||'gp').split(',')) console.log(n,(await ev(S.pre+S[n]+';return "ok";')).slice(0,200));
 const c=await p.target().createCDPSession(); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval',{interval:200}); await c.send('Profiler.start');
 console.log('medido',(await ev(S.pre+(process.argv[3]||'')+';return "ok";')).slice(0,300));
 const {profile}=await c.send('Profiler.stop'); const self={}, id={}; profile.nodes.forEach(n=>id[n.id]=n); const dt=profile.timeDeltas, tot=dt.reduce((a,b)=>a+b,0);
 profile.samples.forEach((s,i)=>{ const n=id[s], f=n.callFrame, key=(f.functionName||'(anon)')+':'+f.lineNumber; self[key]=(self[key]||0)+dt[i]; });
 // tempo total por função (inclui filhos)
 const par={}; profile.nodes.forEach(n=>(n.children||[]).forEach(ch=>par[ch]=n.id)); const incl={}; profile.samples.forEach((s,i)=>{ const seen=new Set(); for(let q=s;q;q=par[q]){ const f=id[q].callFrame, key=(f.functionName||'(anon)')+':'+f.lineNumber; if(!seen.has(key)){ seen.add(key); incl[key]=(incl[key]||0)+dt[i]; } } });
 const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n).map(e=>e[0]+' '+(e[1]/1000).toFixed(0)+'ms').join(' | ');
 console.log('total',(tot/1000).toFixed(0),'ms'); console.log('PRÓPRIO:',top(self,34)); console.log('INCLUSO:',top(incl,44));
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
