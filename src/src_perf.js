/* ================= MEDIDOR DE DESEMPENHO (F3), AQUECIMENTO DA PLACA E PAINEL DE MISSÃO DA OPERAÇÃO APAGÃO ================= */
const PERF={on:false,el:null,L:[],t:0,last:0,c:0,tri:0,warm:-1};
addEventListener('keydown',e=>{ if(e.code!=='F3') return; e.preventDefault(); PERF.on=!PERF.on; PERF.L.length=0; PERF.last=0; try{ renderer.info.autoReset=!PERF.on; }catch(x){} if(PERF.el) PERF.el.style.display=PERF.on?'block':'none'; });
function perfHud(){ if(!PERF.on) return; const now=performance.now(); if(PERF.last) PERF.L.push(now-PERF.last); PERF.last=now; const ri=renderer.info.render; PERF.c=ri.calls; PERF.tri=ri.triangles; renderer.info.reset(); if(now<PERF.t) return; PERF.t=now+500;
  if(!PERF.el){ const el=PERF.el=document.createElement('div'); el.style.cssText='position:fixed;left:14px;bottom:8px;z-index:50;font:700 12px ui-monospace,Menlo,Consolas,monospace;color:#d8ffe0;background:rgba(0,0,0,.6);border-radius:6px;padding:5px 9px;pointer-events:none;white-space:pre'; document.body.appendChild(el); }
  const L=PERF.L.slice().sort((a,b)=>a-b); PERF.L.length=0; if(!L.length) return; let s=0; for(const v of L) s+=v; const avg=s/L.length, mx=L[L.length-1]; let g=0; try{ g=gpuMs()||0; }catch(x){}
  PERF.el.textContent=Math.round(1000/avg)+' FPS · quadro '+avg.toFixed(1)+' ms (pior '+mx.toFixed(0)+') · placa '+g.toFixed(1)+' ms\nqualidade '+(DQ.lv||0)+'/6 · nitidez '+(DQ.pr||0).toFixed(2)+' · mata '+VGEO+' · '+PERF.c+' chamadas · '+(PERF.tri/1e6).toFixed(2)+' M triângulos · F3 fecha'; }
{ const u0=updateCamera; updateCamera=function(dt){ u0.apply(this,arguments); perfHud(); }; }
/* aquecimento: no começo da partida, uma explosão muda e escondida no mar faz a placa preparar de uma vez os efeitos que só nasciam na primeira explosão (era uma travada) */
{ const s0=startRound; startRound=function(){ const r=s0.apply(this,arguments); if(R.stage==='live'&&PERF.warm!==R.partida+'_'+R.round&&R.round<=1){ PERF.warm=R.partida+'_'+R.round; const m=muted, sh=shake; muted=true; try{ explode(new V3(2700,-500,-400),1); }catch(e){} muted=m; shake=sh; try{ flash.intensity=0; if(renderer.compile) renderer.compile(scene,camera); }catch(e){} } return r; }; }
/* painel de missão: o que fazer agora, com distância, e como se ganha */
{ const l0=liveSteps; liveSteps=function(){ if(typeof apgLive!=='function'||!apgLive()) return l0(); let el=document.getElementById('lvsteps'); if(!el){ el=document.createElement('div'); el.id='lvsteps'; el.style.cssText='position:fixed;right:14px;top:200px;z-index:5;font:600 11.5px system-ui,sans-serif;color:#e9eef5;background:rgba(8,12,20,.55);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:8px 12px;line-height:1.7;pointer-events:none;max-width:250px'; document.body.appendChild(el); }
    const m=LIVE.mode[0]; if(R.stage!=='live'||R.phase!=='play'||LIVE.auto||LIVE.board||LIVE.panel||m==='morto'){ el.style.display='none'; return; }
    const T=player.team==='A', L=armedS(), me=BOMB.state==='carried'&&BOMB.holder===0, off=m!=='navio'&&!(m==='aviao'&&GSTATES[player.landState]), done=LIVE.boom.length, ref=personAlive(0)?bodyOf(0).pos:camera.position, D=(x,z)=>Math.round(Math.hypot(x-ref.x,z-ref.z)/10)*10, nm=s=>s.key==='praia'?'PRAIA':'ALTO'; let st, cur, win;
    if(T){ const got=BOMB.state!=='base'||L.length>0||done>0, pl=L.length>0||done>0, fr=APGS.filter(s=>!siteDone(s)&&!L.some(q=>q.site===s));
      st=[['Decole do porta-aviões',off],['Vá até a BASE AÉREA'+(got?'':' · '+D(BASEA.x,BASEA.z)+' m'),got||D(BASEA.x,BASEA.z)<150],['Roube uma bomba: é só chegar perto dela',got],[me?'Leve a bomba à PRAIA (usina) ou ao ALTO (radar)'+(fr.length?' · '+fr.map(s=>{ const p=sitePos(s); return nm(s)+' '+D(p.x,p.z)+' m'; }).join(' · '):''):'Leve ou escolte a bomba até uma cidade',pl],['Plante no círculo amarelo: segure E',pl],[fr.length&&BOMB.state==='base'?'Defenda a bomba (3 min) ou busque outra para '+(fr[0]?'a outra cidade':''):'Defenda a bomba até explodir',false]]; cur=st.findIndex(x=>!x[1]); win='Vitória: explodir as duas cidades ou eliminar a polícia'; }
    else { const a=L.length>0, out=BOMB.state==='carried'||BOMB.state==='dropped'; st=[['Decole do porta-aviões',off],['Defenda as bombas na BASE AÉREA · '+D(BASEA.x,BASEA.z)+' m',false],['Bomba fora da base: derrube quem leva',false],[a?'Desarme na '+nm(L[0].site)+': segure E na bomba · '+D(L[0].pos.x,L[0].pos.z)+' m':'Bomba armada: desarme (segure E)',false]]; cur=!off?0:a?3:out?2:1; win='Vitória: salvar uma cidade até o tempo acabar ou eliminar os invasores'; }
    if(cur<0) cur=st.length-1; const html='<div style="color:#ffc83a;font-size:11px;margin-bottom:2px">MISSÃO · '+(T?'INVASORES':'POLÍCIA')+'</div>'+st.map((x,k)=>{ const ok=T?x[1]:(k===0&&off); return '<div style="opacity:'+(k===cur?'1':ok?'.45':'.62')+';'+(k===cur?'color:#fff;font-weight:800':'')+'">'+(k===cur?'▸ ':ok?'✓ ':'· ')+x[0]+'</div>'; }).join('')+'<div style="margin-top:4px;padding-top:4px;border-top:1px solid rgba(255,255,255,.14);font-size:10.5px;opacity:.75">'+win+'</div>';
    if(el._h!==html){ el._h=html; el.innerHTML=html; } el.style.display='block'; }; }


/* ---------- menos conta de matriz por quadro ----------
   Cada robô tem ~125 objetos (ossos + peças soltas guardadas para quando perde um membro). O three refaz a matriz de todos, todo quadro.
   · as peças soltas, escondidas enquanto o robô está inteiro, saem da árvore e voltam quando ele perde um membro;
   · boneco invisível (reserva, morador que entrou em casa) não é recalculado;
   · boneco longe da câmera é recalculado um quadro em cada três. */
const MXS={t:0,P:THREE.Object3D.prototype.updateMatrixWorld,far:0,det:0};
scene.updateMatrixWorld=function(force){ MXS.inR=true; try{ MXS.P.call(this,force); } finally { MXS.inR=false; } }; /* só a passada do desenho pula; chamada direta do jogo sempre calcula */
function mxGroup(force){ if(MXS.inR){ if(!this.visible) return; const f=this.userData.mxF; if(f&&f.mxFar&&(frameId+f.mxK)%3) return; } MXS.P.call(this,force); }
function mxTick(){ if(frameId<MXS.t) return; MXS.t=frameId+20; let k=0, far=0, det=0; const me=fighters[0], L=[fighters,GUARDS,civs,typeof MOR!=='undefined'?MOR.L:[],typeof CVR!=='undefined'?CVR.in:[]];
  for(const A of L) for(const f of A){ const g=f.g; if(!g) continue; k++; if(g.updateMatrixWorld!==mxGroup){ g.updateMatrixWorld=mxGroup; g.userData.mxF=f; f.mxK=k; } f.mxFar=f!==me&&f.alive!==false&&!f.jumping&&g.position.distanceToSquared(camera.position)>330*330; if(f.mxFar) far++;
    const o=f.robot&&f.robot.userData.one; if(o&&o.s.visible&&!o.det){ o.det=[]; for(const p of o.parts){ if(p.parent&&!p.children.length&&!p.visible){ o.det.push([p,p.parent]); p.parent.remove(p); } } } if(o&&o.det) det+=o.det.length; } MXS.far=far; MXS.det=det; }
{ const r0=robotOne; robotOne=function(m,on){ const o=m&&m.userData.one; if(o&&o.det&&!on){ for(const q of o.det) q[1].add(q[0]); o.det=null; r0(m,on); m.updateMatrixWorld(true); return; } r0(m,on); };
  const u1=updateCamera; updateCamera=function(dt){ u1.apply(this,arguments); try{ mxTick(); }catch(e){ if(!MXS.err){ MXS.err=1; console.error('matrizes',e); } } }; }

/* ---------- malhas instanciadas que dividem material: se uma ganha cor por cópia, todas precisam ter ----------
   O three r128 compila o material "com cor por cópia" e depois tenta ler essa cor em TODAS as malhas que usam o mesmo material.
   A que não tinha derrubava o desenho do quadro inteiro (tela congelada / objetos sumindo) — acontecia ao pintar um caixote, banco etc. */
{ const P=THREE.InstancedMesh.prototype, s0=P.setColorAt;
  const fill=m=>{ const a=new Float32Array(m.instanceMatrix.count*3).fill(1); m.instanceColor=new THREE.InstancedBufferAttribute(a,3); };
  P.setColorAt=function(i,c){ if(this.instanceColor===null){ const mt=this.material; if(mt&&!Array.isArray(mt)){ mt.userData.icor=true; } fill(this); } return s0.call(this,i,c); };
  P.onBeforeRender=function(r,s,c,g,m){ if(this.instanceColor===null&&m&&m.userData&&m.userData.icor) fill(this); }; }

/* ---------- o que mora pendurado na casa cai junto com ela ----------
   Mastro de antena, cartaz de parede, letreiro fundido em malha da cidade… nada disso faz parte do lote da casa,
   então ficava parado no ar depois do desabamento. Aqui cada casa ganha a lista dos triângulos "de fora" que
   estão dentro da coluna dela; quando a casa morre eles somem, quando a rodada recomeça eles voltam. */
const HEX={done:false,L:[],t:0};
function houseExtras(){ HEX.done=true; HEX.L.length=0; const hs=new Set(city.houses.map(h=>h.g)), M=[]; const take=o=>{ if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.userData.lote||!o.visible||!o.geometry||!o.geometry.attributes.position) return; const P=o.geometry.attributes.position; if(P.data||P.count>70000||P.count<3) return; M.push(o); };
  for(const R0 of [scene,city.g,city.g2]){ if(!R0) continue; for(const o of R0.children){ if(hs.has(o)||o===city.g||o===city.g2) continue; if(o.isMesh) take(o); else if(o.isGroup&&(R0!==scene)&&o.children.length<=14&&!o.userData.roof&&o.position.lengthSq()<1e-6) o.children.forEach(take); } }
  const H=city.houses.filter(h=>h.hx&&h.segs&&h.segs.length&&h!==USINA.h&&h!==RADAR.h).map(h=>{ const cx=CITY.x+h.x, cz=CITY.z+h.z, y0=ZY(cx); return {h,cx,cz,hx:h.hx+.9,hz:h.hz+.9,lo:y0+2.5,hi:y0+(h.h||9)+26,ext:[]}; });
  const v=new THREE.Vector3(); for(const o of M){ o.updateMatrixWorld(true); const g=o.geometry, P=g.attributes.position, a=P.array, n=P.count, W=new Float32Array(n*3), own=new Int16Array(n).fill(-1); let any=false;
    for(let i=0;i<n;i++){ v.set(a[i*3],a[i*3+1],a[i*3+2]).applyMatrix4(o.matrixWorld); W[i*3]=v.x; W[i*3+1]=v.y; W[i*3+2]=v.z; for(let k=0;k<H.length;k++){ const q=H[k]; if(Math.abs(v.x-q.cx)<q.hx&&Math.abs(v.z-q.cz)<q.hz&&v.y>q.lo&&v.y<q.hi){ own[i]=k; any=true; break; } } }
    if(!any) continue; const ix=g.index?g.index.array:null, nt=(ix?ix.length:n)/3, bad=new Uint8Array(n);
    for(let t=0;t<nt;t++){ const i0=ix?ix[t*3]:t*3, i1=ix?ix[t*3+1]:t*3+1, i2=ix?ix[t*3+2]:t*3+2; if(own[i0]<0||own[i0]!==own[i1]||own[i0]!==own[i2]){ if(ix){ bad[i0]=bad[i1]=bad[i2]=1; } else { own[i0]=own[i1]=own[i2]=-1; } } }
    const by=new Map(); for(let i=0;i<n;i++){ if(own[i]<0||bad[i]) continue; let L=by.get(own[i]); if(!L) by.set(own[i],L=[]); L.push(i); }
    by.forEach((L,k)=>{ if(L.length<3) return; const src=new Float32Array(L.length*3); L.forEach((i,j)=>{ src[j*3]=a[i*3]; src[j*3+1]=a[i*3+1]; src[j*3+2]=a[i*3+2]; }); H[k].ext.push({P,idx:Uint32Array.from(L),src}); }); }
  for(const q of H) if(q.ext.length){ q.h.ext=q.ext; q.h.extOff=false; HEX.L.push(q.h); } }
function houseExtraSet(h,off){ h.extOff=off; for(const e of h.ext){ const a=e.P.array; for(let j=0;j<e.idx.length;j++){ const i=e.idx[j]*3; if(off){ a[i]=a[i+1]=a[i+2]=0; } else { a[i]=e.src[j*3]; a[i+1]=e.src[j*3+1]; a[i+2]=e.src[j*3+2]; } } e.P.updateRange.offset=0; e.P.updateRange.count=-1; e.P.needsUpdate=true; } }
function houseExtraTick(dt){ if(!LIVE.merged) return; if(!HEX.done){ try{ houseExtras(); }catch(e){ console.error('extras',e); HEX.done=true; } } HEX.t-=dt; if(HEX.t>0) return; HEX.t=.2; for(const h of HEX.L){ const off=!h.alive; if(h.extOff!==off) houseExtraSet(h,off); } }
{ const p0=physTick; physTick=function(dt){ p0(dt); houseExtraTick(dt>0?dt:.016); }; }

/* ---------- boneco arremessado tem limite: explosões em sequência somavam empurrões e o corpo saía a 80 m/s (voava o mapa) ---------- */
{ const k0=knock; knock=function(f,vx,vy,vz,by,T,dmg){ const hv=Math.hypot(vx,vz); if(hv>24){ vx*=24/hv; vz*=24/hv; } if(vy>14) vy=14; const r=k0(f,vx,vy,vz,by,T,dmg); const b=f&&f.rag&&f.rag.b; if(b&&b.v){ const s=b.v.length(); if(s>27) b.v.multiplyScalar(27/s); } return r; }; }
/* ---------- motorista cabe no jipe: sentado ele encolhe um pouco (antes a cabeça passava muito do para-brisa) ---------- */
{ const i0=carIn; carIn=function(f,b){ const r=i0(f,b); if(r&&f.g&&!f.sc0){ f.sc0=f.g.scale.x; f.g.scale.setScalar(f.sc0*.8); } return r; };
  const o0=carOut; carOut=function(f,fly){ o0(f,fly); if(f&&f.sc0&&!f.car){ f.g.scale.setScalar(f.sc0); f.sc0=0; } };
  const l0=liveUpdate; liveUpdate=function(dt){ l0(dt); for(const f of fighters) if(f.sc0&&!f.car&&f.g){ f.g.scale.setScalar(f.sc0); f.sc0=0; } }; }

/* carro longe troca para a malha de menos triângulos: o jipe de perto tem 3.756 triângulos e some em poucos pixels a 150 m.
   É a maior malha da cena (44 cópias, com sombra) e não tinha nível de distância nenhum */
const CLOD={t:0,lim:150};
function carLodTick(){ if(!DYS.carL||!DYN.length) return; let ch=false; const z=Math.tan(camera.fov*Math.PI/360)/.70, c=camera.position, L=CLOD.lim;
  for(const b of DYN){ if(!b.car) continue; const d=Math.sqrt((b.p.x-c.x)**2+(b.p.y-c.y)**2+(b.p.z-c.z)**2)*z, lo=d>L*(b.lo?.94:1.06);
    if(lo!==!!b.lo){ b.lo=lo; ch=true; } } if(ch) carSlots(); }
{ const n0=nightTick; nightTick=function(dt){ n0(dt); if(R.stage==='live'){ CLOD.t-=dt; if(CLOD.t<=0){ CLOD.t=.1; try{ carLodTick(); }catch(e){ if(!CLOD.err){ CLOD.err=1; console.error('nível do carro',e); } } } } }; }

/* nível de distância do mobiliário de rua, junto do dos carros */
{ const n1=nightTick; nightTick=function(dt){ n1(dt); if(R.stage==='live'&&typeof kitLodTick==='function'){ try{ kitLodTick(); }catch(e){ if(!CLOD.kerr){ CLOD.kerr=1; console.error('nível do kit',e); } } } }; }
