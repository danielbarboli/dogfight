// CAÇA NO AR: avião acerta wingsuit, rasga paraquedas, atropela; wingsuit desce rápido; corpo com física; prédio quebra em partes
const {T,step}=require('./run_real.js'); const errs=[]; console.error=(...a)=>errs.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,300));
let ok=0,bad=0; const chk=(n,c,e)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(e!==undefined?' — '+e:'')); c?ok++:bad++; };
const V=T.THREE.Vector3, C=T.CITY; T.LIVE.start='navio'; T.newMatch('A'); step(20); T.startRound(); step(60);
const D=T.planes.map((p,i)=>i).filter(i=>T.planes[i].team==='D'), own=T.player;
const jump=(i,y,kind)=>{ T.setMode(i,'saltando',{pos:new V(C.x+700,C.y+y,C.z+200),vel:new V(-70,0,0),hp:100,why:'t',kind}); step(1); return T.fighters[i]; };
const shoot=(f,n,up)=>{ let k=0; for(;k<n&&f.alive&&f.jumping&&!(up&&f.jumping.torn);k++){ const p=f.pos.clone().add(new V(40,up||0,0)); T.bullets.push({mesh:null,tr:false,pos:p,vel:new V(-260,0,0).add(f.vel),life:1,owner:own,dmg:9}); step(12); } return k; };
const f=jump(D[0],700), n=shoot(f,30); chk('metralhadora do avião mata wingsuit',!f.alive,n+' balas');
const g=jump(D[1],500,'chute'), m=shoot(g,40,11); chk('bala no velame rasga o paraquedas',g.jumping&&g.jumping.torn,m+' balas'); step(150); chk('bot abre o reserva',!g.alive||!g.jumping||g.jumping.res===true);
const h=jump(D[2],800); step(80); own.alive=true; own.landState=null; T.LIVE.mode[0]='aviao'; own.pos.copy(h.pos); own.vel.set(-80,0,0); own.speed=80; step(1); chk('atropelar com o avião mata',!h.alive);
const w=jump(D[3],900); let t=0; while(w.jumping&&t<60*90){ step(1); t++; } chk('salto de 900 m termina em menos de 35 s',t<60*35,(t/60).toFixed(1)+' s'); chk('bot pousa vivo',w.alive&&w.hp>50,'vida '+Math.round(w.hp));
const tw=T.city.houses.filter(q=>q.tower&&q.alive&&q.h>40)[0]; const y0=Math.max(...T.COL.filter(o=>o.house===tw).map(o=>o.y1)); const wpt=new V(C.x+tw.x+tw.hx,C.y+tw.h*.6,C.z+tw.z); T.wreckHit(tw,wpt,7,20,10); step(5); chk('explosão no prédio arranca só parte',tw.alive&&tw.W.C.some(c=>c.st)&&tw.W.C.some(c=>!c.st),tw.W.C.filter(c=>c.st).length+'/'+tw.W.C.length);
const lv=Math.floor(tw.W.nj*.6); tw.W.C.forEach(c=>{ if(c.j===lv&&Math.random()<.75) c.hp=0; }); T.wreckHit(tw,wpt,40,.01,5); step(200); chk('andar sem parede derruba a parte de cima e o resto fica',tw.alive&&Math.max(...T.COL.filter(o=>o.house===tw).map(o=>o.y1))<y0-4,(y0-Math.max(...T.COL.filter(o=>o.house===tw).map(o=>o.y1))).toFixed(0)+' m a menos');
T.collapseHouse(tw); let _wt=0; step(300); while(T.WB.length>=30&&_wt<60*22){ step(60); _wt+=60; } chk('desabou e os corpos assentaram',!tw.alive&&T.WB.length<30,'soltos '+T.WB.length+' em '+((300+_wt)/60).toFixed(0)+' s'); T.newMatch('A'); step(3); chk('round novo reconstrói',tw.alive&&Math.max(...T.COL.filter(o=>o.house===tw).map(o=>o.y1))===y0&&!T.COL.some(o=>o.stub));
console.log('OK',ok,'· falhas',bad,'· erros',errs.length,errs.slice(0,2)); process.exit(bad||errs.length?1:0);
