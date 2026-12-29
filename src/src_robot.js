/* ================= PERSONAGENS 3D DE VERDADE: robozinho animado (modelo RobotExpressive, CC0, de Tomás Laulhé) no lugar do boneco feito de bolinhas =================
   O esqueleto antigo continua por baixo, invisível: é ele que recebe os tiros por parte do corpo, a mira e a física. O modelo só desenha e anima. */
const ROBOT={ready:false,scene:null,clips:{},h:1};
function loadRobot(){ try{ if(!THREE.GLTFLoader||!THREE.SkeletonUtils) return; const bin=window.atob(ROBOT_B64), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
    new THREE.GLTFLoader().parse(u.buffer,'',g=>{ ROBOT.scene=g.scene; g.animations.forEach(a=>{ a.tracks=a.tracks.filter(t=>!/morphTargetInfluences/.test(t.name)); ROBOT.clips[a.name]=a; }); g.scene.traverse(o=>{ if(o.isMesh) o.geometry=smoothGeo(o.geometry,48); }); g.scene.updateMatrixWorld(true); const b=new THREE.Box3().setFromObject(g.scene); ROBOT.h=Math.max(.01,b.max.y-b.min.y); ROBOT.ready=true; },()=>{}); }catch(e){} }
const ROBO_COL={A:[0xa8160f,0x8f8a84],D:[0x0c3ea6,0x868d96],G:[0x0a2460,0x7c848e]}, CIV_COLS=[0x3fb56b,0xf0b429,0x9a6cf0,0x22b8c7,0xf27aa8,0x8cc63f];
// 'Arm.R'/'Hand.R' (e os pares .L) existem no modelo mas são ossos "mortos": não fazem parte do skin e não têm
// nenhum canal de animação em nenhum clipe (Idle/Walking/Running/etc) — ficam sempre parados na pose de descanso.
// A arma estava presa no "Hand.R", por isso ela ficava flutuando parada no ar enquanto o braço de verdade
// (deformado pelos ossos do skin: Shoulder.R → UpperArm.R → LowerArm.R → Palm2.R → dedos) se mexia nas animações.
// Trocamos pro "Palm2.R"/"Palm2.L" (a palma, de onde saem os dedos), que É parte do skin e acompanha o braço real.
// o carregador tira os pontos dos nomes ('UpperArm.R' vira 'UpperArmR'): com ponto nada era encontrado, a arma nunca chegava na mão
const RBP={armL:['ShoulderL_1','ArmL','HandL_1','HandL_2'],armR:['ShoulderR_1','ArmR','HandR_1','HandR_2'],legL:['LegL','LowerLegL_1','FootL_1'],legR:['LegR','LowerLegR_1','FootR_1'],head:['Head_2','Head_3','Head_4']};
const RMG={};
/* cor na malha: peças irmãs do mesmo osso viram uma só por cor de time (menos chamadas de desenho, mesma aparência) */
function paintRobot(m,col,noLegs){ const mats=new Map(), body=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.52,metalness:.05}), eye=new THREE.MeshStandardMaterial({color:0x17191d,roughness:.18,metalness:.35}), sk=body.clone(); eye.name='Black'; body.name=sk.name='Main'; sk.skinning=true; mats.set('b',body); mats.set('s',sk); mats.set('e',eye);
  const grey=new THREE.Color(col[1]).multiplyScalar(.85), C1=new THREE.Color().setHex(col[0]), H=new Map(); mats.C1=C1; m.traverse(o=>{ if(!o.isMesh) return; o.castShadow=!/Foot|Hand|Shoulder/.test(o.name); o.receiveShadow=true; o.frustumCulled=false; if(o.material.name==='Black'){ o.material=eye; o.castShadow=false; return; } let L=H.get(o.parent); if(!L) H.set(o.parent,L=[]); L.push(o); });
  H.forEach(L=>{ const a=L[0], id=a.name+'|'+col.join(); let g=RMG[id]; if(!g){ const gs=L.map(o=>o.geometry.index?o.geometry.toNonIndexed():o.geometry); let n=0; gs.forEach(q=>n+=q.attributes.position.count); g=new THREE.BufferGeometry(); for(const k in gs[0].attributes){ if(k==='uv'||k==='color') continue; const A0=gs[0].attributes[k], z=A0.itemSize, arr=new A0.array.constructor(n*z); let p=0; gs.forEach(q=>{ const at=q.attributes[k]; for(let i=0;i<at.count;i++) for(let c=0;c<z;c++) arr[p++]=c===0?at.getX(i):c===1?at.getY(i):c===2?at.getZ(i):at.getW(i); }); g.setAttribute(k,new THREE.BufferAttribute(arr,z,A0.normalized)); } const c=new Float32Array(n*3); let p=0; L.forEach((o,i)=>{ const q=o.material.name==='Grey'?grey:C1; for(let v=0;v<gs[i].attributes.position.count;v++){ c[p++]=q.r; c[p++]=q.g; c[p++]=q.b; } }); g.setAttribute('color',new THREE.BufferAttribute(c,3)); RMG[id]=g; }
    a.geometry=g; a.material=a.isSkinnedMesh?sk:body; for(let k=1;k<L.length;k++) L[k].parent.remove(L[k]); }); robotJoin(m,col.join()+(noLegs?'n':''),noLegs,mats); return mats; }
/* o robô inteiro numa malha só: cada peça vira pele rígida do seu osso. Eram ~20 chamadas de desenho por robô, agora é 1 (e some quando sai da tela).
   As peças soltas continuam guardadas: se ele perde um membro, elas voltam */
const RONE={};
/* tinta gasta, metal nu, poeira nas pernas e tecido: g=0 robô (aR = posição de descanso + tipo: 0 tinta, 1 metal, 2 preto), g=1 colete e capacete */
function robotWear(m,g){ m.extensions={derivatives:true}; m.customProgramCacheKey=()=>'robo'+g; m.onBeforeCompile=s=>{ s.uniforms.tGr={value:grimeTex()};
  s.vertexShader=(g?'':'attribute vec4 aR; ')+'varying vec4 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vR='+(g?'vec4(position,3.)':'aR')+';');
  s.fragmentShader='uniform sampler2D tGr; varying vec4 vR; float rT(vec3 p,vec3 n){ return texture2D(tGr,p.zy).r*n.x+texture2D(tGr,p.xz).r*n.y+texture2D(tGr,p.xy).r*n.z; }\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
  { vec3 rn=abs(cross(dFdx(vR.xyz),dFdy(vR.xyz)))+1e-12; rn/=rn.x+rn.y+rn.z; float a=rT(vR.xyz*.9,rn), b=rT(vR.xyz*3.1+.37,rn);
    float cl=step(2.5,vR.w), bk=step(1.5,vR.w)*(1.-cl), me=step(.5,vR.w)*(1.-bk)*(1.-cl), pt=1.-cl-bk-me;
    float chip=smoothstep(.715,.745,a*.5+b*.5)*pt, dust=(1.-smoothstep(0.,.62,vR.y))*.55*smoothstep(.5,.72,b);
    diffuseColor.rgb*=mix(.74,1.10,smoothstep(.54,.76,a)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.29,.27),chip); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.155,.105),dust);
    float ro=.52*pt+.40*me+.20*bk+(vR.y<.88?.93:.62)*cl; roughnessFactor=clamp(mix(mix(ro+(b-.66)*.9,.36,chip),.92,dust),.12,1.);
    metalnessFactor=mix(.75*me+.8*chip+.3*bk,0.,dust); }`); }; return m; }
function robotJoin(m,key,noLegs,mats){ m.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(m.matrixWorld).invert(), parts=[], bones=[], invs=[], bi=new Map(), add=(b,im)=>{ let k=bi.get(b); if(k===undefined){ k=bones.length; bi.set(b,k); bones.push(b); invs.push(im?im.clone():new THREE.Matrix4()); } return k; };
  m.traverse(o=>{ if(!o.isMesh) return; if(noLegs){ let q=o, leg=false; while(q&&q!==m){ if(/Leg|Foot/.test(q.name)) leg=true; q=q.parent; } if(leg){ o.visible=false; return; } } parts.push(o); });
  // cada malha com pele tem o seu esqueleto: as matrizes inversas são de cada um, então a chave do osso inclui a malha
  const maps=parts.map(o=>o.isSkinnedMesh?o.skeleton.bones.map((b,i)=>{ const k=bones.length; bones.push(b); invs.push(o.skeleton.boneInverses[i].clone()); return k; }):add(o.parent)); if(bones.length>1000||!parts.length) return;
  let g=RONE[key]; if(!g){ let n=0; const gs=parts.map(o=>{ const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry; n+=q.attributes.position.count; return q; }); const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),I=new Uint16Array(n*4),W=new Float32Array(n*4), RP=new Float32Array(n*4), c1=mats&&mats.C1, rk=1.5/ROBOT.h, v=new V3(), nm=new THREE.Matrix3(), rel=new THREE.Matrix4(); let p=0;
    parts.forEach((o,pi)=>{ const q=gs[pi].attributes, sk=o.isSkinnedMesh; o.updateMatrix(); const M=sk?o.bindMatrix:o.matrix; nm.getNormalMatrix(M); rel.multiplyMatrices(inv,sk?o.matrixWorld:o.parent.matrixWorld); const flip=(rel.determinant()<0)!==(M.determinant()<0), blk=o.material.name==='Black', cnt=q.position.count;
      for(let i=0;i<cnt;i++){ const s=flip?(i%3===1?i+1:i%3===2?i-1:i):i, d=p+i; v.fromBufferAttribute(q.position,s).applyMatrix4(M); P[d*3]=v.x; P[d*3+1]=v.y; P[d*3+2]=v.z; v.fromBufferAttribute(q.normal,s).applyMatrix3(nm).normalize(); N[d*3]=v.x; N[d*3+1]=v.y; N[d*3+2]=v.z; v.set(P[d*3],P[d*3+1],P[d*3+2]).applyMatrix4(rel); RP[d*4]=v.x*rk; RP[d*4+1]=v.y*rk; RP[d*4+2]=v.z*rk; RP[d*4+3]=blk||!q.color?2:c1&&Math.abs(q.color.getX(s)-c1.r)+Math.abs(q.color.getY(s)-c1.g)+Math.abs(q.color.getZ(s)-c1.b)<.02?0:1; if(blk||!q.color){ C[d*3]=C[d*3+1]=C[d*3+2]=.009; } else { C[d*3]=q.color.getX(s); C[d*3+1]=q.color.getY(s); C[d*3+2]=q.color.getZ(s); }
        if(sk){ const a=q.skinIndex, w=q.skinWeight; I[d*4]=maps[pi][a.getX(s)]; I[d*4+1]=maps[pi][a.getY(s)]; I[d*4+2]=maps[pi][a.getZ(s)]; I[d*4+3]=maps[pi][a.getW(s)]; let x=w.getX(s),y=w.getY(s),z=w.getZ(s),u=w.getW(s), t=x+y+z+u||1; W[d*4]=x/t; W[d*4+1]=y/t; W[d*4+2]=z/t; W[d*4+3]=u/t; } else { I[d*4]=maps[pi]; W[d*4]=1; } } p+=cnt; });
    g=RONE[key]=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4)); g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4)); g.setAttribute('aR',new THREE.BufferAttribute(RP,4)); g.boundingSphere=new THREE.Sphere(new V3(0,ROBOT.h*.55,0),ROBOT.h*1.15); g.computeBoundingSphere=()=>{}; }
  const mt=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.52,metalness:.05,skinning:true}); mt.name='Main'; robotWear(mt,0); const s=new THREE.SkinnedMesh(g,mt); s.name='RobotOne'; m.add(s); s.updateMatrixWorld(true); s.bind(new THREE.Skeleton(bones,invs),new THREE.Matrix4()); s.castShadow=s.receiveShadow=true; s.frustumCulled=true; if(mats) mats.set('m',mt); m.userData.one={s,parts}; robotOne(m,true); }
function robotOne(m,on){ const o=m&&m.userData.one; if(!o) return; o.s.visible=on; o.parts.forEach(p=>{ p.visible=!on; }); }
function robotify(F){ if(!ROBOT.ready||!F.j) return false; const g=F.g, j=F.j;
  // tira as malhas do boneco antigo (as juntas continuam) e encolhe o esqueleto para o tamanho do robô
  const strip=o=>{ for(let k=o.children.length-1;k>=0;k--){ const c=o.children[k]; if(c.isMesh) o.remove(c); } };
  [j.hips,j.abd,j.spine,j.neck].forEach(strip); [j.aL,j.aR].forEach(a=>{ strip(a.sh); strip(a.el); strip(a.wr); strip(a.hd); }); [j.lL,j.lR].forEach(l=>{ strip(l.hp); strip(l.kn); strip(l.an); });
  const W=new THREE.Group(); W.scale.setScalar(.82); g.add(W); W.add(j.hips); F.rigW=W;
  if(F.robot&&F.rTeam!==F.team){ const o=F.robot.userData.one; if(F.robot.parent) F.robot.parent.remove(F.robot); if(o) o.s.skeleton.dispose(); F.rmats.forEach(q=>q.dispose()); F.robot=F.ragB=F.legB=null; } // trocou de lado: robô novo na cor nova
  if(!F.robot){ F.rTeam=F.team; const m=THREE.SkeletonUtils.clone(ROBOT.scene); const sc=1.5/ROBOT.h; m.scale.setScalar(sc);
    const mats=paintRobot(m,F.civ||F.mor?[CIV_COLS[(F.name||'x').length%CIV_COLS.length],0xffffff]:F.guard?ROBO_COL.G:(ROBO_COL[F.team]||ROBO_COL.A));
    F.rmats=[...mats.values()]; F.robot=m; F.rmix=new THREE.AnimationMixer(m); F.ract={}; ['Idle','Walking','Running','Jump','Death','Wave','Punch','ThumbsUp','Yes','Dance'].forEach(n=>{ if(ROBOT.clips[n]){ const a=F.rmix.clipAction(ROBOT.clips[n]); F.ract[n]=a; } });
    F.ract.Death&&(F.ract.Death.setLoop(THREE.LoopOnce),F.ract.Death.clampWhenFinished=true); F.ract.Jump&&(F.ract.Jump.setLoop(THREE.LoopOnce),F.ract.Jump.clampWhenFinished=true);
    F.arms=robotArms(m); F.gear=null; if(!F.civ){ F.gear={}; const tm=F.guard?'D':F.team; ['vest','helmet','kit'].forEach(k=>{ const e=robotGearAdd(m,k,tm); if(e){ e.visible=false; e.userData.on=false; e.userData.t=1; F.gear[k]=e; } }); }
    F.rparts={}; m.traverse(o=>{ for(const k in RBP) if(RBP[k].indexOf(o.name)>=0) (F.rparts[k]||(F.rparts[k]=[])).push(o); }); }
  g.add(F.robot); F.robot.visible=true; for(const k in F.rparts) F.rparts[k].forEach(o=>{ o.visible=true; }); robotOne(F.robot,true);
  for(const n in F.ract){ F.ract[n].stop(); } F.rcur=null; robotPlay(F,'Idle',0);
  F.rmats.forEach(q=>{ q.color.setHex(q.name==='Black'?0x17191d:0xffffff); q.emissive.setHex(0); }); F.clothM=F.rmats.slice(); F.robo=true; return true; }
function robotPlay(F,n,fade){ const a=F.ract&&F.ract[n]; if(!a||F.rcur===n) return; const old=F.rcur?F.ract[F.rcur]:null; a.reset(); a.enabled=true; a.setEffectiveWeight(1); a.play(); if(old&&fade) old.crossFadeTo(a,fade,false); else if(old) old.stop(); F.rcur=n; }
function robotTick(F,dt){ if(!F.robo||!F.rmix) return; if(F.clothM[0].emissive.r>0&&!(F.alive&&F.hitGlow>0)) F.clothM.forEach(q=>q.emissive.setHex(0)); if(F.gear){ dressRobot(F); }
  if(!F.alive){ robotPlay(F,'Death',.15); }
  // de wingsuit ou de paraquedas (F.jumping) o personagem de verdade (o esqueleto antigo e invisível) já tem uma
  // pose própria desenhada à mão em jumpPose() — mas isso só move o esqueleto de hit-detection, não o modelo do
  // robô que a câmera vê. Sem esse "else if" aqui, o robô visível ignorava o F.jumping e caía na máquina de
  // estado normal (baseada só em velocidade), que via a velocidade horizontal alta do voo e tocava "Running" —
  // por isso parecia estar "correndo"/"andando" no meio do ar. "Jump" tem fim (clampWhenFinished) então ela
  // simplesmente para numa pose parada de pulo, bem melhor que pernas correndo no ar, mesmo não sendo uma
  // pose de voo "de verdade" (o modelo não tem uma).
  else if(F.brdClip){ robotPlay(F,F.brdClip,.12); const a=F.ract[F.brdClip]; if(a) a.setEffectiveTimeScale(F.brdClip==='Running'?1.25:F.brdClip==='Walking'?1.5:1); }
  else if(F.mvClip){ robotPlay(F,F.mvClip,.1); }
  else if(F.pose){ robotPlay(F,F.pose,.2); }
  else if(F.vt){ robotPlay(F,'Jump',.08); }
  else if(F.jumping){ robotPlay(F,'Jump',.15); }
  else { const spd=Math.hypot(F.vel.x,F.vel.z), air=!F.grounded2&&Math.abs(F.vy)>2;
    if(air) robotPlay(F,'Jump',.12); else if(spd>RUN*(F.deck?.36:.55)){ robotPlay(F,'Running',.18); F.ract.Running&&F.ract.Running.setEffectiveTimeScale(clamp(spd/(RUN*.8),.7,1.6)); }
    else if(spd>1.2){ robotPlay(F,'Walking',.2); F.ract.Walking&&F.ract.Walking.setEffectiveTimeScale(clamp(spd/6,.6,1.5)); } else robotPlay(F,F.planting||F.defusing?'Punch':'Idle',.25);
  }
  F.rmix.update(dt); gearTick(F,dt); /* plantando ou desarmando as mãos estão na bomba: a arma vai para as costas (some), em vez de ficar solta no ar */ if(F.gunG){ const bz=!!(F.planting||F.defusing); if(bz&&F.gunG.visible){ F.gunG.visible=false; F._gh=true; } else if(!bz&&F._gh){ F._gh=false; if(F.alive&&!F.jumping&&!F.car) F.gunG.visible=true; } } if(F.gunG&&F.gunG.visible&&F.arms&&(F.showOff||camera.position.distanceToSquared(F.pos)<48400)) holdGun(F,dt); if(F.vt&&F.arms) vaultArms(F); if(F.jumping&&F.arms&&camera.position.distanceToSquared(F.pos)<48400) jumpArms(F); }
function robotSever(F,part){ if(!F.robo||!F.rparts) return; const L=F.rparts[part.name]; { const one=F.robot.userData.one; if(one&&one.s.visible) robotOne(F.robot,false); } if(L) L.forEach(o=>{ o.visible=false; }); }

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
  const W=new THREE.Group(), m=THREE.SkeletonUtils.clone(ROBOT.scene); m.scale.setScalar(1.62/ROBOT.h); m.rotation.y=Math.PI; paintRobot(m,ROBO_COL[pl.team]||ROBO_COL.A,true); cp.one=!!m.userData.one;
  W.add(m); W.position.set(0,-1.13,.03); cp.group.add(W); cp.robot=W; cp.pilot.push(W); pl.robotPilot=W; robotHelm(W,m,pl.team); cp.headBone=robotBone(m,'Head_1'); if(cp.headBone) cp.headQ=cp.headBone.quaternion.clone();
}
// capacete de voo por cima da cabeça, medido no próprio modelo e preso no osso da cabeça (acompanha quando ele olha para os lados)
function robotHelm(W,m,team){ let head=null; m.traverse(o=>{ if(o.name==='Head') head=o; }); if(!head) return; W.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(W.matrixWorld).invert(), b=new THREE.Box3(), v=new V3(); head.traverse(o=>{ if(!o.isMesh||o.material.name==='Black'||!o.geometry.attributes.position) return; const pa=o.geometry.attributes.position; for(let i=0;i<pa.count;i+=3){ v.fromBufferAttribute(pa,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv); b.expandByPoint(v); } });
  if(b.isEmpty()) return; const c=b.getCenter(new V3()), s=b.getSize(new V3()); PCAPM=PCAPM||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.1}); const h=new THREE.Mesh(pilotGear(team),PCAPM); h.scale.set(s.x*.545,s.y*.70,s.z*.60); h.position.set(c.x,c.y+s.y*.10,c.z); h.castShadow=true; W.add(h); W.updateMatrixWorld(true); const hb=robotBone(m,'Head_1'); if(hb) hb.attach(h); }
loadRobot();
