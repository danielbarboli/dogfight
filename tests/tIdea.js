process.env.APG='1'; const {T,step,key}=require('./run_real.js'); const er=[]; console.error=(...a)=>er.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,400)); const V3=T.THREE.Vector3; let ok=0,bad=0; const chk=(n,c,x)=>{ if(c) ok++; else { bad++; console.log('  ✗',n,x===undefined?'':x); } };
T.WTH.lock='chuva'; T.newMatch('A'); step(5); T.startRound(); step(10);
chk('clima sorteado',T.WTH.k==='chuva'&&T.WTH.grip<1,T.WTH.k);
chk('4 antiaéreas',T.AAG.L.length===4,T.AAG.L.length); console.log('AA',T.AAG.L.map(a=>[a.x|0,a.y|0,a.z|0,a.key].join(',')).join(' | '));
// deslizamento
const P=T.ROAD.P; let hit=0; for(let i=10;i<P.length-10&&!T.SLD.L.length;i+=4){ T.slideTry({x:P[i].x,y:P[i].y,z:P[i].z},1.5); hit=i; }
chk('deslizamento cria barreira',T.SLD.L.length===1,hit); const s=T.SLD.L[0]; if(s){ const n=T.COL.length; step(120); T.explode(new V3(s.x,s.y+1,s.z),1.5); chk('explosivo reabre',T.SLD.L.length===0&&T.COL.length===n-14,T.COL.length-n); }
// confisco
const F=T.fighters, d=F.findIndex(f=>f.team==='D'), D=F[d]; T.setMode(d,'chao',{pos:new V3(1150,20,300),why:'t'}); step(2); const bp=D.pos.clone(); T.bombDrop(bp.clone()); chk('bomba no chão',T.BOMB.state==='dropped'); const left0=T.bombsLeft();
F.forEach((e,k)=>{ if(e.team==='A'&&T.LIVE.mode[k]==='chao') e.pos.set(900,T.ZY(900),-200); }); for(let i=0;i<60*24&&T.BOMB.state==='dropped';i++){ D.pos.copy(T.BOMB.pos); D.hp=1e6; D.vel.set(0,0,0); step(1); }
chk('polícia confisca em ~7 s',T.BOMB.state!=='dropped',T.BOMB.state); chk('uma bomba a menos',T.bombsLeft()===left0-1,[left0,T.bombsLeft()]);
// sinalizador
const a=F.find(f=>f.team==='A'); chk('sinalizador aceito',T.flareCall(a,new V3(1100,T.ZY?T.ZY(1100):14,200))===true); chk('recarga',T.flareCall(a,new V3(1100,14,200))===false); step(60*9); chk('fumaça some sem erro',T.FLR.L.length<=1);
// cortar o fio
{ const sl=T.APG.slots[0]; let w=0,l=0; for(let i=0;i<40;i++){ sl.on=true; sl.state='armed'; sl.t=100; sl.prog=1; sl.by=D; sl.cut=false; sl.pos.copy(D.pos); D.defusing=true; D.alive=true; const r=T.wireCut(D); if(!r) break; if(sl.prog>900) w++; else if(sl.t<1) l++; } chk('cortar o fio: ora desarma, ora explode',w>8&&l>8&&w+l===40,[w,l]); chk('fio só uma vez por bomba',T.wireCut(D)===false); sl.on=false; sl.state=''; sl.by=null; D.defusing=false; }
// deslizar
{ const me=F[0]; chk('deslize existe no código',/me\.sld=time\+/.test(require('fs').readFileSync(__dirname+'/game.js','utf8'))); }
step(600); chk('sem erros',er.length===0,er.slice(0,3));
console.log('OK',ok,'· falhas',bad,'· erros',er.length);
