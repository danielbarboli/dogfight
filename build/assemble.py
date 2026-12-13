import re, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
D=ROOT+'src/'
OUT_HTML=ROOT+'index.html'
OUT_JS=ROOT+'tests/game.js'
old=open(D+'index_v7src.html',encoding='utf8').read()
def between(a,b,inc_b=False):
    i=old.index(a); j=old.index(b,i+len(a)); return old[i:(j+len(b)) if inc_b else j]
partB=between("(function(){\n'use strict';","/* ================= ilhas e nuvens")
clouds=between("(function(){\n  const r=mulberry(99)","/* ================= partículas")
partC=between("/* ================= partículas","/* ================= armas e entidades")
seg6=between("/* ================= armas e entidades","/* ================= objetivo")
seg8=between("/* ================= efeitos ================= */","/* ================= IA")
def rep(s,a,b,cnt=1):
    assert s.count(a)==cnt,(s.count(a),a[:90]); return s.replace(a,b)
partC=rep(partC,"function flat(pts,th){\n  const s=new THREE.Shape(); pts.forEach((p,i)=>{ if(i) s.lineTo(p[0],p[1]); else s.moveTo(p[0],p[1]); });\n  const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:false}); g.rotateX(Math.PI/2); return g;\n}",
"function flat(pts,th,bev){\n  const s=new THREE.Shape(); pts.forEach((p,i)=>{ if(i) s.lineTo(p[0],p[1]); else s.moveTo(p[0],p[1]); });\n  const g=new THREE.ExtrudeGeometry(s,bev?{depth:th,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:2}:{depth:th,bevelEnabled:false}); g.rotateX(Math.PI/2); g.translate(0,bev?bev:0,0); return g;\n}\nfunction ellPts(side,x0,x1,zl,zt,from){ const L=[],T=[],n=16; for(let k=0;k<=n;k++){ const x=x0+(x1-x0)*k/n; if(x<from-1e-6) continue; const t=(x-x0)/(x1-x0), e=Math.sqrt(Math.max(0,1-Math.pow(t,2.2))), c=(zl+zt)/2; L.push([side*x,c+(zl-c)*Math.max(e,.3)]); T.push([side*x,c+(zt-c)*Math.max(e,.3)]); } return L.concat(T.reverse()); }")
partC=rep(partC,"G.body=new THREE.LatheGeometry(prof,24)","G.body=new THREE.LatheGeometry(prof,40).rotateX(-Math.PI/2); G.band=new THREE.CylinderGeometry(.625,.6,.34,40,1,true)")
partC=rep(partC,"add(p,G.torusT,METAL,{noDark:true,metalness:.65},0,0,2.85);","add(p,G.torusT,METAL,{noDark:true,metalness:.65},0,0,2.85); add(p,G.band,cols.accent,{metalness:.35,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1},0,0,1.45);")
partC=rep(partC,"G.wingR=flat([[.6,-1.15],[5.4,-.55],[5.4,.35],[.6,.75]],.16);","G.wingR=flat(ellPts(1,.6,5.6,-1.15,.75,.6),.14);")
partC=rep(partC,"G.wingL=flat([[-.6,-1.15],[-5.4,-.55],[-5.4,.35],[-.6,.75]],.16);","G.wingL=flat(ellPts(-1,.6,5.6,-1.15,.75,.6),.14);")
partC=rep(partC,"G.tipR=flat([[4.2,-.7],[5.4,-.55],[5.4,.35],[4.2,.45]],.18);","G.tipR=flat(ellPts(1,.6,5.6,-1.15,.75,4.3),.16);")
partC=rep(partC,"G.tipL=flat([[-4.2,-.7],[-5.4,-.55],[-5.4,.35],[-4.2,.45]],.18);","G.tipL=flat(ellPts(-1,.6,5.6,-1.15,.75,4.3),.16);")
partC=rep(partC,"G.stabR=flat([[.3,2.9],[2.1,3.25],[2.1,3.85],[.3,3.95]],.1);","G.stabR=flat(ellPts(1,.3,2.25,2.9,3.95,.3),.09);")
partC=rep(partC,"G.stabL=flat([[-.3,2.9],[-2.1,3.25],[-2.1,3.85],[-.3,3.95]],.1);","G.stabL=flat(ellPts(-1,.3,2.25,2.9,3.95,.3),.09);\n  G.nav=new THREE.SphereGeometry(.1,8,6); G.hoop=new THREE.TorusGeometry(1,.04,6,24,Math.PI); G.spine=new THREE.BoxGeometry(.06,.06,2.3); G.mast=new THREE.CylinderGeometry(.025,.04,.7,5);")
partC=rep(partC,"add(p,G.head,0xd9a273,{noDark:true,roughness:.8,metalness:0},0,.62,-.15); add(p,G.helmet,0x5a3a22,{noDark:true,roughness:.8,metalness:0},0,.66,-.15);","p.pilot=[add(p,G.head,0xd9a273,{noDark:true,roughness:.8,metalness:0},0,.62,-.15),add(p,G.helmet,0x5a3a22,{noDark:true,roughness:.8,metalness:0},0,.66,-.15)];")
partC=rep(partC,"cn.scale.set(.58,.5,1.25);","cn.scale.set(.58,.5,1.25); [[.45,.92],[-.3,.97],[-.95,.62]].forEach(hz=>{ const hp=add(p,G.hoop,0x24272b,{noDark:true,metalness:.6,roughness:.4},0,.74,-.3+hz[0]); hp.scale.set(.6*hz[1],.52*hz[1],1); }); add(p,G.spine,0x24272b,{noDark:true,metalness:.6},0,1.24,-.3);")
partC=rep(partC,"p.subs={tip:tipM,barrel:","add(p,G.nav,0xff2a2a,{noDark:true,emissive:0xff2020,emissiveIntensity:2.5},-5.55,-.12,-.2); p.subs={tip:tipM,barrel:")
partC=rep(partC,"p.subs={tip:tipM2,barrel:","add(p,G.nav,0x2aff5a,{noDark:true,emissive:0x20ff50,emissiveIntensity:2.5},5.55,-.12,-.2); p.subs={tip:tipM2,barrel:")
partC=rep(partC,"stump('wingL',","add(p,G.mast,0x24272b,{noDark:true,metalness:.6},0,.95,1.1); stump('wingL',")
partC=rep(partC,"p.subs.stacks.push(add(p,G.stack,0x2a2d31,{noDark:true,metalness:.75},-1.02,-.15,-3.3+i*.4)); p.subs.stacks.push(add(p,G.stack,0x2a2d31,{noDark:true,metalness:.75},1.02,-.15,-3.3+i*.4));","p.subs.stacks.push(add(p,G.stack,0x2a2d31,{noDark:true,metalness:.75,emissive:0xff5010,emissiveIntensity:.45},-1.02,-.15,-3.3+i*.4)); p.subs.stacks.push(add(p,G.stack,0x2a2d31,{noDark:true,metalness:.75,emissive:0xff5010,emissiveIntensity:.45},1.02,-.15,-3.3+i*.4));")
partB=partB.replace('const TILE=70, WSIZE=16000;','''function waterNormal(){ const S=256, c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d'), im=x.createImageData(S,S), H=new Float32Array(S*S); const r=mulberry(11); const waves=[]; for(let i=0;i<14;i++) waves.push([r()*6.283,1+Math.floor(r()*6),1+Math.floor(r()*6),r()*6.283,.3+r()*.7]); for(let j=0;j<S;j++) for(let i=0;i<S;i++){ let h=0; for(const w of waves){ h+=Math.sin((i*w[1]*Math.cos(w[0])+j*w[2]*Math.sin(w[0]))*6.283/S*2+w[3])*w[4]; } H[j*S+i]=h; } for(let j=0;j<S;j++) for(let i=0;i<S;i++){ const dx=H[j*S+(i+1)%S]-H[j*S+(i-1+S)%S], dy=H[((j+1)%S)*S+i]-H[((j-1+S)%S)*S+i]; const nx=-dx*.35, ny=-dy*.35, nz=1, l=Math.hypot(nx,ny,nz), k=(j*S+i)*4; im.data[k]=(nx/l*.5+.5)*255; im.data[k+1]=(ny/l*.5+.5)*255; im.data[k+2]=(nz/l*.5+.5)*255; im.data[k+3]=255; } x.putImageData(im,0,0); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(160,160); return t; }\nconst TILE=70, WSIZE=16000;''').replace('transparent:true,opacity:.8})','transparent:true,opacity:.8,normalMap:waterNormal(),normalScale:new THREE.Vector2(.55,.55)})').replace('/* ================= base ================= */','/* ================= base ================= */\n(function(){ const sh=THREE.Color.prototype.setHex; THREE.Color.prototype.setHex=function(h){ sh.call(this,h); return this.convertSRGBToLinear(); }; })();',1).replace('renderer.toneMappingExposure=1.05;','renderer.toneMappingExposure=1.18;').replace('new THREE.Fog(new THREE.Color(HORIZON).convertSRGBToLinear(),1500,7000)','new THREE.Fog(new THREE.Color(HORIZON),1600,7500)').replace('const skyMat=new THREE.ShaderMaterial(','skyU.top.value.convertLinearToSRGB(); skyU.hor.value.convertLinearToSRGB();\nconst skyMat=new THREE.ShaderMaterial(').replace('new THREE.MeshPhongMaterial({color:0x2b86b8,map:wtex,specular:0xcfe8ff,shininess:80})','new THREE.MeshPhongMaterial({color:0x2a8fc4,map:wtex,specular:0xdff0ff,shininess:90,transparent:true,opacity:.8})').replace('left:-60,right:60,top:60,bottom:-60','left:-110,right:110,top:110,bottom:-110').replace("const flash=new THREE.PointLight(0xffa850,0,600,2); scene.add(flash); let flashT=0;","const fill=new THREE.DirectionalLight(0x8fb6ff,.34); fill.position.set(-1,.6,-.5); scene.add(fill);\nconst flash=new THREE.PointLight(0xffa850,0,600,2); scene.add(flash); let flashT=0;")
clouds=clouds.replace('geo=new THREE.SphereGeometry(1,9,7), mat=new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true,transparent:true,opacity:.94})','geo=new THREE.SphereGeometry(1,16,12), mat=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x5c6670,transparent:true,opacity:.9,depthWrite:false})').replace('cnt=5+Math.floor(r()*4)','cnt=9+Math.floor(r()*6)')
partC=rep(partC,"sph(p,0,0,-1.4,1.15); sph(p,0,0,.6,1.1); sph(p,0,0,2.5,.95);","sph(p,0,0,-1.4,1.15); sph(p,0,0,.6,1.1); sph(p,0,0,2.5,.95);\n  { const gear=new THREE.Group(), gm=new THREE.MeshStandardMaterial({color:0x2a2d31,metalness:.6,roughness:.5}), tm=new THREE.MeshStandardMaterial({color:0x111111,roughness:.9}); [-1.35,1.35].forEach(x=>{ const st=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.2,6),gm); st.position.set(x,-1.0,-.4); gear.add(st); const wh=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.2,12),tm); wh.rotation.z=Math.PI/2; wh.position.set(x,-1.55,-.4); gear.add(wh); }); const tw=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.1,10),tm); tw.rotation.z=Math.PI/2; tw.position.set(0,-.7,3.4); gear.add(tw); gear.visible=false; p.group.add(gear); p.gear=gear; }")
partC=rep(partC,"const rivet=(x,y)=>{ g.fillStyle='#3a4148'; g.beginPath(); g.arc(x,y,2.6,0,7); g.fill(); g.fillStyle='rgba(255,255,255,.55)'; g.beginPath(); g.arc(x-.8,y-.8,1,0,7); g.fill(); };","const rivet=(x,y)=>{ g.fillStyle='rgba(70,78,86,.35)'; g.beginPath(); g.arc(x,y,1.3,0,7); g.fill(); };")
partC=rep(partC,"const seamV=x=>{ g.fillStyle='rgba(36,42,50,.9)'; g.fillRect(x-2.5,0,5,512); g.fillStyle='rgba(255,255,255,.6)'; g.fillRect(x+2.5,0,2,512); for(let y=11;y<512;y+=22){ rivet(x+11,y); rivet(x-11,y); } };","const seamV=x=>{ g.fillStyle='rgba(36,42,50,.3)'; g.fillRect(x-1,0,2,512); g.fillStyle='rgba(255,255,255,.25)'; g.fillRect(x+1,0,1,512); for(let y=13;y<512;y+=26){ rivet(x+8,y); } };")
partC=rep(partC,"const seamH=y=>{ g.fillStyle='rgba(36,42,50,.9)'; g.fillRect(0,y-2.5,512,5); g.fillStyle='rgba(255,255,255,.6)'; g.fillRect(0,y+2.5,512,2); for(let x=11;x<512;x+=22){ rivet(x,y+11); rivet(x,y-11); } };","const seamH=y=>{ g.fillStyle='rgba(36,42,50,.3)'; g.fillRect(0,y-1,512,2); g.fillStyle='rgba(255,255,255,.25)'; g.fillRect(0,y+1,512,1); for(let x=13;x<512;x+=26){ rivet(x,y+8); } };")
partC=rep(partC,"m.bumpMap=m.map; m.bumpScale=.8;","m.bumpMap=m.map; m.bumpScale=.2;")
partC=rep(partC,"add(p,G.plate,0x3a3f46,{noDark:true,metalness:.65},-.78,-.2,-.2); add(p,G.plate,0x3a3f46,{noDark:true,metalness:.65},.78,-.2,-.2);","")
for _n in ['partB','partC','seg6','seg8']:
    pass
# ---- seg6
i=seg6.index("const WEAPONS=["); j=seg6.index("];\n",i)+3
seg6=seg6[:i]+open(D+'src_defs.js',encoding='utf8').read()+seg6[j:]
seg6=rep(seg6,"constructor(name,isPlayer,cols){","constructor(name,isPlayer,team){")
seg6=rep(seg6,"this.isPlayer=isPlayer; this.cols=cols;","this.isPlayer=isPlayer; this.team=team; this.cls='assalto'; this.items={}; this.money=800; this.cols=TEAMCOL[team]; this.esc=1; this.flipT=0; this.flipCd=0; this.fuel=100; this.fuelCap=100; this.ammo={rk:0,sn:0}; this.wl=[W_MG]; this.abCd=0; this.abT=0; this.repT=0; this.repairCd=0; this.hasBomb=false; this.boost=100; this.boostRate=12; this.spdMul=1; this.hpMul=1; this.utils=[]; this.landState=null; this.markT=0; this.shieldT=0; this.camoT=0; this.flareT=0; this.smokeT=0; this.blindT=0; this.utilCd=0; this.ab2Cd=0; this.np=0; this.lockW=0; this.pierce=false; this.appr=null; this.arm=0;")
seg6=rep(seg6,"this.root.scale.setScalar(isPlayer?1:1.8);","this.root.scale.setScalar(isPlayer?1:1.45);")
seg6=rep(seg6,"this.parts=buildParts(this.cols); { const hm=this.isPlayer?1.6:.8;","this.loadout(); this.parts=buildParts(this.cols); { const hm=this.hpMul;")
seg6=rep(seg6,"  center(out){","""  loadout(){
    const c=CLASSES[this.cls]||CLASSES.assalto, it=this.items||(this.items={});
    this.cols=TEAMCOL[this.team]; this.hpMul=(this.isPlayer?1.3:.95)*c.hp*(it.armor?1.3:1);
    this.wl=c.w.slice(); if(it.rockets&&this.wl.indexOf(W_RKT)<0) this.wl.push(W_RKT);
    this.ammo={rk:c.rk+(it.rockets?4:0),sn:c.sn};
    this.fuelCap=it.fuel?160:100; this.fuel=this.fuelCap; this.spdMul=c.spd*(it.engine?1.1:1); this.boostRate=it.engine?18:12;
    this.weapon=0; this.abCd=0; this.abT=0; this.repT=0; this.repairCd=0; this.hasBomb=false; this.zoom=false; this.grace=0; this.breakT=0; this.turboOn=false; this.kills=this.kills||0; this.ab2Cd=0; this.markT=0; this.shieldT=0; this.camoT=0; this.flareT=0; this.smokeT=0; this.blindT=0; this.utilCd=0; this.pierce=false; this.landState=null; this.appr=null; this.utils=this.utils||[]; this.lockW=0; this.np=0;
  }
  center(out){""")
seg6=rep(seg6,"for(let i=0;i<bots.length;i++){ const t=bots[i]; if(!t.alive) continue; _v4.subVectors(t.pos,this.pos); const dd=_v4.length(); if(dd>900||dd<15) continue;",
 "for(let i=0;i<planes.length;i++){ const t=planes[i]; if(!t.alive||t.team===this.team) continue; _v4.subVectors(t.pos,this.pos); const dd=_v4.length(); if(dd>(this.cls==='sniper'?1400:900)||dd<15) continue;")
seg6=rep(seg6,"if((this.pos.y<85||terrainH(this.pos.x+_v3.x*150,this.pos.z+_v3.z*150,true)>this.pos.y-40)&&_v3.y<.4)",
 "if((this.pos.y-Math.max(0,terrainH(this.pos.x,this.pos.z))<45||terrainH(this.pos.x+_v3.x*110,this.pos.z+_v3.z*110)>this.pos.y-30)&&_v3.y<.4)")
seg6=rep(seg6,"&&_v3.y<.4) pitchIn=Math.max(pitchIn,.9);","&&_v3.y<.4&&!nearOwnDeck(this,1300)) pitchIn=Math.max(pitchIn,.7);")
seg6=rep(seg6,"const hd=Math.hypot(this.pos.x,this.pos.z); this.oob=hd>3300;","const hd=Math.hypot(this.pos.x,this.pos.z)||1; this.oob=Math.abs(this.pos.x)>3500||Math.abs(this.pos.z)>2800;")
seg6=rep(seg6,"const er=eng.alive?eng.hp/eng.max:0; const target=eng.alive?(30+this.throttle*45)*(this.turboOn?1.34:1)",
 "const er=eng.alive?eng.hp/eng.max:0, fu=this.fuel>0; const target=eng.alive&&fu?(30+this.throttle*45)*this.spdMul*(this.turboOn?1.34:1)")
seg6=rep(seg6,"this.speed+=(target-this.speed)*(eng.alive?.7:.2)*dt","this.speed+=(target-this.speed)*(eng.alive&&fu?.7:.2)*dt")
seg6=rep(seg6,"this.speed=clamp(this.speed,12,this.turboOn?128:110);","this.speed=clamp(this.speed,12,this.turboOn?140:118);\n    if(dt>0&&eng.alive) this.fuel=Math.max(0,this.fuel-dt*(this.throttle*.45+.25)*(this.turboOn?2.6:1)*1.2);")
seg6=rep(seg6,"*this.spdMul*(this.turboOn?1.34:1)","*this.spdMul*(this.hasBomb?.85:1)*(this.turboOn?1.34:1)")
seg6=rep(seg6,"const wt=eng.alive?(45+this.throttle*45):0;","const wt=eng.alive&&this.fuel>0?(45+this.throttle*45):0;")
seg6=rep(seg6,"    this.lastAtt=by; this.lastHitT=time; part.hp=","    if(this.cls==='defesa'&&this.abT>0) dmg*=.3; if(this.shieldT>0) dmg*=.5; if(this.markT>0) dmg*=1.3;\n    this.lastAtt=by; this.lastHitT=time; part.hp=")
seg6=rep(seg6,"} else if(this.isPlayer) feed(by.name+' destruiu você','e'); }","} else if(this.isPlayer) feed(by.name+' derrubou você','e'); else feed(by.name+' ➜ '+this.name,by.team===player.team?'p':'e'); }")
seg6=rep(seg6,"feed('Você destruiu o '+this.name,'p'); const c=(time-lastKillT<14)?++combo:(combo=1); lastKillT=time; addScore(100*c,'DESTRUÍDO'+(c>1?' · COMBO x'+c:''),this.center(new V3()));",
 "feed('Você derrubou '+this.name,'p'); const c=(time-lastKillT<14)?++combo:(combo=1); lastKillT=time; addScore(0,'ABATIDO!'+(c>1?' · '+c+' SEGUIDOS':''),this.center(new V3()));")
seg6=rep(seg6,"    else this.respawnT=7;\n","    else this.respawnT=7;\n    onDeath(this,by,why);\n")
seg6=rep(seg6,"function addScore(n,txt,wp){ score+=n; popup('+'+n+' '+txt,wp); }","function addScore(n,txt,wp){ score+=n; popup(txt,wp); }")
i=seg6.index("const player=new Plane('VOCÊ'"); j=seg6.index("planes.push(player,...bots);")+len("planes.push(player,...bots);")
seg6=seg6[:i]+seg6[j:]
assert 'bots' not in seg6, [m.start() for m in re.finditer('bots',seg6)]
seg6=rep(seg6,"this.vel.y-=(1-lift)*20;","this.vel.y-=(1-lift)*13;")
seg6=rep(seg6,"let bt=null,bs=.42;","let bt=null,bs=.2;")
seg6=rep(seg6,"if(bt){ _qi.copy(this.q).invert(); const lc=_v4.subVectors(bt.pos,this.pos).applyQuaternion(_qi); const ex=Math.atan2(lc.x,-lc.z), ey=Math.atan2(lc.y,-lc.z); rc+=clamp(ex*2.2,-.7,.7); if(Math.abs(I.pitch)<.3){ pc+=clamp(ey*2.2,-.6,.6); locked=true; } }",
 "this.lockW+=((bt?1:0)-this.lockW)*Math.min(1,2.5*dt); if(bt){ _qi.copy(this.q).invert(); const lc=_v4.subVectors(bt.pos,this.pos).applyQuaternion(_qi); const ex=Math.atan2(lc.x,-lc.z), ey=Math.atan2(lc.y,-lc.z); if(I.roll*ex>=-.01) rc+=clamp(ex*1.1,-.25,.25)*this.lockW; if(Math.abs(I.pitch)<.3){ pc+=clamp(ey*1.1,-.22,.22)*this.lockW; locked=true; } }")
seg6=rep(seg6,"rollIn=_v2.y<-.1?1:clamp((clamp(rc,-1,1)*1.25-bank)*2.6,-1,1);","rollIn=(_v2.y<-.1&&Math.abs(I.roll)<.1&&this.np>.9)?(_v1.y>0?1:-1):clamp((clamp(rc,-1,1)*1.25-bank)*2.2,-1,1);")
seg6=rep(seg6,"if(!locked&&Math.abs(I.pitch)<.08) pc=clamp(-_v3.y*.8,-.45,.45);","this.np=Math.abs(I.pitch)<.08?this.np+dt:0; if(!locked&&this.np>.3&&_v2.y>.3) pc=clamp(-_v3.y*.6,-.3,.3)*Math.min(1,(this.np-.3)*2.5);")
seg6=rep(seg6,"if(pitchIn>0&&_v3.y>.8) pitchIn*=clamp((.94-_v3.y)/.14,0,1);","")
seg6=rep(seg6,"if(pitchIn<0&&_v3.y<-.8) pitchIn*=clamp((.94+_v3.y)/.14,0,1);","")
seg6=rep(seg6,"S.p*(this.assist?1.3:.8)","S.p*(this.assist||this.mouseAim?1.6:.8)")
seg6=rep(seg6,"_q1.setFromAxisAngle(AZ,-(S.r*2+rb)*dt);","_q1.setFromAxisAngle(AZ,-(S.r*2.6+rb)*dt);")
seg6=rep(seg6,"_q1.setFromAxisAngle(AY,-S.y*.4*dt);","_q1.setFromAxisAngle(AY,-S.y*(this.mouseAim?.9:.4)*dt);")
seg6=rep(seg6,"_v1.y*(this.assist?1.45:.6)","_v1.y*(this.assist||this.mouseAim?1.45:.6)")
seg6=rep(seg6,"-fwd.y*20*dt","-fwd.y*13*dt")
seg6=rep(seg6,"?(30+this.throttle*45)*this.spdMul","?(34+this.throttle*52)*this.spdMul")
seg6=rep(seg6,"this.speed=52; this.throttle=.5; this.alive=true;","this.speed=60; this.throttle=.6; this.alive=true;")
seg6=rep(seg6,"const k=Math.min(1,7.5*dt), S=this.sm;","const k=Math.min(1,9*dt), S=this.sm;")
# ---- seg8
seg8=rep(seg8,"    let best=null,bs=.3;\n    for(let i=0;i<bots.length;i++){ const t=bots[i]; if(!t.alive) continue; _v3.subVectors(t.pos,pl.pos); const dd=_v3.length(); if(dd>850) continue;",
 "    let best=null,bs=w.assist||.3;\n    for(let i=0;i<planes.length;i++){ const t=planes[i]; if(!t.alive||t.team===pl.team) continue; _v3.subVectors(t.pos,pl.pos); const dd=_v3.length(); if(dd>(w.range||850)) continue;")
seg8=rep(seg8,"dmg:w.dmg*(pl.isPlayer?1:.16)});","dmg:w.dmg});")
seg8=rep(seg8,"if(pl===b.owner||!pl.alive) continue;","if(pl===b.owner||!pl.alive||pl.team===b.owner.team) continue;",2)
seg8=rep(seg8,"pl.hit(part,b.dmg,b.owner,b.pos);","pl.hit(part,b.dmg*(b.owner.isPlayer?1:pl.isPlayer?.17:.5),b.owner,b.pos);")
seg8=rep(seg8,"pl.hit(pl.parts.body,40,b.owner,b.pos);","pl.hit(pl.parts.body,40*(b.owner.isPlayer?1:pl.isPlayer?.3:.6),b.owner,b.pos);")
seg8=rep(seg8,"explode(b.pos.clone(),.5); hitTarget(b.pos,80,42);","explode(b.pos.clone(),.5);")
i=seg8.index("function weapons(pl,dt){"); j=seg8.index("function testHit")
seg8=seg8[:i]+"""function weapons(pl,dt){
  const w=pl.wl[pl.isPlayer?pl.weapon:0]||pl.wl[0], adr=pl.cls==='assalto'&&pl.abT>0;
  const rate=(pl.isPlayer?w.rate:Math.min(w.rate,4))*(adr?1.6:1);
  pl.cool-=dt;
  if(pl.isPlayer){ if(pl.over&&pl.heat<35) pl.over=false; if(pl.heat>=100) pl.over=true; }
  const has=!w.ammo||pl.ammo[w.ammo]>0;
  if(pl.in.fire&&!pl.over&&has){
    while(pl.cool<=0){ shoot(pl,w); pl.cool+=1/rate; if(pl.isPlayer&&!adr) pl.heat+=w.heat; if(w.ammo){ pl.ammo[w.ammo]--; if(pl.ammo[w.ammo]<=0) break; } }
    pl.sinceFire=0;
  } else {
    if(pl.cool<0) pl.cool=0; pl.sinceFire+=dt;
    if(pl.isPlayer&&pl.in.fire&&!has&&time-(pl.ammoWarn||-9)>2){ pl.ammoWarn=time; alertMsg('SEM '+(w.rocket?'FOGUETES':'MUNIÇÃO')+' — RECARREGUE NO PORTA-AVIÕES'); }
  }
  if(pl.isPlayer&&pl.sinceFire>.25) pl.heat=Math.max(0,pl.heat-24*dt);
}
"""+seg8[j:]
seg8=rep(seg8,"  dir.x+=rand(-sp,sp);","  else { const t=pl.aiTgt; if(t&&t.alive){ _v3.subVectors(t.pos,muz); const d0=_v3.length(); if(d0<(w.range||560)){ _v3.addScaledVector(_v4.subVectors(t.vel,pl.vel),d0/w.speed); _v3.y+=.5*BG*Math.pow(d0/w.speed,2); _v3.normalize(); if(Math.acos(clamp(_v3.dot(fwd),-1,1))<(t.isPlayer?.3:.45)) dir.lerp(_v3,t.isPlayer?.6:1).normalize(); } } }\n  dir.x+=rand(-sp,sp);")
seg8=rep(seg8,"pl.isPlayer?.17:.5),b.owner,b.pos);","pl.isPlayer?.13:.85),b.owner,b.pos);")
seg8=rep(seg8,"const sp=w.spread*(pl.isPlayer?1:3.2);","const sp=w.spread*(pl.isPlayer?1:2.2);")
seg8=rep(seg8,"let best=null,bs=w.assist||.3;","let best=null,bs=Math.min(.14,w.assist||.3);")
seg8=rep(seg8,"if(!t.alive||t.team===pl.team) continue; _v3.subVectors(t.pos,pl.pos);","if(!t.alive||t.team===pl.team||t.flareT>0||t.camoT>0) continue; _v3.subVectors(t.pos,pl.pos);")
seg8=rep(seg8,"_v3.normalize(); dir.lerp(_v3,.95).normalize(); }","_v3.normalize(); dir.lerp(_v3,.55).normalize(); }")
seg8=rep(seg8,"const t=pl.aiTgt; if(t&&t.alive){","const t=pl.aiTgt; if(t&&t.alive&&t.flareT<=0&&t.camoT<=0){")
seg8=rep(seg8,"bullets.push({mesh,tr,rk:!!w.rocket,pos:muz,vel,life:w.life,owner:pl,dmg:w.dmg});","let dm=1,pierce=false; if(pl.pierce&&w.ammo==='sn'){ pl.pierce=false; dm=2; pierce=true; if(mesh) mesh.scale.multiplyScalar(1.6); } pl.camoT=0;\n  bullets.push({mesh,tr,rk:!!w.rocket,pierce,pos:muz,vel,life:w.life,owner:pl,dmg:w.dmg*dm});")
seg8=rep(seg8,"pl.isPlayer?.13:.85),b.owner,b.pos);","pl.isPlayer?.13:.85),b.owner,b.pos); if(b.pierce) explode(b.pos.clone(),.5);")
seg8=rep(seg8,"mesh=new THREE.Mesh(G.bullet,new THREE.MeshBasicMaterial({color:w.col,fog:false}));","mesh=new THREE.Mesh(G.bullet,tracerMat(w.col));")
seg8=rep(seg8,"function removeBullet(i){ const b=bullets[i]; if(b.mesh){ scene.remove(b.mesh); b.mesh.material.dispose(); } bullets.splice(i,1); }","function removeBullet(i){ const b=bullets[i]; if(b.mesh) scene.remove(b.mesh); bullets.splice(i,1); }")
seg8=rep(seg8,"function shoot(pl,w){","const trMats={}; function tracerMat(c){ return trMats[c]||(trMats[c]=new THREE.MeshBasicMaterial({color:c,fog:false})); }\nfunction shoot(pl,w){")
seg8=rep(seg8,"for(let i=0;i<HIT_ORDER.length;i++){\n    const p=pl.parts[HIT_ORDER[i]];","const HO=pl.hitOrder||HIT_ORDER; for(let i=0;i<HO.length;i++){\n    const p=pl.parts[HO[i]];")
seg8=rep(seg8,"    for(let k=0;k<planes.length&&!done;k++){\n      const pl=planes[k];","    const CL=R.stage==='heli'?helis:planes;\n    for(let k=0;k<CL.length&&!done;k++){\n      const pl=CL[k];")
seg8=rep(seg8,"for(let k=0;k<planes.length;k++){ const pl=planes[k]; if(pl===b.owner||!pl.alive||pl.team===b.owner.team) continue; if(pl.center(_c1)","const CL2=R.stage==='heli'?helis:planes; for(let k=0;k<CL2.length;k++){ const pl=CL2[k]; if(pl===b.owner||!pl.alive||pl.team===b.owner.team) continue; if(pl.center(_c1)")
seg8=rep(seg8,">8*pl.root.scale.x) continue;",">(pl.bigR||8)*pl.root.scale.x) continue;")
assert 'bots' not in seg8 and 'hitTarget' not in seg8
sfxext=r"""
function tone(f0,f1,dur,type,vol,delay){ if(!AC||muted) return; try{ const now=AC.currentTime+(delay||0), o=AC.createOscillator(), g=AC.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f0,now); if(f1) o.frequency.exponentialRampToValueAtTime(f1,now+dur); g.gain.setValueAtTime(.0001,now); g.gain.exponentialRampToValueAtTime(vol,now+.02); g.gain.exponentialRampToValueAtTime(.0001,now+dur); o.connect(g); g.connect(master); o.start(now); o.stop(now+dur+.05); }catch(e){} }
Object.assign(sfx,{
  scream(p){
    if(!AC||muted) return; const a=att(p)*.6; if(a<.02) return;
    try{ const now=AC.currentTime, o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(), lfo=AC.createOscillator(), lg=AC.createGain();
      const base=rand(380,760), d=rand(.6,1.1); o.type='sawtooth'; o.frequency.setValueAtTime(base,now); o.frequency.linearRampToValueAtTime(base*rand(1.3,1.7),now+.15); o.frequency.linearRampToValueAtTime(base*rand(.6,.9),now+d);
      lfo.frequency.value=rand(6,10); lg.gain.value=base*.06; lfo.connect(lg); lg.connect(o.frequency);
      f.type='bandpass'; f.frequency.value=rand(900,1400); f.Q.value=2.2;
      g.gain.setValueAtTime(.0001,now); g.gain.exponentialRampToValueAtTime(a,now+.05); g.gain.exponentialRampToValueAtTime(.0001,now+d);
      o.connect(f); f.connect(g); g.connect(master); o.start(now); lfo.start(now); o.stop(now+d+.05); lfo.stop(now+d+.05); }catch(e){} },
  whistle(p){ tone(1700,420,3.2,'sine',.08*Math.max(.3,att(p))); },
  heal(){ tone(660,0,.25,'triangle',.12); tone(990,0,.35,'triangle',.1,.12); },
  buy(){ tone(880,1320,.12,'square',.05); },
  horn(){ tone(220,0,.5,'square',.06); tone(330,0,.6,'square',.05,.08); },
  moo(p){ const a=Math.min(.12,att(p)*.25); if(a<.01) return; tone(170,120,.9,'sawtooth',a); tone(85,70,.9,'triangle',a*.8); },
  flare(p){ noise(.35*att(p),.5,3000,.7,'highpass'); tone(900,300,.4,'square',.04); },
  missile(p){ noise(.5*att(p),1.2,1800,.6,'bandpass',400); },
  pulse(p){ tone(300,1200,.5,'sine',.08); },
  nitro(p){ noise(.5*att(p),1.2,600,.6,'bandpass',2400); },
  clang(p){ const a=att(p); tone(1800,1500,.35,'triangle',.12*a+.02); tone(2700,2300,.25,'square',.04*a); },
  slash(p,d){ noise(Math.min(.6,.25+d*.01)*att(p)+.05,.22,900,1.2,'bandpass',300); },
  swing(p,k){ noise(.12*att(p)*k+.02,.25,2500,.8,'bandpass',700); }
});
"""
head=open(D+'src_head.html',encoding='utf8').read()
out=head+'\n<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n<script src="https://unpkg.com/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>\n<script src="https://unpkg.com/three@0.128.0/examples/js/utils/SkeletonUtils.js"></script>\n<script>\n'+partB+open(D+'src_world.js',encoding='utf8').read()+'\n'+clouds+partC+sfxext+seg6+seg8+open(D+'src_melee.js',encoding='utf8').read()+open(D+'src_civ.js',encoding='utf8').read()+open(D+'src_heli.js',encoding='utf8').read()+open(D+'src_robot_data.js',encoding='utf8').read()+'\n'+open(D+'src_robot.js',encoding='utf8').read()+'\n'+open(D+'src_live.js',encoding='utf8').read()+open(D+'src_game.js',encoding='utf8').read()+'})();\n</script>\n</body>\n</html>\n'
out=out.replace("function alertMsg(txt){ $('alert').textContent=txt;","function alertMsg(txt){ $('alert').innerHTML=txt;")
assert "$('alert').innerHTML=txt" in out
_a="const $=id=>document.getElementById(id);"
assert out.count(_a)==1; out=out.replace(_a,"const $C=new Map(), $=id=>{ let e=$C.get(id); if(!e){ e=document.getElementById(id); if(e) $C.set(id,e); } return e; }, setH=(id,h)=>{ const e=$(id); if(e&&e._h!==h){ e._h=h; e.innerHTML=h; } };")
_a="    for(let i=0;i<planes.length;i++){ const t=planes[i]; if(!t.alive||t.team===pl.team||t.flareT>0||t.camoT>0) continue; _v3.subVectors(t.pos,pl.pos); const dd=_v3.length(); if(dd>(w.range||850)) continue;"
assert out.count(_a)==1; out=out.replace(_a,_a.replace("i<planes.length","i<ALLU.length").replace("t=planes[i]","t=ALLU[i]"))
_a="if(t&&t.alive&&t.flareT<=0&&t.camoT<=0){ _v3.subVectors(t.pos,muz);"
assert out.count(_a)==1; out=out.replace(_a,"if(t&&t.alive&&!(t.flareT>0)&&!(t.camoT>0)){ _v3.subVectors(t.pos,muz);")
_a="    const CL=R.stage==='heli'?helis:planes;"
assert out.count(_a)==1; out=out.replace(_a,"    const CL=R.stage==='heli'?ALLU:planes;")
for _a,_b in [("    const CL=R.stage==='heli'?ALLU:planes;","    const CL=(R.stage==='heli'||R.stage==='live')?ALLU:planes;"),
               ("const CL2=R.stage==='heli'?helis:planes;","const CL2=R.stage==='heli'?helis:R.stage==='live'?ALLU:planes;"),
               ("    if(this.isPlayer){ combo=0; slowT=Math.max(slowT,.4);","    if(this.isPlayer&&!this.unmanned){ combo=0; slowT=Math.max(slowT,.4);")]:
    assert out.count(_a)==1,_a; out=out.replace(_a,_b)
_a="pl.hit(part,b.dmg*(b.owner.isPlayer?1:pl.isPlayer?.13:.85),b.owner,b.pos);"
assert out.count(_a)==1; out=out.replace(_a,"pl.hit(part,b.dmg*(b.owner.isPlayer?1:pl.isPlayer?.13:.85)*((b.owner instanceof Heli)&&!(pl instanceof Heli)?(pl.isPlayer?1.4:1.25):(pl instanceof Heli)&&!(b.owner instanceof Heli)?1.2:1),b.owner,b.pos);")
for _a,_b in [("renderer.toneMappingExposure=1.18;","renderer.toneMappingExposure=1.1;"),("new THREE.HemisphereLight(0xdcecff,0x3f5a52,0.75)","new THREE.HemisphereLight(0xd6e6f5,0x4a4636,0.7)"),("new THREE.DirectionalLight(0xfff0d6,1.9)","new THREE.DirectionalLight(0xffe6c4,2.0)")]:
    assert out.count(_a)==1,_a; out=out.replace(_a,_b)
_a="owner:pl,dmg:w.dmg*dm});"
assert out.count(_a)==1; out=out.replace(_a,"owner:pl,dmg:w.dmg*dm*(pl.dmgMul||1)});")
_a="this.parts=buildParts(this.cols);"
assert out.count(_a)==1; out=out.replace(_a,"this.parts=buildParts(this.cols); if(typeof woodParts==='function') woodParts(this.parts); try{ mergeJointMeshes(this.root); }catch(e){}")
for _a,_b in [("const target=eng.alive&&fu?(34+this.throttle*52)","const target=eng.alive&&fu?(R.stage==='live'?1.18:1)*(34+this.throttle*52)"),
               ("sun.shadow.mapSize.set(2048,2048);","sun.shadow.mapSize.set(1536,1536);"),
               ("renderer.shadowMap.type=THREE.PCFSoftShadowMap;","renderer.shadowMap.type=THREE.PCFShadowMap;")]:
    assert out.count(_a)==1,_a; out=out.replace(_a,_b)
out=out.replace("Math.min(window.devicePixelRatio||1,1.75)","Math.min(window.devicePixelRatio||1,1.5)")
_a="  hit(part,dmg,by,pt){\n    if(!this.alive||!part.alive) return;"
_k=out.find(_a); assert _k>0
out=out[:_k]+"  hit(part,dmg,by,pt){\n    if(!this.alive||!part.alive) return; if(R.stage==='live'&&this.landState&&cityDist(this.pos)>CITY_R+400) return;"+out[_k+len(_a):]
_a2="if(t.landState) d+=600;"
assert out.count(_a2)==1; out=out.replace(_a2,"if(t.landState){ if(R.stage==='live') continue; d+=600; }")
open(OUT_HTML,'w',encoding='utf8').write(out)
i=out.rfind('<script>'); j=out.rfind('</script>')
open(OUT_JS,'w',encoding='utf8').write(out[i+8:j])
print(len(out.splitlines()))
