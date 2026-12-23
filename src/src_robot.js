/* ================= PERSONAGENS 3D DE VERDADE: robozinho animado (modelo RobotExpressive, CC0, de Tomás Laulhé) no lugar do boneco feito de bolinhas =================
   O esqueleto antigo continua por baixo, invisível: é ele que recebe os tiros por parte do corpo, a mira e a física. O modelo só desenha e anima. */
const ROBOT={ready:false,scene:null,clips:{},h:1};
function loadRobot(){ try{ if(!THREE.GLTFLoader||!THREE.SkeletonUtils) return; const bin=window.atob(ROBOT_B64), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
    new THREE.GLTFLoader().parse(u.buffer,'',g=>{ ROBOT.scene=g.scene; g.animations.forEach(a=>{ ROBOT.clips[a.name]=a; }); g.scene.updateMatrixWorld(true); const b=new THREE.Box3().setFromObject(g.scene); ROBOT.h=Math.max(.01,b.max.y-b.min.y); ROBOT.ready=true; },()=>{}); }catch(e){} }
const ROBO_COL={A:[0xe2463a,0xffd7c4],D:[0x2f7de1,0xd6e6ff],G:[0x24448f,0xd8e0f2]}, CIV_COLS=[0x3fb56b,0xf0b429,0x9a6cf0,0x22b8c7,0xf27aa8,0x8cc63f];
// 'Arm.R'/'Hand.R' (e os pares .L) existem no modelo mas são ossos "mortos": não fazem parte do skin e não têm
// nenhum canal de animação em nenhum clipe (Idle/Walking/Running/etc) — ficam sempre parados na pose de descanso.
// A arma estava presa no "Hand.R", por isso ela ficava flutuando parada no ar enquanto o braço de verdade
// (deformado pelos ossos do skin: Shoulder.R → UpperArm.R → LowerArm.R → Palm2.R → dedos) se mexia nas animações.
// Trocamos pro "Palm2.R"/"Palm2.L" (a palma, de onde saem os dedos), que É parte do skin e acompanha o braço real.
const RBP={armL:['Shoulder.L','UpperArm.L','Palm2.L'],armR:['Shoulder.R','UpperArm.R','Palm2.R'],legL:['Leg.L','LowerLeg.L','Foot.L'],legR:['Leg.R','LowerLeg.R','Foot.R'],head:['Head']};
function robotify(F){ if(!ROBOT.ready||!F.j) return false; const g=F.g, j=F.j;
  // tira as malhas do boneco antigo (as juntas continuam) e encolhe o esqueleto para o tamanho do robô
  const strip=o=>{ for(let k=o.children.length-1;k>=0;k--){ const c=o.children[k]; if(c.isMesh) o.remove(c); } };
  [j.hips,j.abd,j.spine,j.neck].forEach(strip); [j.aL,j.aR].forEach(a=>{ strip(a.sh); strip(a.el); strip(a.wr); strip(a.hd); }); [j.lL,j.lR].forEach(l=>{ strip(l.hp); strip(l.kn); strip(l.an); });
  const W=new THREE.Group(); W.scale.setScalar(.82); g.add(W); W.add(j.hips); F.rigW=W;
  if(!F.robot){ const m=THREE.SkeletonUtils.clone(ROBOT.scene); const sc=1.5/ROBOT.h; m.scale.setScalar(sc);
    const col=F.civ?[CIV_COLS[(F.name||'x').length%CIV_COLS.length],0xffffff]:F.guard?ROBO_COL.G:(ROBO_COL[F.team]||ROBO_COL.A); const mats=new Map();
    m.traverse(o=>{ if(!o.isMesh) return; o.castShadow=true; o.receiveShadow=true; o.frustumCulled=false; const src=o.material; let c=mats.get(src); if(!c){ c=src.clone(); if(src.name==='Main') c.color.setHex(col[0]); else if(src.name==='Grey') c.color.setHex(col[1]).multiplyScalar(.85); c.roughness=.45; c.metalness=src.name==='Black'?.2:.1; mats.set(src,c); } o.material=c; });
    F.rmats=[...mats.values()]; F.robot=m; F.rmix=new THREE.AnimationMixer(m); F.ract={}; ['Idle','Walking','Running','Jump','Death','Wave','Punch'].forEach(n=>{ if(ROBOT.clips[n]){ const a=F.rmix.clipAction(ROBOT.clips[n]); F.ract[n]=a; } });
    F.ract.Death&&(F.ract.Death.setLoop(THREE.LoopOnce),F.ract.Death.clampWhenFinished=true); F.ract.Jump&&(F.ract.Jump.setLoop(THREE.LoopOnce),F.ract.Jump.clampWhenFinished=true);
    F.rparts={}; m.traverse(o=>{ for(const k in RBP) if(RBP[k].indexOf(o.name)>=0) (F.rparts[k]||(F.rparts[k]=[])).push(o); }); }
  g.add(F.robot); F.robot.visible=true; for(const k in F.rparts) F.rparts[k].forEach(o=>{ o.visible=true; });
  for(const n in F.ract){ F.ract[n].stop(); } F.rcur=null; robotPlay(F,'Idle',0);
  F.clothM=F.rmats.slice(); F.robo=true; return true; }
function robotPlay(F,n,fade){ const a=F.ract&&F.ract[n]; if(!a||F.rcur===n) return; const old=F.rcur?F.ract[F.rcur]:null; a.reset(); a.enabled=true; a.setEffectiveWeight(1); a.play(); if(old&&fade) old.crossFadeTo(a,fade,false); else if(old) old.stop(); F.rcur=n; }
function robotTick(F,dt){ if(!F.robo||!F.rmix) return;
  if(!F.alive){ robotPlay(F,'Death',.15); }
  // de wingsuit ou de paraquedas (F.jumping) o personagem de verdade (o esqueleto antigo e invisível) já tem uma
  // pose própria desenhada à mão em jumpPose() — mas isso só move o esqueleto de hit-detection, não o modelo do
  // robô que a câmera vê. Sem esse "else if" aqui, o robô visível ignorava o F.jumping e caía na máquina de
  // estado normal (baseada só em velocidade), que via a velocidade horizontal alta do voo e tocava "Running" —
  // por isso parecia estar "correndo"/"andando" no meio do ar. "Jump" tem fim (clampWhenFinished) então ela
  // simplesmente para numa pose parada de pulo, bem melhor que pernas correndo no ar, mesmo não sendo uma
  // pose de voo "de verdade" (o modelo não tem uma).
  else if(F.jumping){ robotPlay(F,'Jump',.15); }
  else { const spd=Math.hypot(F.vel.x,F.vel.z), air=!F.grounded2&&Math.abs(F.vy)>2;
    if(air) robotPlay(F,'Jump',.12); else if(spd>RUN*.55){ robotPlay(F,'Running',.18); F.ract.Running&&F.ract.Running.setEffectiveTimeScale(clamp(spd/(RUN*.8),.7,1.6)); }
    else if(spd>1.2){ robotPlay(F,'Walking',.2); F.ract.Walking&&F.ract.Walking.setEffectiveTimeScale(clamp(spd/6,.6,1.5)); } else robotPlay(F,F.planting||F.defusing?'Punch':'Idle',.25);
  }
  F.rmix.update(dt); }
function robotSever(F,part){ if(!F.robo||!F.rparts) return; const L=F.rparts[part.name]; if(L) L.forEach(o=>{ o.visible=false; }); }

// piloto do avião = o MESMO robô que anda a pé. O avião é remontado a cada decolagem, então conferimos se o robô está
// na cabine ATUAL (antes ele ficava preso na cabine velha e sumia).
let PCAP=null;
function pilotGear(team){ if(!PCAP) PCAP={}; if(PCAP[team]) return PCAP[team]; const L=[], c=team==='A'?0xf0e4cc:0xf4f1ea, st=team==='A'?0xb7271f:0xe07a1f, K=0x1c1e21;
  const S=(r,sx,sy,sz,x,y,z,h,a,b)=>L.push(vpaint(new THREE.SphereGeometry(r,26,16,0,Math.PI*2,a||0,b||Math.PI).scale(sx,sy,sz).translate(x,y,z),h));
  S(1,1,1,1,0,0,0,c,0,Math.PI*.56); S(1.02,.26,1.005,1.005,0,0,0,st,0,Math.PI*.54);
  L.push(vpaint(new THREE.TorusGeometry(.985,.055,8,30).rotateX(Math.PI/2).translate(0,-.17,0),K)); [-1,1].forEach(s=>{ L.push(vcyl(.30,.34,.20,18,'x',s*.98,-.16,0,K),vcyl(.17,.17,.26,14,'x',s*1.0,-.16,0,st)); L.push(vpaint(new THREE.TorusGeometry(.26,.075,8,22).translate(s*.31,.40,-.86).rotateX(.10),K),vpaint(new THREE.SphereGeometry(.25,16,10).scale(1,1,.45).translate(s*.31,.40,-.86).rotateX(.10),0x58c4e8)); });
  L.push(vbox(.2,.1,.12,0,.40,-.95,K)); return PCAP[team]=vmerge(L); }
let PCAPM=null;
function planeRobotPilot(pl){
  if(!ROBOT.ready||!pl.parts||!pl.parts.cockpit) return; const cp=pl.parts.cockpit; if(cp.robot) return;
  const W=new THREE.Group(), m=THREE.SkeletonUtils.clone(ROBOT.scene); m.scale.setScalar(1.62/ROBOT.h); m.rotation.y=Math.PI;
  const col=ROBO_COL[pl.team]||ROBO_COL.A, seen=new Map(); let head=null;
  m.traverse(o=>{ if(o.name==='Head') head=o; if(!o.isMesh) return; o.castShadow=true; o.frustumCulled=false; const src=o.material; let c=seen.get(src); if(!c){ c=src.clone(); if(src.name==='Main') c.color.setHex(col[0]); else if(src.name==='Grey') c.color.setHex(col[1]).multiplyScalar(.85); c.roughness=.45; c.metalness=src.name==='Black'?.2:.1; seen.set(src,c);} o.material=c; });
  W.add(m); W.position.set(0,-1.13,.03); cp.group.add(W); cp.robot=W; cp.pilot.push(W); pl.robotPilot=W;
  // capacete de voo por cima da cabeça, medido no próprio modelo
  W.updateMatrixWorld(true); if(head){ const inv=new THREE.Matrix4().copy(W.matrixWorld).invert(), b=new THREE.Box3(), v=new V3(); head.traverse(o=>{ if(!o.isMesh||!o.geometry.attributes.position) return; const pa=o.geometry.attributes.position; for(let i=0;i<pa.count;i+=3){ v.fromBufferAttribute(pa,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); b.expandByPoint(v); } });
    if(!b.isEmpty()){ const c=b.getCenter(new V3()), s=b.getSize(new V3()); PCAPM=PCAPM||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.1}); const h=new THREE.Mesh(pilotGear(pl.team),PCAPM); h.scale.set(s.x*.545,s.y*.70,s.z*.60); h.position.set(c.x,c.y+s.y*.10,c.z); h.castShadow=true; W.add(h); cp.headBox=[c,s]; } }
}
loadRobot();
