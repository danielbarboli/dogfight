// tira fotos do jogo de verdade (index.html) sem placa de vídeo: node tools/look.js saida cena [cena...]
const puppeteer=require('puppeteer'),fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'..'),out=process.argv[2]||'/tmp/look',names=process.argv.slice(3);
let h=fs.readFileSync(R+'/index.html','utf8');
const L='file://'+R+'/node_modules/three/';
h=h.replace(/https:\/\/cdnjs[^"]*three\.min\.js/,L+'build/three.min.js').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.128\.0\//g,L);
const k=h.lastIndexOf('})();\n</script>');
h=h.slice(0,k)+';window.__ev=s=>eval(s);\n'+h.slice(k);
h=h.replace('<script src','<script>window.__raf=null;'+(process.env.UI?'window.__ui=1;':'')+'window.requestAnimationFrame=f=>{window.__raf=f;return 1};</script><script src');
fs.writeFileSync(R+'/tools/_look.html',h);
const S=require('./scenes.js');
(async()=>{
 const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome-stable',headless:'new',protocolTimeout:600000,args:['--no-sandbox','--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 const p=await b.newPage(); const [W,H]=(process.env.SZ||'1280x720').split('x').map(Number); await p.setViewport({width:W,height:H});
 p.on('console',m=>{const t=m.text(); if(m.type()==='error'||m.type()==='warning'||t.startsWith('#')) console.log(m.type(),t.slice(0,9000))}); p.on('pageerror',e=>console.log('PAGEERR',String(e.stack||e).slice(0,900)));
 let t0=Date.now(); await p.goto('file://'+R+'/tools/_look.html',{waitUntil:'load',timeout:300000}); await new Promise(r=>setTimeout(r,700)); await p.evaluate(()=>{ for(let i=0;i<60&&window.__raf;i++){ const f=window.__raf; window.__raf=null; try{ f(performance.now()); }catch(e){} } }); /* termina o aquecimento da abertura, que devolve o corte por câmera */ console.log('load',Date.now()-t0);
 fs.mkdirSync(out,{recursive:true});
 for(const n of names){ t0=Date.now();
  const r=await p.evaluate(s=>{ try{ if(!window.__ui) document.querySelectorAll('body>*:not(#stage):not(script)').forEach(e=>{ e.style.visibility='hidden'; }); return String(window.__ev('(function(){'+s+'\n;const c=renderer.domElement; renderScene(); const i=renderer.info.render; window.__im=c.toDataURL("image/jpeg",.92); return "ok"; })()')); }catch(e){ return 'ERR '+(e.stack||e); } },S.pre+S[n]);
  const im=await p.evaluate(()=>window.__im); if(im&&!process.env.UI) fs.writeFileSync(`${out}/${n}.jpg`,Buffer.from(im.split(',')[1],'base64'));
  if(process.env.UI){ await p.evaluate(async()=>{ let i=document.getElementById('__im'); if(!i){ i=new Image(); i.id='__im'; i.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:0;pointer-events:none'; const c=document.querySelector('canvas'); c.parentNode.insertBefore(i,c.nextSibling); } i.src=window.__im; await i.decode(); }); await p.screenshot({path:`${out}/${n}.jpg`,type:'jpeg',quality:88}); } console.log(n,r,Date.now()-t0); }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
