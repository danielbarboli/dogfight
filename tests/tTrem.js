// TREM: linha sólida (avião bate no viaduto), atropelo, carro arremessado, tiro que descarrila, destroço que derruba prédio, bot que pega o trem
const {T,step}=require('./run_real.js'); const errs=[]; console.error=(...a)=>errs.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,300));
let ok=0,bad=0; const chk=(n,c,e)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(e!==undefined?' — '+e:'')); c?ok++:bad++; };
const V=T.THREE.Vector3; T.LIVE.start='solo'; T.newMatch('A','chao'); step(20); T.startRound(); step(20);
const TRN=T.TRN, F=T.fighters[0], CITY=T.CITY;
chk('a linha fechou com estação nas duas cidades',TRN.built&&TRN.st.length===2&&TRN.L.length===2,TRN.len.toFixed(0)+' m');

/* 1) trilho e viaduto são corpo sólido no mundo */
{ const a=new V(); let solid=0, air=0, hi=0; for(let s=0;s<TRN.len;s+=37){ T.trnAt(s,a); const g=Math.max(T.terrainH(a.x,a.z),0); if(a.y-g>18) hi++; if(a.y-g>2.6) air++; a.y+=.15; if(T.boxAt(a,.2)) solid++; }
  const n=Math.ceil(TRN.len/37); chk('o trilho é sólido em toda a volta',solid>n*.86,solid+'/'+n);
  chk('tem viaduto alto e ele avisa o avião',hi>3&&T.THI.size>40,hi+' trechos altos, '+T.THI.size+' células'); }

/* 2) avião bate no viaduto em vez de atravessar */
{ const a=new V(); let best=null; for(let s=0;s<TRN.len;s+=9){ T.trnAt(s,a); const g=Math.max(T.terrainH(a.x,a.z),0); if(a.y-g>26&&a.x>-600&&a.x<1480){ best={x:a.x,y:a.y,z:a.z}; break; } }
  if(!best) chk('viaduto alto para testar o avião',false);
  else { const p=T.planes[3], dt=1/60, dx=Math.cos(.7), dz=Math.sin(.7);
    p.spawn(new V(best.x-dx*260,best.y+.4,best.z-dz*260),Math.atan2(dx,dz)); p.landState=null; p.throttle=.9; p.speed=120; p.vel.set(dx*120,0,dz*120); p.liftT=-99; p.assist=false; p.mouseAim=false;
    let hit=false; for(let i=0;i<180&&p.alive;i++){ p._fr=T.time; p.fly(dt); if(!p.parts.wingL.alive||!p.parts.wingR.alive) hit=true; }
    chk('avião não atravessa o viaduto',!p.alive||hit,p.alive?'quebrou asa':'caiu'); } }

/* 3) o trem leva quem está em cima e atropela quem está na linha */
const put=(x,z,y)=>{ F.dn=F.gu=F.dv=F.sl=F.rl=F.rag2=null; F.dnI=0; F.alive=true; F.hp=100; F.car=null; F.trc=null; F.pos.set(x,y===undefined?T.mGroundY(x,z,T.CITY.y+80):y,z); F.vel.set(0,0,0); F.vy=0; };
{ const Tr=TRN.L[0], C=Tr.C[2]; Tr.wait=0; Tr.v=0; put(C.p.x,C.p.z,C.p.y+T.T_FLOOR+.3); const x0=F.pos.x, z0=F.pos.z;
  for(let i=0;i<260;i++) step(1);
  const moved=Math.hypot(F.pos.x-x0,F.pos.z-z0), onTop=F.alive&&Math.abs(F.pos.y-(C.p.y+T.T_FLOOR))<1.2;
  chk('dá para viajar em cima do vagão',onTop&&moved>22,moved.toFixed(0)+' m, trem a '+Tr.v.toFixed(0)+' m/s'); }
{ const Tr=TRN.L[0], C=Tr.C[0], s=Math.sin(C.yaw), c=Math.cos(C.yaw); Tr.wait=0; Tr.v=24; F.trc=null;
  put(C.p.x+s*16,C.p.z+c*16,C.p.y+.6); let dead=false; for(let i=0;i<70&&!dead;i++){ step(1); dead=!F.alive; }
  chk('o trem atropela quem está na linha',dead); }

/* 4) carro na linha é arremessado e amassa */
{ const Tr=TRN.L[0], C=Tr.C[0]; let b=null; for(const d of T.DYN) if(d.car&&!d.gone){ b=d; break; }
  if(!b) chk('tem carro para o trem acertar',false);
  else { Tr.wait=0; Tr.v=26; const s=Math.sin(C.yaw), c=Math.cos(C.yaw); b.p.set(C.p.x+s*7.5,C.p.y+1.4,C.p.z+c*7.5); b.v.set(0,0,0); b.sleep=false; b.chp=100; const y0=b.p.y;
    let fly=0; for(let i=0;i<40;i++){ step(1); fly=Math.max(fly,b.v.length()); }
    chk('carro na linha voa longe e amassa',fly>14&&b.chp<100,fly.toFixed(0)+' m/s, lataria '+Math.round(b.chp)); } }

/* 5) tiro no trem derruba a composição; destroço derruba prédio */
{ const Tr=TRN.L[1]; Tr.der=null; Tr.hp=undefined; const C=Tr.C[0];
  for(let i=0;i<220&&!Tr.der;i++) T.trnShot(Tr,C,{dmg:9});
  chk('rajada no trem descarrila',!!Tr.der,'vida '+(Tr.hp===undefined?'zerada':Math.round(Tr.hp))); }
{ const alive0=T.city.houses.filter(h=>h.alive).length, Tr=TRN.L[0], mid=T.TRN.stop[0];
  Tr.der=null; Tr.hp=undefined; Tr.s=mid; Tr.v=30; T.trnPose(Tr); T.trnDerail(Tr,0,Tr.C[0].p.clone());
  let moved=0; const p0=Tr.C[0].p.clone(); for(let i=0;i<260;i++){ step(1); moved=Math.max(moved,p0.distanceTo(Tr.C[0].p)); }
  const alive1=T.city.houses.filter(h=>h.alive).length;
  chk('destroço arrasta pelo chão',moved>12,moved.toFixed(0)+' m');
  chk('destroço derruba o que está em volta',alive1<=alive0,alive0+' → '+alive1);
  chk('a composição volta para a linha',!Tr.der||Tr.der.t<26); }

/* 6) bot a pé com objetivo do outro lado vai para a estação */
{ const S=TRN.st[0], G=new V(T.ALTO.x,T.ALTO.y,T.ALTO.z+2); let f=null; for(let i=1;i<T.fighters.length;i++){ const q=T.fighters[i]; if(q.alive&&!q.car&&!q.deck&&!q.jumping){ f=q; break; } }
  if(!f) chk('tem bot a pé para o teste',false);
  else { f.pos.set(S.x+20,T.mGroundY(S.x+20,S.z+30,CITY.y+9),S.z+30); f.trc=null; if(!f.ai) f.ai={}; f.ai.trW=0; f._dt=.016;
    const g=T.trnBotGoal(f,G); chk('bot longe do objetivo vai esperar na estação',!!g&&Math.hypot(g.x-S.x,g.z-S.z)<40,g?'('+g.x.toFixed(0)+','+g.z.toFixed(0)+')':'nada');
    const near=T.trnBotGoal(f,new V(S.x+40,S.y,S.z+40)); chk('objetivo perto não usa o trem',!near); } }

step(40);
chk('nenhum erro de página',errs.length===0,errs.slice(0,2).join(' | ')||'limpo');
console.log(ok+' ok, '+bad+' falhou'); process.exit(bad?1:0);
