import re, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
D=ROOT+'src/'
OUT_HTML=ROOT+'index.html'
OUT_JS=ROOT+'tests/game.js'
old=open(D+'index_v7src.html',encoding='utf8').read()
def between(a,b,inc_b=False):
    i=old.index(a); j=old.index(b,i+len(a)); return old[i:(j+len(b)) if inc_b else j]
partB=open(D+'src_base.js',encoding='utf8').read()+'\n'+open(D+'src_land.js',encoding='utf8').read()+'\n'+open(D+'src_plane.js',encoding='utf8').read()+'\n'
clouds=''
partC=between("/* ================= partículas","/* ================= modelo do avião")
seg6=between("/* ================= armas e entidades","/* ================= objetivo")
seg8=between("/* ================= efeitos ================= */","/* ================= IA")
def rep(s,a,b,cnt=1):
    assert s.count(a)==cnt,(s.count(a),a[:90]); return s.replace(a,b)
# (patches da cabine antiga removidos: a cabine agora é aberta, com p.pilot e sem os aros de cúpula — tudo feito direto na fonte)
for _n in ['partB','partC','seg6','seg8']:
    pass
# ---- seg6
seg6=rep(seg6,"panelTex(e.panel.k,t>.45,e.panel.rx,e.panel.ry); if(e.m.map!==tx){ e.m.map=tx; e.m.bumpMap=tx; }","panelTex(e.panel.k,t>.45,e.panel.team); if(e.m.map!==tx) e.m.map=tx;")
seg6=rep(seg6,"function partCol(p){ return ","function partCol(p){ return (p&&p.col)||")
i=seg6.index("const WEAPONS=["); j=seg6.index("];\n",i)+3
seg6=seg6[:i]+open(D+'src_defs.js',encoding='utf8').read()+seg6[j:]
seg6=rep(seg6,"constructor(name,isPlayer,cols){","constructor(name,isPlayer,team){")
seg6=rep(seg6,"this.isPlayer=isPlayer; this.cols=cols;","this.isPlayer=isPlayer; this.team=team; this.cls='assalto'; this.items={}; this.money=800; this.cols=TEAMCOL[team]; this.esc=1; this.flipT=0; this.flipCd=0; this.fuel=100; this.fuelCap=100; this.ammo={rk:0,sn:0}; this.wl=[W_MG]; this.abCd=0; this.abT=0; this.repT=0; this.repairCd=0; this.hasBomb=false; this.boost=100; this.boostRate=12; this.spdMul=1; this.hpMul=1; this.utils=[]; this.landState=null; this.markT=0; this.shieldT=0; this.camoT=0; this.flareT=0; this.smokeT=0; this.blindT=0; this.utilCd=0; this.ab2Cd=0; this.np=0; this.lockW=0; this.pierce=false; this.appr=null; this.arm=0;")
seg6=rep(seg6,"this.root.scale.setScalar(isPlayer?1:1.8);","this.root.scale.setScalar(1.6);")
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
seg6=rep(seg6,"const hd=Math.hypot(this.pos.x,this.pos.z); this.oob=hd>3300;","const hd=Math.hypot(this.pos.x,this.pos.z)||1; this.oob=Math.abs(this.pos.x)>3900||Math.abs(this.pos.z)>2800;")
seg6=rep(seg6,"const er=eng.alive?eng.hp/eng.max:0; const target=eng.alive?(30+this.throttle*45)*(this.turboOn?1.34:1)",
 "const er=eng.alive?eng.hp/eng.max:0, fu=this.fuel>0; const target=eng.alive&&fu?(30+this.throttle*45)*this.spdMul*(this.turboOn?1.34:1)")
seg6=rep(seg6,"this.speed+=(target-this.speed)*(eng.alive?.7:.2)*dt","this.speed+=(target-this.speed)*(eng.alive&&fu?.7:.2)*dt")
seg6=rep(seg6,"this.speed=clamp(this.speed,12,this.turboOn?128:110);","this.speed=clamp(this.speed,12,this.turboOn?140:118);\n    if(dt>0&&eng.alive) this.fuel=Math.max(0,this.fuel-dt*(this.throttle*.45+.25)*(this.turboOn?2.6:1)*1.2);")
seg6=rep(seg6,"*this.spdMul*(this.turboOn?1.34:1)","*this.spdMul*(this.hasBomb?.85:1)*(this.turboOn?1.34:1)")
seg6=rep(seg6,"const wt=eng.alive?(45+this.throttle*45):0;","const wt=eng.alive&&this.fuel>0?(45+this.throttle*45):0;")
seg6=rep(seg6,"    this.lastAtt=by; this.lastHitT=time; part.hp=","    if(this.cls==='defesa'&&this.abT>0) dmg*=.3; if(this.shieldT>0) dmg*=.5; if(this.markT>0) dmg*=1.3;\n    this.lastAtt=by; this.lastHitT=time; part.hp=")
seg6=rep(seg6,"} else if(this.isPlayer) feed(by.name+' destruiu você','e'); }","} else if(this.isPlayer) feed(by.name+' derrubou você','e'); else feed(by.name+' ➜ '+this.name,by.team===player.team?'p':'e'); }")
seg6=rep(seg6,"feed('Você destruiu o '+this.name,'p'); const c=(time-lastKillT<14)?++combo:(combo=1); lastKillT=time; addScore(100*c,'DESTRUÍDO'+(c>1?' · COMBO x'+c:''),this.center(new V3()));",
 "feed('Você abateu o caça de '+this.name,'p'); const c=(time-lastKillT<14)?++combo:(combo=1); lastKillT=time; addScore(0,c>=5?'ÁS DO AR! · '+c+' SEGUIDOS':c>=3?'ÁS DO AR! · x'+c:c>1?'CAÇA ABATIDO! · x'+c:'CAÇA ABATIDO!',this.center(new V3())); if(typeof giveMoney==='function'&&R.stage==='live') giveMoney(by,160);")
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
  horn(){ tone(196,0,.55,'triangle',.05); tone(294,0,.6,'sine',.035,.08); },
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
out=head+'\n<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/utils/SkeletonUtils.js"></script>\n<script>\n'+partB+open(D+'src_shop.js',encoding='utf8').read()+open(D+'src_world.js',encoding='utf8').read()+'\n'+open(D+'src_alto.js',encoding='utf8').read()+'\n'+open(D+'src_basea.js',encoding='utf8').read()+'\n'+clouds+partC+sfxext+seg6+seg8+open(D+'src_melee.js',encoding='utf8').read()+open(D+'src_civ.js',encoding='utf8').read()+open(D+'src_heli.js',encoding='utf8').read()+open(D+'src_robot_data.js',encoding='utf8').read()+'\n'+open(D+'src_robot.js',encoding='utf8').read()+'\n'+open(D+'src_live.js',encoding='utf8').read()+open(D+'src_gear.js',encoding='utf8').read()+open(D+'src_hangar.js',encoding='utf8').read()+open(D+'src_phys.js',encoding='utf8').read()+open(D+'src_move.js',encoding='utf8').read()+open(D+'src_ruin.js',encoding='utf8').read()+open(D+'src_hunt.js',encoding='utf8').read()+open(D+'src_solid.js',encoding='utf8').read()+open(D+'src_round.js',encoding='utf8').read()+open(D+'src_night.js',encoding='utf8').read()+open(D+'src_wall.js',encoding='utf8').read()+open(D+'src_veh.js',encoding='utf8').read()+open(D+'src_jump.js',encoding='utf8').read()+open(D+'src_build.js',encoding='utf8').read()+open(D+'src_toys.js',encoding='utf8').read()+open(D+'src_ride.js',encoding='utf8').read()+open(D+'src_viad.js',encoding='utf8').read()+open(D+'src_train.js',encoding='utf8').read()+open(D+'src_feel.js',encoding='utf8').read()+open(D+'src_resp.js',encoding='utf8').read()+open(D+'src_agil.js',encoding='utf8').read()+open(D+'src_cam2.js',encoding='utf8').read()+open(D+'src_ritmo.js',encoding='utf8').read()+open(D+'src_nado.js',encoding='utf8').read()+open(D+'src_trem.js',encoding='utf8').read()+open(D+'src_posto.js',encoding='utf8').read()+open(D+'src_env.js',encoding='utf8').read()+open(D+'src_demol.js',encoding='utf8').read()+open(D+'src_rpg.js',encoding='utf8').read()+open(D+'src_hyd.js',encoding='utf8').read()+open(D+'src_wheel.js',encoding='utf8').read()+open(D+'src_crew.js',encoding='utf8').read()+open(D+'src_car.js',encoding='utf8').read()+open(D+'src_apg.js',encoding='utf8').read()+open(D+'src_snd.js',encoding='utf8').read()+open(D+'src_smpd.js',encoding='utf8').read()+open(D+'src_smp.js',encoding='utf8').read()+open(D+'src_cull.js',encoding='utf8').read()+open(D+'src_mor.js',encoding='utf8').read()+open(D+'src_perf.js',encoding='utf8').read()+open(D+'src_altop.js',encoding='utf8').read()+open(D+'src_idea.js',encoding='utf8').read()+open(D+'src_tko.js',encoding='utf8').read()+'\n'+open(D+'src_aud.js',encoding='utf8').read()+'\n'+open(D+'src_clean.js',encoding='utf8').read()+open(D+'src_tiro.js',encoding='utf8').read()+open(D+'src_traf.js',encoding='utf8').read()+open(D+'src_entra.js',encoding='utf8').read()+open(D+'src_game.js',encoding='utf8').read()+'})();\n</script>\n</body>\n</html>\n'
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
assert out.count(_a)==1; out=out.replace(_a,"pl.hit(part,b.dmg*(b.owner.isPlayer?1:pl.isPlayer?(b.owner instanceof Plane&&pl instanceof Plane&&b.dmg>8&&b.dmg<20?.2:.13):.85)*((b.owner instanceof Heli)&&!(pl instanceof Heli)?(pl.isPlayer?1.4:1.25):(pl instanceof Heli)&&!(b.owner instanceof Heli)?1.2:1),b.owner,b.pos);")
_a="owner:pl,dmg:w.dmg*dm});"
assert out.count(_a)==1; out=out.replace(_a,"owner:pl,dmg:w.dmg*dm*(pl.dmgMul||1)});")
for _a,_b in [("const target=eng.alive&&fu?(34+this.throttle*52)","const target=eng.alive&&fu?(R.stage==='live'?1.18:1)*(34+this.throttle*52)")]:
    assert out.count(_a)==1,_a; out=out.replace(_a,_b)
out=out.replace("Math.min(window.devicePixelRatio||1,1.75)","Math.min(window.devicePixelRatio||1,1.5)")
_a="  hit(part,dmg,by,pt){\n    if(!this.alive||!part.alive) return;"
_k=out.find(_a); assert _k>0
out=out[:_k]+"  hit(part,dmg,by,pt){\n    if(!this.alive||!part.alive) return; if(R.stage==='live'&&this.landState&&cityDist(this.pos)>CITY_R+400) return;"+out[_k+len(_a):]
_a2="if(t.landState) d+=600;"
assert out.count(_a2)==1; out=out.replace(_a2,"if(t.landState){ if(R.stage==='live') continue; d+=600; }")
# Math.hypot aloca memória e é ~10x mais lento que a conta direta
out=out.replace('Math.hypot(','HYP('); _u=out.rindex("'use strict';")+len("'use strict';"); out=out[:_u]+'\nfunction HYP(a,b,c,d){ return c===undefined?Math.sqrt(a*a+b*b):d===undefined?Math.sqrt(a*a+b*b+c*c):Math.sqrt(a*a+b*b+c*c+d*d); }'+out[_u:]
open(OUT_HTML,'w',encoding='utf8').write(out)
i=out.rfind('<script>'); j=out.rfind('</script>')
open(OUT_JS,'w',encoding='utf8').write(out[i+8:j].replace('const DEV_FREE=true;','const DEV_FREE=false;'))
print(len(out.splitlines()))
