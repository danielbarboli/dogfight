// SOBREPOSIÇÃO: nada nasce dentro de outra coisa (caixa/barril/carro dentro de casa, árvore, muro ou um do outro; árvore dentro de casa ou no meio da rua)
process.env.APG='1'; const {T,step}=require('./run_real.js'); T.newMatch('A'); step(5); T.startRound(); step(3);
const C=T.CITY, A=T.ALTO, zone=(x,z)=>Math.hypot(x-A.x,z-A.z)<260?'alto':Math.hypot(x-C.x,z-C.z)<260?'praia':'base/fora', rel=(x,z)=>{ const zc=zone(x,z)==='alto'?A:C; return zone(x,z)+' '+Math.round(x-zc.x)+','+Math.round(z-zc.z); };
const R={}; const add=(k,s)=>{ (R[k]=R[k]||[]).push(s); };
const box=o=>{ if(o.ob){ return {x:o.x,z:o.z,hx:o.hx,hz:o.hz,y0:o.y0,y1:o.y1}; } return o; };
const pen=(a,b)=>Math.min(a.hx+b.hx-Math.abs(a.x-b.x),a.hz+b.hz-Math.abs(a.z-b.z)), vov=(a,b)=>Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);
const D=T.DYN.filter(b=>!b.gone).map(b=>{ const car=!!b.car, r=car?2.0:b.drum?1:b.sz/2, h=car?1.6:b.drum?1.45:b.sz/2; return {b,kind:car?'carro':b.drum?'barril':'caixa',x:b.p.x,z:b.p.z,hx:r,hz:r,y0:b.p.y-h,y1:b.p.y+h}; });
const S=T.COL.filter(o=>!o.dyn).map(o=>({o,kind:o.house?'casa':o.tree?'árvore':o.hyd?'hidrante':o.ctn?'contêiner':o.plat?'plataforma':'obstáculo',x:o.x,z:o.z,hx:o.r||o.hx,hz:o.r||o.hz,y0:o.y0,y1:o.y1}));
for(const d of D) for(const s of S){ if(s.o.house&&!s.o.house.alive) continue; if(s.kind==='obstáculo'&&Math.max(s.hx,s.hz)>12) continue; /* morro/plataforma do ponto: o chão de verdade é a rampa */ if(s.o.ob&&!T.mvBoxT(d.x,d.z,d.hx*.8,s.o)) continue; const p=pen(d,s); if(p>.45&&vov(d,s)>.5) add(d.kind+' dentro de '+s.kind,rel(d.x,d.z)+' ('+p.toFixed(1)+' m)'); }
for(let i=0;i<D.length;i++) for(let j=i+1;j<D.length;j++){ const a=D[i], b=D[j]; if(Math.abs(a.x-b.x)>6||Math.abs(a.z-b.z)>6) continue; const p=pen(a,b); if(p>.8&&vov(a,b)>.6) add(a.kind+' dentro de '+b.kind,rel(a.x,a.z)+' ('+p.toFixed(1)+' m)'); }
const H=S.filter(s=>s.kind==='casa'&&s.o.house.alive&&!s.o.sub);
for(const s of S){ if(s.kind==='casa') continue; for(const h of H){ if(Math.abs(s.x-h.x)>h.hx+s.hx||Math.abs(s.z-h.z)>h.hz+s.hz) continue; const p=pen(s,h); if(s.o.ob||Math.max(s.hx,s.hz)>12||s.o.house===h.o.house) continue; if(p>(s.kind==='árvore'?.9:.7)&&vov(s,h)>1&&s.y0<h.y0+3) add(s.kind+' dentro de casa',rel(s.x,s.z)+' ('+p.toFixed(1)+' m)'); } }
for(let i=0;i<H.length;i++) for(let j=i+1;j<H.length;j++){ const p=pen(H[i],H[j]); if(p>.8&&H[i].o.house!==H[j].o.house&&!H[i].o.sub&&!H[j].o.sub&&Math.hypot(H[i].o.house.x-H[j].o.house.x,H[i].o.house.z-H[j].o.house.z)>1) add('casa dentro de casa',rel(H[i].x,H[i].z)+' ('+p.toFixed(1)+' m)'); }
const ST=(T.STREETS||[]); const onSt=(x,z,m)=>{ for(const s of T.ASTR||[]) if(Math.abs(x-A.x-s[0])<s[2]/2-m&&Math.abs(z-A.z-s[1])<s[3]/2-m) return true; return false; };
for(const s of S){ if(s.kind==='casa'||s.kind==='plataforma') continue; if(onSt(s.x,s.z,1.2)&&s.y1>s.y0+1.2) add(s.kind+' no meio da rua (Alto)',rel(s.x,s.z)); }
for(const d of D){ if(d.kind!=='carro'&&onSt(d.x,d.z,1.2)) add(d.kind+' no meio da rua (Alto)',rel(d.x,d.z)); }
let n=0; for(const k of Object.keys(R).sort((a,b)=>R[b].length-R[a].length)){ n+=R[k].length; console.log(String(R[k].length).padStart(4),k,'→',R[k].slice(0,7).join(' | ')); }
const bad=Object.keys(R).filter(k=>/^(caixa|barril|carro) dentro de (casa|contêiner|carro|barril|caixa)/.test(k)).reduce((s,k)=>s+R[k].length,0); console.log((bad?'✗ ':'✓ ')+'caixa, barril e carro fora de casas, contêineres e uns dos outros — '+bad+' casos'); console.log('OK',bad?0:1,'· falhas',bad?1:0,'· avisos',n-bad,'· corpos soltos',D.length,'· colisores fixos',S.length);
