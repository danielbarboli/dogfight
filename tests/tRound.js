// RITMO DO ROUND: reforços, 3 cargas, suprimento, carros físicos e queda do navio
const {T,step,click}=require('./run_real.js'); const errs=[]; console.error=(...a)=>errs.push(String(a[0]).slice(0,300));
let ok=0,bad=0; const chk=(n,c,e)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(e!==undefined?' — '+e:'')); c?ok++:bad++; };
const V=T.THREE.Vector3;
T.LIVE.start='navio'; T.LIVE.wantRole='assalto'; T.newMatch('A'); step(20); T.startRound(); step(60);
const F=T.fighters[0]; chk('começa no convés',!!F.deck,T.LIVE.mode[0]);
if(F.deck){ const B=F.deck; let l=T.deckLocalXZ(B,F.pos.x,F.pos.z,{x:0,z:0}); chk('borda solta',true,'x '+l.x.toFixed(0)+' z '+l.z.toFixed(0)); T.LIVE.board=null; const q=new V(29,0,l.z).applyAxisAngle(new V(0,1,0),B.g.rotation.y).add(B.g.position); F.pos.set(q.x,B.deckY+2,q.z); F.vy=2; F.vel.set(0,0,0); let lo=99,sea=false; for(let i=0;i<1100;i++){ step(1); lo=Math.min(lo,F.pos.y); sea=sea||!!F.seaT; } chk('pulou da borda: cai no mar',sea&&lo<0,'y mín '+lo.toFixed(1)); chk('resgate devolve ao convés vivo',F.alive&&F.pos.y>B.deckY-3,'y '+F.pos.y.toFixed(1)); }
const R0=T.RND; const i=3, rv=R0.rv.A; T.setMode(i,'morto',{}); step(60*13); chk('quem morre volta de paraquedas e gasta um reforço',R0.rv.A<rv&&T.LIVE.mode[i]!=='morto',T.LIVE.mode[i]+' '+rv+'→'+R0.rv.A);
const cars=T.DYN.filter(b=>b.car); chk('carros são corpos físicos',cars.length>=12&&cars.every(b=>b.sleep||b.v.length()<30),cars.length); const c=cars[2], p0=c.p.clone(); T.explode({x:c.p.x+3,y:c.p.y-1,z:c.p.z},1.2); let ym=0; for(let k=0;k<400;k++){ step(1); ym=Math.max(ym,c.p.y-p0.y); } chk('explosão arremessa e incendeia o carro',ym>.8&&c.hurt>0,'subiu '+ym.toFixed(1)+' andou '+c.p.distanceTo(p0).toFixed(1)); chk('carro não afunda nem voa para o infinito',c.p.y>T.CITY.y-1&&c.p.distanceTo(p0)<60);
console.log('OK',ok,'· falhas',bad,'· erros',errs.length,errs.slice(0,2)); process.exit(bad||errs.length?1:0);
