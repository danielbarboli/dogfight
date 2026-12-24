const {T,key,click,step}=require('./run_real.js');
const errs=[]; console.error=(...a)=>errs.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,500));
const F=T.fighters[0], P=T.planes[0], V=T.THREE.Vector3, C=T.CITY; let ok=0, bad=0;
const chk=(nome,c,extra)=>{ console.log((c?'  ✓ ':'  ✗ ')+nome+(extra?' — '+extra:'')); c?ok++:bad++; };
function untilT(cond,sec){ let n=0; while(!cond()&&n<sec*60){ step(1); n++; } return n/60; }
function hold(k,f){ key(k,true); step(f); key(k,false); step(2); }
console.log('== MISSÃO TERRORISTA (piloto do caça, com a bomba)');
T.LIVE.wantRole='assalto'; click('goA'); step(5);
chk('round começou no convés',T.R.phase==='play'&&T.LIVE.mode[0]==='navio');
chk('você leva a bomba',T.BOMB.holder===0&&T.BOMB.state==='carried');
chk('objetivo manda ir ao avião',/AVIÃO/.test(document.getElementById('obj').innerHTML));
const tw=T.LIVE.terms[P.team].w; F.pos.x=tw.x; F.pos.z=tw.z; step(2); hold('KeyE',12); chk('painel abriu',T.LIVE.panel); hold('KeyE',1); chk('painel fechou',!T.LIVE.panel);
F.pos.x=P.parkPos.x+3; F.pos.z=P.parkPos.z+3; step(2); for(let k=0;k<3;k++) hold('KeyE',160); chk('preparou: abasteceu, municiou e checou',T.LIVE.prep[0]&&T.LIVE.prep[0].fuel&&T.LIVE.prep[0].ammo&&T.LIVE.prep[0].check); hold('KeyE',40); step(230); step(80); chk('embarcou no avião',T.LIVE.mode[0]==='aviao'&&P.landState==='cold');
hold('KeyE',60); let t=untilT(()=>P.landState==='hold',40); chk('motor aqueceu e alinhou',P.landState==='hold','em '+t.toFixed(1)+' s');
key('KeyR',true); untilT(()=>P.throttle>=1,5); key('KeyR',false); hold('Space',2); chk('freio solto',P.landState==='roll');
t=untilT(()=>{ if(P.speed>58) key('KeyW',true); return P.landState===null; },30); key('KeyW',false); chk('decolou',P.landState===null&&P.alive,'em '+t.toFixed(1)+' s');
step(120); chk('subindo estável após decolar',P.alive&&P.pos.y>T.BASES[P.team].deckY+15,'alt '+(P.pos.y).toFixed(0));
// leva o avião para perto da cidade (atalho do teste)
const dir=new V(C.x-P.pos.x,0,C.z-P.pos.z).normalize(); P.pos.set(C.x-dir.x*650,C.y+320,C.z-dir.z*650); step(30);
chk('aviso de zona de salto',T.LIVE.jour.avisoSalto===true);
hold('KeyJ',45); chk('saltou',T.LIVE.mode[0]==='saltando');
t=untilT(()=>T.LIVE.mode[0]==='chao',120); chk('pousou na cidade',T.LIVE.mode[0]==='chao'&&Math.hypot(F.pos.x-C.x,F.pos.z-C.z)<260,'em '+t.toFixed(0)+' s');
chk('ainda com a bomba',T.BOMB.holder===0&&T.BOMB.state==='carried'); if(!(T.BOMB.holder===0&&T.BOMB.state==='carried')) console.log('   diário:',JSON.stringify((T.LIVE.log||[]).slice(-14)),'bomba',T.BOMB.state,T.BOMB.holder,'vivo',F.alive,'hp',F.hp,'modo',T.LIVE.mode[0]);
for(const g of T.GUARDS){ g.hp=1e9; g.alive=false; g.spawned=false; if(g.g) g.g.visible=false; } // este teste é do caminho da missão; guardas e moradores atirando têm o teste deles (tMor)
const s1=T.LIVE.site; F.dn=F.gu=F.rag=null; F.pos.set(C.x+s1.x,C.y+s1.y+1,C.z+s1.z); F.vel.set(0,0,0); step(10); hold('KeyE',290);
chk('plantou no ponto '+s1.name,T.C4.state==='armed'&&T.LIVE.jour.plantou);
T.C4.t=.3; F.pos.x+=210; step(120);
chk('explodiu e destruiu o ponto',T.LIVE.boom.length===1&&T.R.phase==='play');
chk('ganhou a 2ª bomba',T.BOMB.holder===0&&T.BOMB.state==='carried','holder '+T.BOMB.holder);
const s2=T.LIVE.site; chk('alvo passou para o outro ponto',s2!==s1,s2.name);
if(T.BOMB.holder!==0){ T.BOMB.holder=0; }
F.dn=F.gu=F.rag=null; F.pos.set(C.x+s2.x,C.y+s2.y+1,C.z+s2.z); F.vel.set(0,0,0); F.hp=1e9; step(10); F.hp=1e9; hold('KeyE',290); chk('plantou no 2º ponto',T.C4.state==='armed');
T.C4.t=.3; F.pos.x+=210; step(150);
chk('cidade destruída e round vencido',T.R.phase==='end'&&/CIDADE DESTRU/.test(T.R.reason),T.R.reason);
chk('placar de abates no fim',/Mais abates no round/.test(T.podiumHtml()));
console.log('== MISSÃO POLÍCIA (desarmar)');
T.LIVE.wantRole='assalto'; T.newMatch('D','chao'); key('Enter'); step(10);
const S=T.SITES[0]; T.C4.site=S; T.C4.pos.set(C.x+S.x,C.y+S.y+.45,C.z+S.z); T.C4.on=true; T.C4.state='armed'; T.C4.t=40; T.C4.tMax=50; T.C4.keep=true; T.C4.handled=false; T.C4.prog=0; T.BOMB.state='none'; T.BOMB.holder=-1; if(T.C4.mesh) T.C4.mesh.visible=true;
for(let i=0;i<T.planes.length;i++) if(T.planes[i].team==='A') T.fighters[i].alive&&(T.fighters[i].hp=1e9);
F.pos.set(C.x+S.x+1,C.y+S.y+1,C.z+S.z); F.vel.set(0,0,0); F.hp=1e9; step(5); F.hp=1e9; T.RND.ch=1; hold('KeyE',620); for(let k=0;k<2&&T.R.phase!=='end';k++){ /* granada pode interromper: tenta de novo */ T.C4.t=40; F.pos.set(C.x+S.x+1,C.y+S.y+1,C.z+S.z); F.vel.set(0,0,0); hold('KeyE',620); }
chk('desarmou',T.R.phase==='end'&&/DESARMADA/.test(T.R.reason),T.R.reason);
console.log('\nOK',ok,'· falhas',bad,'· erros de console',errs.length,errs.slice(0,3));
