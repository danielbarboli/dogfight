exports.pre=`{ const q=document.getElementById('ldb'); if(q) q.parentNode.parentNode.remove(); }
const cam=(x,y,z,a,b,c,f)=>{ camera.position.set(x,y,z); camera.fov=f||62; camera.lookAt(a,b,c); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };
const tick=n=>{ let t=performance.now(); for(let i=0;i<n;i++){ last=0; const f=window.__raf; const rs=renderScene; f(16.6*(++window.__n||(window.__n=1))+1e6*0); } };
const post=(fx)=>{ if(typeof gfxFrame==='function') gfxFrame(0,fx||player.pos); };
`;
exports.menu=`frame(performance.now()+16);`;
exports.env=`const e=scene.environment; console.log('#env',!!e, e&&e.type, renderer.capabilities.isWebGL2, !!renderer.extensions.get('EXT_color_buffer_float'), !!renderer.extensions.get('EXT_color_buffer_half_float'),!!renderer.extensions.get('OES_texture_float_linear')); frame(performance.now()+16); const gl=renderer.getContext(); console.log('#err',gl.getError()); player.parts.body.mats[0].m.envMapIntensity=0;`;
exports.t1=`frame(performance.now()+16); scene.environment=null; scene.traverse(o=>{if(o.material&&o.material.needsUpdate!==undefined)o.material.needsUpdate=true}); const px=()=>{renderScene(); const gl=renderer.getContext(),b=new Uint8Array(4); gl.readPixels(300,100,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b); return b.join()}; console.log('#noenv',px()); renderer.shadowMap.enabled=false; sun.castShadow=false; scene.traverse(o=>{if(o.material)o.material.needsUpdate=true}); console.log('#noshadow',px()); scene.remove(flash); scene.traverse(o=>{if(o.material)o.material.needsUpdate=true}); console.log('#noflash',px()); console.log('#sun',sun.color.getHexString(),sun.intensity,sun.position.toArray().join(),hemi.intensity,hemi.color.toArray().join()); console.log('#lights',JSON.stringify(scene.children.filter(o=>o.isLight).map(l=>[l.type,l.intensity,l.visible,l.color.toArray()])));`;
exports.pre+=`const G=f=>{ if(player&&player.root) player.root.visible=false; };`;
exports.isl=`cam(2050,330,-900,1100,20,300,62);`;
exports.lag=`cam(1900,90,-420,700,60,-300,62);`;
exports.sun=`cam(300,260,-300,1500,120,600,62);`;
exports.beach=`cam(1650,14,-160,1500,12,-60,62);`;
const P0=`frame(performance.now()+16); const pl=player.pos; const rel=(x,y,z,a,b,c,f)=>{ const q=player.root.localToWorld(new V3(x,y,z)), w=player.root.localToWorld(new V3(a||0,b||0,c||0)); cam(q.x,q.y,q.z,w.x,w.y,w.z,f); };`;
exports.p1=P0+`rel(-8,4.5,8,0,.2,-.5,50);`;
exports.p2=P0+`rel(5,2.2,-8,0,.2,-.8,50);`;
exports.p3=P0+`rel(-1.9,3.0,2.2,0,1.3,-.5,50); console.log('#head',JSON.stringify(player.parts.cockpit.headBox));`;
exports.p4=P0+`rel(3.2,2.0,-3.2,0,1.2,-.4,46);`;
exports.dplane=`for(const p of planes) if(p.team==='D'&&p!==player){ p.spawn(player.pos.clone(),player.yaw||0); p.q.copy(player.q); player.root.visible=false; planeRobotPilot(p); p.parts.engine.disc.visible=true; const rel=(x,y,z,a,b,c,f)=>{ p.root.updateMatrixWorld(true); const q=p.root.localToWorld(new V3(x,y,z)), w=p.root.localToWorld(new V3(a,b,c)); cam(q.x,q.y,q.z,w.x,w.y,w.z,f); }; rel(-7,4.2,9,.6,0,-1.5,52); break; }`;
const SHIP=`player.root.visible=false; const B=BASES.D, L=(x,y,z)=>B.g.localToWorld(new V3(x,y,z)); const at=(a,b,f)=>{ const p=L(...a),q=L(...b); cam(p.x,p.y,p.z,q.x,q.y,q.z,f); };`;
exports.ship=SHIP+`at([-190,95,190],[10,10,-90],56);`;
exports.deck=SHIP+`at([-14,19,100],[10,16,-20],62);`;
exports.bow=SHIP+`at([130,40,-430],[0,10,-150],56);`;
exports.heli=`player.root.visible=false; const h=PADS&&PADS[0]?PADS[0].h:new Heli('t',false,'D'); h.build(); h.root.visible=true; h.root.scale.setScalar(2.3); h.root.position.set(2050,170,-500); h.root.rotation.set(-.08,.5,.12); h.root.updateMatrixWorld(true); const f=(x,y,z,F)=>{const q=h.root.localToWorld(new V3(x,y,z)),w=h.root.localToWorld(new V3(0,.4,1)); cam(q.x,q.y,q.z,w.x,w.y,w.z,F);}; f(-8,3,-9,50);`;
exports.city=`player.root.visible=false; cam(1150-190,14+75,250+230,1150,14,250-20,60);`;
exports.street=`player.root.visible=false; cam(1150-60,14+7,250+9,1150+40,14+6,250-30,66);`;
const RUN=(n)=>`if(!window.__started){ window.__started=1; $('goA').click?0:0; const rs=renderScene; window.__rs=rs; } { const rs=renderScene; renderScene=()=>{}; for(let i=0;i<${n};i++){ window.__now=(window.__now||performance.now())+16.7; frame(window.__now); } renderScene=rs; }`;
exports.goA=`document.getElementById('goA').click();`+RUN(200);
exports.goAuto=`LIVE.forceAuto=true; document.getElementById('goA').click();`+RUN(60);
exports.r5=RUN(300); exports.r20=RUN(1200); exports.r21=exports.r20; exports.r22=exports.r20; exports.r23=exports.r20; exports.r24=exports.r20;
exports.boom=RUN(1)+`const c=camera.getWorldDirection(new V3()); for(let i=0;i<3;i++) explode(camera.position.clone().addScaledVector(c,90+i*30).add(new V3(i*22-20,i*8,0)),1.6);`+RUN(9);
exports.boom=RUN(1)+`{const c=camera.getWorldDirection(new V3()); for(let i=0;i<3;i++) explode(camera.position.clone().addScaledVector(c,90+i*30).add(new V3(i*22-20,i*8,0)),1.6);}`+RUN(9);
exports.fly=`{ window.__k=(window.__k||0)+1; const L=planes.filter(p=>p.alive&&!p.landState&&p.liftT!==undefined&&time-p.liftT>6); const p=L[window.__k%Math.max(1,L.length)]; console.log('#fly',L.length,time.toFixed(0)); if(p){ p.root.updateMatrixWorld(true); const q=p.pos.clone().add(new V3(9,7,24).applyQuaternion(p.q)); q.y=p.pos.y+7; cam(q.x,q.y,q.z,p.pos.x,p.pos.y-2,p.pos.z,58);} }`;
exports.fly1=exports.fly2=exports.fly3=exports.fly;
exports.bdeck=`{ const p=player; cam(p.pos.x+40,p.pos.y+14,p.pos.z+30,p.pos.x-10,p.pos.y,p.pos.z,58); }`;
exports.b1=`{ player.root.visible=false; cam(2050,150,-900,1500,120,-500,58); const c=camera.getWorldDirection(new V3()); explode(camera.position.clone().addScaledVector(c,170).add(new V3(0,4,0)),1.7); const rs=renderScene, uc=updateCamera; renderScene=()=>{}; updateCamera=()=>{}; for(let i=0;i<16;i++){ window.__now=(window.__now||performance.now())+16.7; frame(window.__now); } renderScene=rs; }`;
exports.b2=`{ const rs=renderScene; renderScene=()=>{}; for(let i=0;i<55;i++){ window.__now+=16.7; frame(window.__now); } renderScene=rs; }`;
exports.stk=`player.root.visible=false; { const s=STACKS.filter(q=>q.R>32).sort((a,b)=>Math.hypot(a.x-1150,a.z-250)-Math.hypot(b.x-1150,b.z-250))[0]; cam(s.x+s.R*3,s.H*.75,s.z+s.R*2.6,s.x,s.H*.5,s.z,58); }`;

const KEYS=o=>`Object.assign(keys,${JSON.stringify(o)});`;
exports.w1=`document.getElementById('goD').click();`+RUN(40);
exports.sh1=`{ const F=fighters[0]; mouse.down=true; }`+RUN(14)+`mouse.down=false; { const F=fighters[0]; const y=F.yaw; const f=new V3(Math.sin(y),0,Math.cos(y)), r=new V3(Math.cos(y),0,-Math.sin(y)); cam(F.pos.x+f.x*9+r.x*9,F.pos.y+6,F.pos.z+f.z*9+r.z*9,F.pos.x+f.x*2,F.pos.y+4,F.pos.z+f.z*2,50); }`;
exports.sh0=`mouse.down=true;`+RUN(12)+`mouse.down=false;`;
exports.run30=RUN(30);
exports.dim=`{ const F=fighters[0]; const m=F.robot; F.g.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(F.g.matrixWorld).invert(); const f=v=>[v.x,v.y,v.z].map(q=>+q.toFixed(2)).join(','); let L=[]; m.traverse(o=>{ if(o.isMesh){ o.geometry.computeBoundingBox(); const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).applyMatrix4(inv); L.push('MESH '+o.name+' p='+o.parent.name+' '+(o.material.name)+' ['+f(b.min)+' | '+f(b.max)+'] skin='+!!o.isSkinnedMesh+' n='+o.geometry.attributes.position.count+' idx='+!!o.geometry.index); } else { const p=new V3().setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv); L.push('  '+o.name+' p='+(o.parent&&o.parent.name)+' '+f(p)+(o.isBone?' bone':'')); } }); console.log('#dim '+L.join(' ;; ')); }`;
exports.h0=`document.getElementById('goD').click();`+RUN(130);
exports.h1=`hgStep(1);`+RUN(110);
exports.h2=`hgPick(0); hgPick(1); hgPick(2);hgPick(3);`+RUN(130);
exports.h2b=`hgPick(5); hgPick(6);`+RUN(110);
exports.h3=`hgStep(2);`+RUN(130);
exports.h4=`hgPick(1); hgPick(3); hgPick(4);`+RUN(100);
exports.h5=`startRound();`+RUN(70);
exports.rb1=`{ const F=fighters[0]; const y=F.g.rotation.y; const f=(a,h,d)=>cam(F.pos.x+Math.sin(y+a)*d,F.pos.y+h,F.pos.z+Math.cos(y+a)*d,F.pos.x,F.pos.y+1.8,F.pos.z,38); f(.4,2.3,6); }`;
exports.rb2=exports.rb1.replace('f(.4,2.3,6)','f(1.6,2.3,6)'); exports.rb3=exports.rb1.replace('f(.4,2.3,6)','f(3.0,2.6,6)'); exports.rb4=exports.rb1.replace('f(.4,2.3,6)','f(-.5,1.6,5)');
exports.h2c=`HNG.yaw=2.4;HNG.idle=-5;HNG.dist=10;HNG.look.set(0,0,0);`+RUN(110);
exports.h2d=`HNG.yaw=.25;HNG.pit=0.0;HNG.idle=-5;HNG.dist=11;HNG.look.set(0,-.2,0);`+RUN(110);
exports.go1=`startRound();`+RUN(8); exports.go2=RUN(60);
exports.bd0=`{ const F=fighters[0], v=vehPos(0); const a=Math.atan2(F.pos.x-v.x,F.pos.z-v.z); F.pos.x=v.x+Math.sin(a)*10; F.pos.z=v.z+Math.cos(a)*10; startBoard(0); }`+RUN(12);
for(let i=1;i<12;i++) exports['bd'+i]=RUN(15);
exports.w60=RUN(60); exports.w61=exports.w60; exports.w62=exports.w60;
exports.hh=`document.getElementById('goA').click();`+RUN(20)+`hgPick(2);`+RUN(150);
exports.hh1=`hgStep(1); [0,1,2,3,4].forEach(hgPick);`+RUN(160);
exports.hh2=`HNG.yaw=.9;HNG.pit=.1;HNG.idle=-5;HNG.dist=13;HNG.look.set(0,0,0);`+RUN(100);
exports.hhs=`hgStep(2); hgPick(0); hgPick(3);`+RUN(130);
exports.hgo=`startRound();`+RUN(80);
exports.hb0=exports.bd0; 
exports.wa=`LIVE.autoNext=true; newMatch('D');`+RUN(500);
for(let i=1;i<40;i++) exports['wa'+i]=RUN(420);
exports.lg=`console.log('#log',LIVE.log.filter(x=>/VOC/.test(x)).join(' | '),'hp',player.parts?hpFrac(player).toFixed(2):'');`+RUN(1);
const JP=(k,h)=>`setMode(0,'saltando',{pos:new V3(CITY.x-500,${h},CITY.z+300),vel:new V3(40,0,-20),kind:'${k}'});`+RUN(60);
exports.s0=`LIVE.noHangar=true; document.getElementById('goD').click(); fighters[0].items={armor:true,helmet:true}; fighters[0].buyW='fuzil';`+RUN(20);
exports.jw=JP('wing',420); exports.jc=JP('chute',300);
exports.jx=`{ const F=fighters[0]; cam(F.pos.x+9,F.pos.y+5,F.pos.z+9,F.pos.x,F.pos.y+3,F.pos.z,60);}`;
exports.gr=`setMode(0,'morto'); fighters[0].alive=false; LIVE.mode[0]='navio'; setMode(0,'chao',{pos:new V3(CITY.x-20,CITY.y,CITY.z+60),yaw:2.6}); TPC.yaw=2.6;`+RUN(60);
exports.gr1=`mouse.down=true;`+RUN(20);
exports.gr2=`mouse.down=false; { const F=fighters[0]; const y=F.g.rotation.y; cam(F.pos.x+Math.sin(y-1.1)*11,F.pos.y+5,F.pos.z+Math.cos(y-1.1)*11,F.pos.x+Math.sin(y)*2,F.pos.y+3.2,F.pos.z+Math.cos(y)*2,46); }`;
exports.gr3=`keys.KeyW=true;`+RUN(40); exports.gr4=`{ const F=fighters[0]; const y=F.g.rotation.y; cam(F.pos.x+Math.sin(y-.8)*11,F.pos.y+5,F.pos.z+Math.cos(y-.8)*11,F.pos.x,F.pos.y+3.2,F.pos.z,46); }`;
exports.gr5=`keys.KeyW=false; mouse.right=true;`+RUN(40)+`mouse.right=false;`;
exports.hv=`setMode(0,'morto'); `;
exports.hf=`helis[0].items={guns:1,rockets:1,armor:1}; setMode(0,'heli',{pad:0}); helis[0].pos.y+=90; helis[0].landed=false; keys.KeyW=true; mouse.down=true;`+RUN(90)+`mouse.down=false;keys.KeyW=false;`;

exports.jy=`{ const F=fighters[0]; cam(F.pos.x-6,F.pos.y+9,F.pos.z-14,F.pos.x,F.pos.y+(F.jumping&&F.jumping.kind==='chute'?7:3),F.pos.z,60);}`; exports.jz=exports.jy;
exports.dbg=`{ const F=fighters[0], J=F.jumping; const s=J.gear.suit; s.geometry.computeBoundingBox(); console.log('#dbg',J.kind,s.visible,!!s.parent,s.parent===F.g,JSON.stringify(s.geometry.boundingBox),!!F.arms,F.sz,F.g.scale.x, camera.position.distanceTo(F.pos), F.g.visible); }`+RUN(1);
exports.a0=`LIVE.noHangar=true; document.getElementById('goA').click(); Object.assign(player.items,{guns:true,rockets:true,engine:true,armor:true,fuel:true}); player.utils=[{k:'missile',n:2},{k:'tailgun',n:2}];`+RUN(10)+`{ setMode(0,'aviao',{}); player.landState=null; player.parkPos=null; const e=planes.findIndex(p=>p.team!==player.team); setMode(e,'aviao',{}); window.__e=e; const E=planes[e]; const c=new V3(1900,260,300); const place=(p,x,y,z)=>{ p.landState=null; p.pos.set(x,y,z); p.q.setFromAxisAngle(AY,1.2); p.speed=70; p.throttle=.7; p.grace=9; p.vel.set(0,0,-1).applyQuaternion(p.q).multiplyScalar(70); p.svcDone=true; p.liftT=time; }; place(player,1900,260,300); place(E,1900-85,268,300-30); syncAim(player); }`+RUN(50);
exports.a1=`mouse.down=true;`+RUN(14)+`mouse.down=false;`;
exports.a2=`player.weapon=1; mouse.down=true;`+RUN(16)+`mouse.down=false;`;
exports.a3=`useUtil(player,0);`+RUN(20);
exports.a4=RUN(40); exports.a5=`camMode=1;`+RUN(30); exports.a6=`camMode=0; useUtil(player,1);`+RUN(30);
exports.a7=`{ player.root.updateMatrixWorld(true); const q=player.root.localToWorld(new V3(-6,2.6,-7)), w=player.root.localToWorld(new V3(0,.4,-.5)); cam(q.x,q.y,q.z,w.x,w.y,w.z,46); }`;
exports.a8=`{ const E=planes[window.__e]; E.root.updateMatrixWorld(true); const q=E.root.localToWorld(new V3(5,2.2,-7)), w=E.root.localToWorld(new V3(0,.3,0)); cam(q.x,q.y,q.z,w.x,w.y,w.z,46); }`;
exports.ga=`LIVE.start='solo'; newMatch('A','chao'); LIVE.noHangar=true;`+RUN(200);
const GV=(k)=>`{ const L=fighters.concat(GUARDS).filter(f=>f.alive&&f.spawned&&!f.jumping&&!f.deck); const F=L[${k}%L.length]; const y=F.yaw+2.5; const x=F.pos.x+Math.sin(y)*15, z=F.pos.z+Math.cos(y)*15; cam(x,mGroundY(x,z,F.pos.y+3)+6,z,F.pos.x,F.pos.y+3,F.pos.z,58); }`;
for(let i=0;i<8;i++) exports['gv'+i]=RUN(60)+GV(i*3+1);
exports.cv0=RUN(20)+`{ const F=civs.filter(c=>c.alive)[0]; cam(F.pos.x+10,F.pos.y+6,F.pos.z+10,F.pos.x,F.pos.y+3,F.pos.z,55); }`; exports.cv1=exports.cv0.replace('[0]','[7]'); exports.cv2=exports.cv0.replace('[0]','[14]');
exports.sA=`{ const s=sitePos(SITES[0]); cam(s.x-62,s.y+16,s.z+52,s.x,s.y-6,s.z,58); }`; exports.sB=`{ const s=sitePos(SITES[1]); cam(s.x+50,s.y+16,s.z+48,s.x,s.y-4,s.z,58); }`;
exports.sC=`cam(CITY.x+34,CITY.y+9,CITY.z+34,CITY.x-10,CITY.y+5,CITY.z-10,62);`; exports.sD=`cam(CITY.x-120,CITY.y+34,CITY.z+120,CITY.x,CITY.y+5,CITY.z,58);`;
exports.pf=`{ const rs=renderScene; renderScene=()=>{}; const names=['liveUpdate','hud','equipTick','pilotsTick','crewTick','updateCamera','baseDefense','vegTick','liveSync','meleeUpdate','cityUpdate','updateBullets','liveHudExtra','liveSteps','robotTick','civUpdate','gunnerVisuals','cartoonTick','bombOnBack','guardsUpdate','holdGun']; const T={}; const O={}; for(const n of names){ try{ const f=eval(n); O[n]=f; T[n]=0; eval(n+'=function(...a){ const t=performance.now(); const r=O["'+n+'"].apply(this,a); T["'+n+'"]+=performance.now()-t; return r; }'); }catch(e){} } const t0=performance.now(); const N=240; for(let i=0;i<N;i++){ window.__now=(window.__now||performance.now())+16.7; frame(window.__now); } const tt=(performance.now()-t0)/N; for(const n in O) eval(n+'=O["'+n+'"]'); renderScene=rs; let vis=0,mesh=0; scene.traverseVisible(o=>{ if(o.isMesh){ mesh++; } }); console.log('#pf ms/quadro',tt.toFixed(2),'malhas visíveis',mesh,Object.entries(T).map(e=>[e[0],e[1]/N]).sort((a,b)=>b[1]-a[1]).slice(0,14).map(e=>e[0]+' '+e[1].toFixed(2)).join(' | ')); const by={}; scene.traverseVisible(o=>{ if(o.isMesh){ let p=o; while(p.parent&&p.parent!==scene) p=p.parent; const i=planes.findIndex(q=>q.root===p), j=fighters.findIndex(q=>q.g===p), k=helis.findIndex(q=>q.root===p), b=Object.values(BASES).findIndex(q=>q.g===p), c=civs.findIndex(q=>q.g===p), g=GUARDS.findIndex(q=>q.g===p); const n=i>=0?'avioes':j>=0?'soldados':k>=0?'helis':b>=0?'navios':c>=0?'civis':g>=0?'guardas':'resto'; by[n]=(by[n]||0)+1; } }); console.log('#mal',JSON.stringify(by)); }`;
exports.pf2=exports.pf;
exports.rs=`const by={}; scene.traverseVisible(o=>{ if(o.isMesh){ let p=o; while(p.parent&&p.parent!==scene) p=p.parent; if([...planes,...helis].some(q=>q.root===p)||fighters.some(q=>q.g===p)||Object.values(BASES).some(q=>q.g===p)) return; const n=(p.name||p.type)+':'+p.children.length+'@'+p.position.toArray().map(Math.round); by[n]=(by[n]||0)+1; } }); console.log('#rs',JSON.stringify(Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,30)));`;
exports.dc=`{ renderScene(); console.log('#calls',JSON.stringify(FX.info||{}),renderer.info.render.calls); const hide=(n,L)=>{ const v=L.map(o=>o.visible); L.forEach(o=>o.visible=false); renderScene(); const c=(FX.info&&FX.info.calls)||renderer.info.render.calls; L.forEach((o,i)=>o.visible=v[i]); console.log('#sem '+n,c); }; hide('avioes',planes.map(p=>p.root)); hide('soldados',fighters.map(p=>p.g)); hide('helis',helis.map(p=>p.root)); hide('equipe',Object.values(BASES).flatMap(b=>(b.robots||[]).map(r=>r.g))); hide('navios',Object.values(BASES).map(b=>b.g)); hide('cidade',[city.group||city.g||new THREE.Group()]); const s=sun.castShadow; sun.castShadow=false; renderScene(); console.log('#sem sombra',(FX.info&&FX.info.calls)); sun.castShadow=s; }`;
exports.dc2=exports.dc; exports.dc3=exports.dc;
exports.er=`planes[3].kills=4;planes[5].kills=2;planes[12].kills=3;LIVE.k0=[];endRound('D','BOMBA DESARMADA!');`+RUN(50); exports.go=`R.mA=3;R.mE=1; gameOver();`+RUN(60);
const GUN=(r)=>`{ const i=LIVE.role.findIndex((x,k)=>x==='${r}'&&k>0); const g=planes.findIndex((p,k)=>k!==i&&k>0&&p.team===planes[i].team&&LIVE.mode[k]==='navio'); LIVE.role[g]='${r==='heli'?'heli_art':'bi_art'}'; LIVE.veh[g]='gun'; LIVE.host[g]=i; const h='${r}'==='heli'; setMode(i,h?'heli':'aviao',{deck:true}); setMode(g,'passageiro',{deck:true}); window.__hb=h?helis[i]:planes[i]; const V=window.__hb; if(!h){ V.landState=null; V.pos.set(-1700,360,1900); V.q.setFromAxisAngle(AY,1.2); V.speed=70; V.throttle=.7; V.grace=9; V.liftT=time; } else { V.landed=false; V.pos.set(1900,200,300); V.sc=HELI_SC; } }`+RUN(30)+`{ const V=window.__hb; V.root.updateMatrixWorld(true); const h=V instanceof Heli; const q=V.root.localToWorld(h?new V3(8,2,-3):new V3(5,3,5.5)), w=V.root.localToWorld(h?new V3(1,0,0):new V3(0,1,.8)); cam(q.x,q.y,q.z,w.x,w.y,w.z,46); }`;
exports.g1=GUN('biplace'); exports.g2=GUN('heli');
exports.hg3=`LIVE.noHangar=false; document.getElementById('goD').click();`+RUN(20)+`hgPick(3);`+RUN(80)+`hgStep(1);`+RUN(60);
/* física: explosão nos tambores, casa caindo, barriga no chão, raspão de asa, curva com G, rotor na água/terra, destroços */
const PLN=(x,y,z,yaw,sp,ex)=>`{ const p=planes[1]; if(LIVE.mode[1]!=='aviao'){ fighters[1].deck=null; fighters[1].jumping=null; LIVE.brd&&(LIVE.brd=[]); setMode(1,'aviao',{deck:true}); } p.alive||p.spawn(new V3(0,300,0),0); p.unmanned=false; p.root.visible=true; p.landState=null; p.pos.set(${x},${y},${z}); p.q.setFromAxisAngle(AY,${yaw}); p.speed=${sp}; p.vel.set(0,0,-1).applyQuaternion(p.q).multiplyScalar(${sp}); p._fr=time; p.liftT=-99; p.throttle=.8; p.grace=0; window.__P=p; ai=function(b){ if(b!==p) return; b.in.pitch=window.__pi||0; b.in.roll=window.__ro||0; }; ${ex||''} }`;
const PHC=`{ const b=__D.p0; let bx=null,bd=-1; for(let a=0;a<6.28;a+=.26){ const x=b.x+Math.cos(a)*25, z=b.z+Math.sin(a)*25; let m=99; for(let u=.15;u<=1.1;u+=.08) for(const o of COL){ if(o.dyn||o.y1<CITY.y+2) continue; const X=b.x+(x-b.x)*u, Z=b.z+(z-b.z)*u; m=Math.min(m,Math.max(Math.abs(X-o.x)-o.hx,Math.abs(Z-o.z)-o.hz)); } if(m>bd){ bd=m; bx=[x,z]; } } cam(bx[0],CITY.y+9,bx[1],b.x,CITY.y+3.5,b.z,62); }`;
exports.ph0=`window.__D=DYN.filter(b=>b.drum&&b.p.y<CITY.y+3).map(b=>[b,DYN.filter(c=>c.p.distanceTo(b.p)<14).length]).sort((a,b)=>b[1]-a[1])[0][0];`+PHC;
exports.ph1=`explode(new V3(__D.p.x+2,CITY.y+1,__D.p.z+2),1.1);`+RUN(20)+PHC; exports.ph2=RUN(30)+PHC; exports.ph3=RUN(240)+PHC;
const PCC=`{ const h=__H; cam(CITY.x+h.x+34,CITY.y+17,CITY.z+h.z+30,CITY.x+h.x,CITY.y+4,CITY.z+h.z,58); }`;
exports.pc0=`window.__H=city.houses.filter(h=>h.alive&&h.hp===5)[9]; collapseHouse(__H);`+RUN(40)+PCC; exports.pc1=RUN(32)+PCC; exports.pc2=RUN(200)+PCC;
exports.pg0=PLN(-1700,360,1900,1.2,85,'window.__pi=1; p.mouseAim=true; window.__ro=0; p.q.multiply(new Q().setFromAxisAngle(AZ,1.2));')+RUN(28)+`{ const V=__P; V.root.updateMatrixWorld(true); const q=V.root.localToWorld(new V3(4,5,11)), w=V.root.localToWorld(new V3(0,0,-1)); cam(q.x,q.y,q.z,w.x,w.y,w.z,55); console.log('#G',V.gl.toFixed(1),'flex',V.fx.toFixed(3),'v',V.speed.toFixed(0)); }`;
const FL_=`(()=>{ for(let x=-2600;x<2600;x+=60) for(let z=-2200;z<2200;z+=60){ const h=terrainH(x,z); if(h<5||h>120||Math.hypot(x-CITY.x,z-CITY.z)<430) continue; let g=true; for(let a=-60;a<=200&&g;a+=20) for(const s of [-16,0,16]) if(Math.abs(terrainH(x+s,z-a)-h)>5||treesNear(x+s,z-a)&&treesNear(x+s,z-a).some(t=>Math.hypot(t[0]-x-s,t[1]-z+a)<14)) g=false; if(g) return [x,z,h]; } return null; })()`;
exports.pb0=`window.__f=${FL_}; console.log('#campo',__f);`+PLN('__f[0]','__f[2]+4','__f[1]',0,58,'p.throttle=0; window.__pi=0; window.__ro=0; p.vel.y=-6;')+RUN(26)+`{ const p=__P.pos; cam(p.x+22,p.y+7,p.z-16,p.x,p.y,p.z,55); console.log('#v',__P.speed,__P.gnd,__P.alive); }`; exports.pb1=RUN(30)+`{ const p=__P.pos; cam(p.x+22,p.y+7,p.z-16,p.x,p.y,p.z,55); console.log('#v',__P.speed,__P.gnd,__P.alive); }`; exports.pb2=RUN(150)+`{ const p=__P.pos; cam(p.x+26,p.y+10,p.z-20,p.x,p.y,p.z,60); console.log('#deb',debris.length,debris.filter(d=>d.rb&&d.rb.sleep).length); }`;
exports.pw0=PLN(-3000,2.9,2300,0,80,'p.throttle=1; window.__pi=0; window.__ro=0; p.q.multiply(new Q().setFromAxisAngle(AZ,.30));')+RUN(7)+`{ const p=__P.pos; cam(p.x-20,p.y+5,p.z-22,p.x,p.y,p.z,55); console.log('#v',__P.speed,__P.alive,terrainH(p.x,p.z)); }`;
const HC=(gy)=>`{ const h=__he; cam(h.pos.x+22,${gy}+7,h.pos.z+20,h.pos.x,h.pos.y-1,h.pos.z,60); console.log('#h',h.alive,h.pos.y.toFixed(1),h.vel.length().toFixed(1),h.landed); }`;
exports.pr0=`{ if(LIVE.mode[2]!=='heli'){ fighters[2].deck=null; setMode(2,'heli',{deck:true}); } const h=helis[2]; h.root.visible=true; h.alive=true; h.landed=false; h.fromDeck=false; h.pos.set(-3000,14,2300); h.vel.set(0,0,0); h.rotW=28; heliAI=function(q){ q.in.fwd=q.in.side=q.in.yaw=0; q.in.up=q===h?0:.3; q.in.fire=false; }; window.__he=h; }`+RUN(80)+HC('0'); exports.pr1=`{ const h=__he; h.pos.set(CITY.x+10,CITY.y+11,CITY.z+10); h.vel.set(0,0,0); }`+RUN(80)+HC('CITY.y');
exports.pr2=`heliAI=function(q){ q.in.fwd=q===__he?1:0; q.in.side=q.in.yaw=0; q.in.up=0; }; __he.pos.y+=40;`+RUN(45)+HC('__he.pos.y-6'); exports.pr3=RUN(120)+`heliAI=function(q){ q.in.fwd=0; q.in.side=q===__he?1:0; q.in.up=0; };`+RUN(40)+HC('__he.pos.y-6');
exports.pfx=`for(let k=0;k<10;k++){ const h=city.houses.filter(h=>h.alive&&h.hp)[k*3]; collapseHouse(h); } console.log('#pedaços',FL.n,'corpos',DYN.filter(b=>!b.sleep).length);`+RUN(3)+exports.pf.replace("const names=['liveUpdate'","const names=['updateDebris','flakesTick','dynTick','liveUpdate'")+`console.log('#depois',FL.n,DYN.filter(b=>!b.sleep).length,debris.length);`;
const HOLD=(n,c)=>`{ const u0=updateCamera; updateCamera=()=>{ ${c} }; `+RUN(n)+` updateCamera=u0; ${c} }`;
exports.wt0=PLN(-3000,7,2300,0,80,'p.throttle=1; window.__pi=0; window.__ro=0;')+HOLD(60,`{ const p=__P.pos; cam(p.x-15,p.y+4,p.z-26,p.x,p.y-1,p.z+8,60); }`);
exports.pr4=exports.pr0+HOLD(100,`{ const h=__he; cam(h.pos.x+24,8,h.pos.z+22,h.pos.x,7,h.pos.z,60); }`);
exports.pr5=`{ const h=__he; const f=${FL_}; h.pos.set(f[0],f[2]+9,f[1]); h.vel.set(0,0,0); }`+HOLD(100,`{ const h=__he; cam(h.pos.x+24,h.pos.y+1,h.pos.z-22,h.pos.x,h.pos.y-3,h.pos.z,60); }`);
exports.cs=`{ const i=fighters.findIndex((f,k)=>k>0&&f.alive&&LIVE.mode[k]==='chao'); }`;
exports.mt=`console.log('#mt',LIVE.role.slice(0,20).join(','),'hosts',LIVE.host.join(','),hgMate(),LIVE.mode[hgMate()],fighters[Math.max(0,hgMate())].pos.toArray().map(v=>v.toFixed(0)),planes[0].root.position.toArray().map(v=>v.toFixed(0)));`;
exports.r0=`HNG.yaw=2.0;HNG.pit=.42;HNG.idle=-9;HNG.dist=7.5;HNG.look.set(0,.8,1.9);`+RUN(110);
exports.bg0=`document.getElementById('goD').click();`+RUN(60)+`hgPick(1);`+RUN(130)+exports.mt; 
exports.bg1=`startRound();`+RUN(20)+`{ window.__bc=()=>{ const p=planes[0]; p.root.updateMatrixWorld(true); const q=p.root.localToWorld(new V3(7,3.2,6.5)), w=p.root.localToWorld(new V3(0,.6,1.4)); cam(q.x,q.y,q.z,w.x,w.y,w.z,40); }; __bc(); console.log('#g',LIVE.mode[2],!!LIVE.brd[2]); }`; for(let i=2;i<9;i++) exports['bg'+i]=RUN(i<4?34:26)+`__bc(); console.log('#g',LIVE.mode[2],!!LIVE.brd[2],fighters[2].brdClip,planes[0].alive);`;
exports.cy0=`cam(CITY.x-330,CITY.y+120,CITY.z+300,CITY.x,CITY.y+15,CITY.z,50);`; exports.cy1=`cam(CITY.x+8,CITY.y+9,CITY.z+190,CITY.x,CITY.y+22,CITY.z,62);`; exports.cy2=`cam(CITY.x+110,CITY.y+38,CITY.z+150,CITY.x+20,CITY.y+22,CITY.z+20,55);`; exports.cy3=`cam(CITY.x-20,CITY.y+8,CITY.z+40,CITY.x-40,CITY.y+24,CITY.z+90,66);`; exports.cy4=`cam(CITY.x+60,CITY.y+8,CITY.z+8,CITY.x+78,CITY.y+20,CITY.z+60,66);`; exports.cy5=`cam(CITY.x+20,CITY.y+70,CITY.z-20,CITY.x+80,CITY.y+20,CITY.z+110,60);`;
exports.bg9=exports.bg8;
exports.bg10=exports.bg8;
exports.bg11=exports.bg8;
exports.sn=`hgStep(2); hgPick(2); hgPick(3); hgPick(4);`+RUN(140);
exports.sn1=`{ const F=fighters[1]; F.weapon='sniper'; F.setWeapon&&F.setWeapon('sniper'); }`+RUN(30)+`{ const F=fighters[1], y=F.yaw+2.4; cam(F.pos.x+Math.sin(y)*11,F.pos.y+5,F.pos.z+Math.cos(y)*11,F.pos.x,F.pos.y+3,F.pos.z,45); }`;
const SNV=(a)=>`{ const F=fighters[1]; meleeAI=()=>{}; F.in.x=F.in.z=0; F.in.crouch=false; F.setWeapon('sniper'); F.trig=false; F.ai.see=null; }`+RUN(60)+`{ const F=fighters[1], y=F.yaw+${a}; cam(F.pos.x+Math.sin(y)*12,F.pos.y+4.5,F.pos.z+Math.cos(y)*12,F.pos.x,F.pos.y+3,F.pos.z,40); console.log('#s',F.gunG.position.toArray().map(v=>v.toFixed(2)).join(),F.g.scale.x,F.brdClip,F.showOff,F.aimW,F.crouch,F.deck,LIVE.mode[1]); }`;
exports.sr=`startRound();`+RUN(200); exports.sn2=SNV(.5); exports.sn3=SNV(1.6); exports.sn4=`{ const F=fighters[1]; F.shotT=time+99; }`+SNV(.9);
exports.dt=`{ const I=renderer.info; I.autoReset=false; const cnt=()=>{ I.reset(); renderScene(); return I.render.calls; }; renderer.shadowMap.needsUpdate=true; const base=cnt(); console.log('#total com sombra',base); const T=(n,L)=>{ L=L.filter(Boolean); const v=L.map(o=>o.visible); L.forEach(o=>o.visible=false); renderer.shadowMap.needsUpdate=true; const c=cnt(); L.forEach((o,i)=>o.visible=v[i]); console.log('#',n,base-c); }; T('soldados',fighters.map(f=>f.g)); T('civis',civs.map(c=>c.g)); T('guardas',GUARDS.map(c=>c.g)); T('casas',city.houses.map(h=>h.g)); T('cidade',[city.g]); T('veg',VEG.flatMap(v=>[v.hi,v.lo])); T('avioes',planes.map(p=>p.root)); T('helis',helis.map(p=>p.root)); T('navios',Object.values(BASES).map(b=>b.g)); T('arena',[arenaProps]); I.autoReset=true; const rest={}; scene.children.forEach(o=>{ if(!o.visible) return; let n=0; o.traverseVisible(m=>{ if(m.isMesh||m.isPoints) n++; }); if(n) rest[o.uuid.slice(0,4)+':'+o.type+':'+(o.name||'')]=n; }); console.log('#filhos',Object.values(rest).length,JSON.stringify(Object.entries(rest).sort((a,b)=>b[1]-a[1]).slice(0,12))); }`;

const CARV=(k,a,d,h,f)=>`{ const b=DYN.filter(o=>o.car)[${k}]; cam(b.p.x+Math.sin(${a})*${d},b.p.y+${h},b.p.z+Math.cos(${a})*${d},b.p.x,b.p.y+1,b.p.z,${f}); }`;
exports.cr0=CARV(0,.8,17,6,45); exports.cr1=CARV(0,3.9,13,3,45);
exports.cr2=`{ const b=DYN.filter(o=>o.car)[0]; physBlast(new V3(b.p.x+2.6,CITY.y+.5,b.p.z+1),14,1.2); }`+RUN(22)+CARV(0,.8,26,9,50);
exports.cr3=RUN(40)+CARV(0,.8,26,9,50); exports.cr4=RUN(260)+CARV(0,.8,22,8,50);
exports.sp0=`RND.sup.length=0; supDrop(); console.log('#sup',RND.sup.length);`+RUN(60)+`{ const s=RND.sup[0], p=(s.b&&s.b.p)||s.p||s.g.position; cam(p.x+16,p.y+4,p.z+16,p.x,p.y+3,p.z,55); }`;

exports.rv0=`{ const F=fighters[0]; F.die&&F.die(null,'teste'); }`+RUN(150);
exports.rv1=RUN(560); exports.rv2=RUN(300);

const WLK=(n,x,z,w)=>`{ const F=fighters[1]; meleeAI=(f)=>{ f.in.x=0; f.in.z=0; if(f===fighters[1]){ f.in.x=${x}; f.in.z=${z}; f.in.walk=${w}; f.hp=100; } }; }`+RUN(n)+`{ const F=fighters[1], y=F.yaw+1.57; cam(F.pos.x+Math.sin(y)*10,F.pos.y+3,F.pos.z+Math.cos(y)*10,F.pos.x,F.pos.y+2.2,F.pos.z,42); console.log('#v',Math.hypot(F.vel.x,F.vel.z).toFixed(1),F.pos.y.toFixed(2)); }`;
exports.wk0=`{ const F=fighters[1]; F.pos.set(CITY.x,mGroundY(CITY.x,CITY.z+60,CITY.y+3),CITY.z+60); F.yaw=0; }`+WLK(50,0,1,false);
for(let i=1;i<6;i++) exports['wk'+i]=WLK(5,0,1,false);
exports.wk6=WLK(40,1,0,false); exports.wk7=WLK(6,1,0,false); exports.wk8=WLK(40,0,1,true);

const HV=(a,d,y,ly,f)=>`{ const h=window.__H, X=CITY.x+h.x, Z=CITY.z+h.z; cam(X+Math.sin(${a})*${d},CITY.y+${y},Z+Math.cos(${a})*${d},X,CITY.y+${ly},Z,${f||50}); console.log('#w',WRK.length,'corpos',WB.length,'vivo',h.alive,h.W&&h.W.C.length); }`;
const HIT=(a,y,sc)=>`{ const h=window.__H; explode(new V3(CITY.x+h.x+Math.sin(${a})*(h.hx+.5),CITY.y+${y},CITY.z+h.z+Math.cos(${a})*(h.hz+.5)),${sc}); }`;
exports.ha0=`window.__H=city.houses.filter(h=>h.alive&&h.hp===5)[9]; __H.hp=30; wreckHit(__H,new V3(CITY.x+__H.x+__H.hx,CITY.y+7,CITY.z+__H.z+__H.hz*.3),4.2,9,11);`+RUN(9)+HV(.9,34,13,5);
exports.ha1=RUN(120)+HV(.9,34,13,5);
exports.ha2=`collapseHouse(__H);`+RUN(24)+HV(.9,38,14,4); exports.ha3=RUN(22)+HV(.9,38,14,4); exports.ha4=RUN(30)+HV(.9,38,14,4); exports.ha5=RUN(260)+HV(.9,34,13,2);
exports.tw0=`window.__H=city.houses.filter(h=>h.tower&&h.h>40)[1]; console.log('#t',__H.h,__H.hp,__H.hx);`+HIT(.8,28,.7)+RUN(40)+HV(.8,95,34,22);
exports.tw1=`__H.wp=new V3(CITY.x+__H.x+__H.hx,CITY.y+6,CITY.z+__H.z+3); collapseHouse(__H);`+RUN(70)+HV(-.7,105,36,22); exports.tw2=RUN(40)+HV(-.7,105,36,20); exports.tw3=RUN(35)+HV(-.7,105,36,18); exports.tw4=RUN(40)+HV(-.7,105,36,15); exports.tw5=RUN(300)+HV(-.7,85,26,8);

const JC=(d,h,a,f)=>`{ const F=fighters[window.__J], y=F.yaw+(${a}); cam(F.pos.x+Math.sin(y)*${d},F.pos.y+${h},F.pos.z+Math.cos(y)*${d},F.pos.x,F.pos.y+${f?2:0},F.pos.z,55); }`;
exports.jw0=`LIVE.start='navio'; newMatch('A'); LIVE.noHangar=true;`+RUN(20)+`startRound();`+RUN(80)+`{ const i=planes.findIndex(p=>p.team==='D'); window.__J=i; setMode(i,'saltando',{pos:new V3(CITY.x+900,CITY.y+620,CITY.z+500),vel:new V3(-60,0,-30),hp:100}); player.alive=true; player.landState=null; LIVE.mode[0]='aviao'; player.pos.set(CITY.x+1010,CITY.y+650,CITY.z+560); player.vel.set(-80,-5,-40); player.speed=90; player.q.setFromUnitVectors(new V3(0,0,-1),new V3(-.86,-.12,-.47).normalize()); keys.x=0; }`+RUN(40);
exports.jw1=RUN(30)+JC(13,4,2.3);
exports.jc0=`{ const i=planes.findIndex((p,k)=>p.team==='D'&&k!==window.__J); window.__J=i; setMode(i,'saltando',{pos:new V3(CITY.x+60,CITY.y+200,CITY.z+60),vel:new V3(-20,-5,0),hp:100,kind:'chute'}); }`+RUN(60)+JC(24,8,1.4,1);
exports.jc1=`chuteTear(window.__J,9);`+RUN(40)+JC(24,8,1.4,1);

const RG=`cam(CITY.x+0,CITY.y+8,CITY.z+34,CITY.x+0,CITY.y+3,CITY.z+12,50);`;
exports.rg0=`meleeAI=()=>{}; [[-7,12],[0,12],[7,12]].forEach((q,k)=>{ const g=GUARDS[k]; g.alive||0; g.pos.set(CITY.x+q[0],mGroundY(CITY.x+q[0],CITY.z+q[1],CITY.y+3),CITY.z+q[1]); g.vel.set(0,0,0); });`+RUN(3)+RG;
exports.rg1=`GUARDS.slice(0,3).forEach((g,k)=>{ g.hitDirV.set(k-1,0,-1).normalize(); g.lastDmg=60; g.hp=0; g.die(null,'tiro'); }); `+RUN(16)+RG; exports.rg2=RUN(22)+RG; exports.rg3=RUN(140)+RG;
exports.ex0=`explode(new V3(CITY.x+2,CITY.y+1,CITY.z+16),1);`+RUN(10)+`cam(CITY.x+10,CITY.y+14,CITY.z+72,CITY.x+4,CITY.y+7,CITY.z+16,55);`; exports.ex1=RUN(18)+`cam(CITY.x+10,CITY.y+14,CITY.z+72,CITY.x+4,CITY.y+7,CITY.z+16,55);`;
exports.mk0=`{ const i=planes.findIndex(p=>p.team==='D'); setMode(i,'saltando',{pos:new V3(CITY.x+700,CITY.y+500,CITY.z+500),vel:new V3(-60,0,-30),hp:100}); newer=0; }`.replace(' newer=0;','')+`LIVE.mode[0]='aviao'; player.alive=true; player.landState=null; { const f=fighters.find(f=>f.jumping); player.q.setFromAxisAngle(new V3(0,1,0),Math.PI/2); player.pos.copy(f.pos).add(new V3(150,6,-20)); player.vel.set(-70,0,0); player.speed=70; camQ.copy(player.q); }`+RUN(14)+`console.log('#mk',HMK.length,HMK[0]&&HMK[0].style.cssText,HMK[0]&&HMK[0].className,pMode(),R.phase);`;

const RC=`{ const g=GUARDS[1], b=g.rag&&g.rag.b, p=b?b.p:g.pos; cam(p.x+9,p.y+5,p.z+5,p.x,p.y-.5,p.z,45); console.log('#r',p.y-pGround(p.x,p.z,p.y)); }`;
exports.rh0=exports.rg1.replace(RG,'')+RC; exports.rh1=RUN(16)+RC; exports.rh2=RUN(20)+RC; exports.rh3=RUN(160)+RC;
exports.wd0=`{ window.__H=city.houses.filter(h=>h.tower&&h.alive)[3]; for(const h of city.houses.filter(h=>h.tower).slice(2,7)) wreckHit(h,new V3(CITY.x+h.x+h.hx,CITY.y+h.h*.5,CITY.z+h.z),3.5,9,8); }`+RUN(200)+`{ const h=window.__H; cam(CITY.x+h.x+62,CITY.y+26,CITY.z+h.z+28,CITY.x+h.x,CITY.y+h.h*.42,CITY.z+h.z,52); }`;
exports.wd1=`{ const h=city.houses.filter(h=>h.tower)[5]; cam(CITY.x+h.x+62,CITY.y+26,CITY.z+h.z-28,CITY.x+h.x,CITY.y+h.h*.42,CITY.z+h.z,52); }`;

const NV=(v)=>`NIGHT.to=0; NIGHT.v=${v}; nightTick=(function(t0){ return function(dt){ const v=NIGHT.v; NIGHT.to=v; t0(dt); NIGHT.v=v; }; })(window.__nt||(window.__nt=nightTick)); nightApply();`;
const C1=`cam(CITY.x+14,CITY.y+9,CITY.z+96,CITY.x-14,CITY.y+14,CITY.z+20,62);`, C2=`cam(CITY.x-20,CITY.y+7,CITY.z+44,CITY.x-60,CITY.y+10,CITY.z+62,62);`, C3=`cam(CITY.x+230,CITY.y+110,CITY.z+260,CITY.x,CITY.y+10,CITY.z,55);`;
[['d',0],['s',.3],['m',.44],['n',1]].forEach(([k,v])=>{ exports['n'+k+'1']=NV(v)+RUN(30)+C1; exports['n'+k+'2']=RUN(4)+C2; exports['n'+k+'3']=RUN(2)+C3; });

const SOLO=`fighters.forEach((f,i)=>{ if(i){ f.alive=false; f.spawned=false; f.g.visible=false; } }); GUARDS.forEach((g,k)=>{ if(k>2) g.g.visible=false; });`;
const AT=(x,z,yaw)=>`{ const F=fighters[0]; F.vt=null; F.pos.set(CITY.x+${x},CITY.y+.25,CITY.z+${z}); F.vel.set(0,0,0); F.yaw=${yaw}; F.hp=100; F.alive=true; TPC.init=F.g; TPC.yaw=${yaw}; TPC.p=-.12; TPC.pos=null; }`;
const WL=`(window.__W||(window.__W=COL.filter(o=>!o.house&&!o.dyn&&!o.ob&&!o.r&&o.y0<CITY.y+1&&o.y1-CITY.y>5&&o.y1-CITY.y<8&&Math.min(o.hx,o.hz)<1.4).filter(o=>{ const t=o.hx<o.hz; for(let k=3;k<16;k+=2){ const x=o.x-(t?k:0), z=o.z-(t?0:k); if(COL.some(q=>q!==o&&q.y1>CITY.y+2&&mvBox(x,z,2.4,q))||RAMPS.some(r=>Math.abs(x-r.x)<r.hx+2&&Math.abs(z-r.z)<r.hz+2)) return false; } return true; })[0]))`;
exports.mv0=`meleeAI=()=>{};`+SOLO+`{ const o=${WL}, tx=o.hx<o.hz; window.__d=tx?[1,0]:[0,1]; const F=fighters[0]; F.vt=null; F.hp=1e9; F.pos.set(o.x-__d[0]*14,CITY.y+.25,o.z-__d[1]*14); F.yaw=Math.atan2(__d[0],__d[1]); TPC.init=F.g; TPC.yaw=F.yaw; TPC.p=-.12; TPC.pos=null; F.setWeapon('fuzil'); keys.KeyW=true; }`+RUN(22);
const SIDE=`{ const F=fighters[0]; cam(F.pos.x+__d[1]*15-__d[0]*2,F.pos.y+3.5,F.pos.z+__d[0]*15-__d[1]*2,F.pos.x,F.pos.y+3.2,F.pos.z,48); }`;
exports.mv1=SIDE; for(let i=2;i<7;i++) exports['mv'+i]=RUN(i===2?14:9)+SIDE;
exports.mv7=`keys.KeyW=false;`+RUN(30)+SIDE;
exports.sq0=`{ const F=fighters[0]; F.setWeapon('sniper'); F.weapon='sniper'; }`+AT(4,70,Math.PI)+RUN(40);
exports.sq1=`mouse.right=true;`+RUN(50); exports.sq2=`{ const F=fighters[0],y=F.yaw+1.2; cam(F.pos.x+Math.sin(y)*12,F.pos.y+4.4,F.pos.z+Math.cos(y)*12,F.pos.x,F.pos.y+3,F.pos.z,40); }`;
exports.sq3=`mouse.right=false; { const F=fighters[0]; F.setWeapon('fuzil'); F.weapon='fuzil'; }`+RUN(60)+`{ const F=fighters[0],y=F.yaw+.8; cam(F.pos.x+Math.sin(y)*12,F.pos.y+4.4,F.pos.z+Math.cos(y)*12,F.pos.x,F.pos.y+3,F.pos.z,40); }`;
exports.gr1=`{ const s=SITES[0]; cam(CITY.x+s.x+20,CITY.y+s.y+8,CITY.z+s.z+26,CITY.x+s.x,CITY.y+s.y+1,CITY.z+s.z,60); }`; exports.gr2=NV(1)+RUN(60)+`{ const s=SITES[0]; cam(CITY.x+s.x+20,CITY.y+s.y+8,CITY.z+s.z+26,CITY.x+s.x,CITY.y+s.y+1,CITY.z+s.z,60); }`; exports.gr3=RUN(30)+`cam(CITY.x+30,CITY.y+9,CITY.z+98,CITY.x+80,CITY.y+9,CITY.z+90,62);`;
exports.aa0=NV(.42)+RUN(4)+`cam(CITY.x+900,CITY.y+260,CITY.z+500,CITY.x-300,CITY.y+80,CITY.z+100,62);`; exports.aa1=NV(1)+RUN(4)+`cam(CITY.x-700,CITY.y+260,CITY.z-900,CITY.x+100,CITY.y+60,CITY.z+200,62);`; exports.aa2=NV(.38)+RUN(4)+`cam(CITY.x-500,CITY.y+90,CITY.z-420,CITY.x+700,CITY.y+110,CITY.z+420,62);`;
exports.aa3=NV(1)+`explode(new V3(CITY.x+4,CITY.y+2,CITY.z+44),.8);`+RUN(9)+`cam(CITY.x+16,CITY.y+8,CITY.z+92,CITY.x-4,CITY.y+8,CITY.z+20,60);`;

exports.dd=`{ const I=renderer.info; I.autoReset=false; const cnt=(sh)=>{ I.reset(); const sm=renderer.shadowMap; const a=sun.castShadow; sun.shadow.needsUpdate=true; shN=sh?0:1; renderScene(); return [I.render.calls,(I.render.triangles/1e6).toFixed(2)]; }; cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); const A=cnt(1),B=cnt(0); console.log('#com sombra',A.join(' '),'sem',B.join(' ')); const T=(n,L)=>{ L=L.filter(o=>o&&o.visible); L.forEach(o=>o.visible=false); const a=cnt(1),b=cnt(0); L.forEach(o=>o.visible=true); console.log('#',n,'total',A[0]-a[0],(A[1]-a[1]).toFixed(2),'| cena',B[0]-b[0],(B[1]-b[1]).toFixed(2)); }; T('soldados',fighters.map(f=>f.g)); T('guardas',GUARDS.map(c=>c.g)); T('civis',civs.map(c=>c.g)); T('cidade',[city.g]); T('veg',VEG.flatMap(v=>[v.hi,v.lo])); T('capim',CGRASS); T('avioes',planes.map(p=>p.root)); T('helis',helis.map(p=>p.root)); T('navios',Object.values(BASES).map(b=>b.g)); T('arena',[arenaProps]); T('dyn',[DYS.car,DYS.dm,DYS.dr,DYS.cm]); T('entulho',WRK.flatMap(w=>w.meshes)); const g=fighters.find(f=>f.alive&&f.g.visible&&f.robo); const M=[]; g&&g.g.traverseVisible(o=>{ if(o.isMesh) M.push(o.name+'/'+(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3+(o.castShadow?'S':'')); }); console.log('#um soldado',M.join(' ')); const cg=[]; city.g.traverseVisible(o=>{ if(o.isMesh) cg.push(o); }); console.log('#cidade malhas',cg.length,cg.map(o=>(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*(o.count||1)|0).sort((a,b)=>b-a).slice(0,20).join(' ')); I.autoReset=true; }`;
exports.dv=`{ cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); renderScene(); const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)); const C={}; const add=(k,o)=>{ const c=C[k]||(C[k]=[0,0]); c[0]++; c[1]+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)/1e6; }; const vs=new Map(); VEG.forEach(v=>{ if(v.hi) vs.set(v.hi,'veg-hi'+v.near); if(v.lo) vs.set(v.lo,'veg-lo'); }); scene.children.forEach(r=>{ let nm=null; r.traverseVisible(o=>{ if(!(o.isMesh||o.isPoints||o.isLine)) return; if(o.frustumCulled){ if(!fr.intersectsObject(o)) return; } let k=vs.get(o)||(r===city.g?'city':r===arenaProps?'arena':fighters.some(f=>f.g===r)?'fig':GUARDS.some(f=>f.g===r)?'guard':planes.some(p=>p.root===r)?'plane':helis.some(p=>p.root===r)?'heli':Object.values(BASES).some(b=>b.g===r)?'ship':(o.isInstancedMesh?'inst ':'mesh ')+(o.material.type)+(o.material.transparent?'T':'')); add(k,o); }); }); console.log('#'+Object.entries(C).sort((a,b)=>b[1][0]-a[1][0]).map(e=>e[0]+' '+e[1][0]+'/'+e[1][1].toFixed(2)).join(' | ')); }`;
exports.st=`stillWorld(); console.log('#still '+STILL);`;
const LF=i=>`{ const T=city.trunks.slice().sort((a,b)=>b[2]-a[2]), t=T[${i}], wx=CITY.x+t[0], wz=CITY.z+t[1], gy=CITY.y; const f=fighters.find(f=>f.alive); f.g.position.set(wx+9,gy,wz); f.g.visible=true; cam(wx-3,gy+${i%2?9:7},wz+1.2,wx+9,gy+5,wz,62); }`; exports.lf0=LF(2); exports.lf1=LF(7); exports.lf2=LF(12); exports.lf3=LF(21);
const CC=(b)=>`{ const p=window.__CP,f=window.__CF; const m=p.pos.clone().lerp(f.pos,.5); m.y+=5; ${b} }`;
exports.cc0=`LIVE.start='navio'; { const iA=planes.findIndex((p,i)=>i&&p.team!==planes[1].team), i=1, S=new V3(CITY.x+150,CITY.y+150,CITY.z+260); LIVE.mode[i]='saltando'; startJump(i,S,new V3(0,-6,0),0,{hp:100,kind:'chute'}); const f=fighters[i]; f.jumping.t=5; f.jumping.open=1; f.g.rotation.set(0,0,0); const p=planes[iA]; p.spawn(new V3(S.x+2,S.y+7.5,S.z+38),0); p.landState=null; p.liftT=-9; p.grace=0; LIVE.mode[iA]='aviao'; p.vel.set(0,0,-85); p.speed=p._sp=85; p.root.updateMatrixWorld(true); window.__CP=p; window.__CF=f; f.jumping.gear.can.visible=true; f.jumping.gear.can.scale.setScalar(1); f.g.updateMatrixWorld(true); }`+CC(`cam(f.pos.x+38,f.pos.y+16,f.pos.z+22,m.x,m.y+3,m.z,50);`);
const CT=n=>`for(let q=0;q<${n};q++){ const p=window.__CP,f=window.__CF; p.fly(1/60); if(f.jumping) jumpUpdate(1,1/60); solidTick(1/60); updateDebris(1/60); smokeS.update&&smokeS.update(1/60); fireS.update&&fireS.update(1/60); }`;
exports.cc1=CT(22)+CC(`cam(f.pos.x+30,f.pos.y+18,f.pos.z+20,m.x,m.y+2,m.z,55);`); exports.cc2=CT(14)+CC(`cam(p.pos.x+22,p.pos.y+9,p.pos.z+20,p.pos.x,p.pos.y,p.pos.z,50);`); exports.cc3=CT(20)+CC(`cam(f.pos.x+20,f.pos.y+12,f.pos.z+24,f.pos.x,f.pos.y+4,f.pos.z,50); console.log('#cc torn '+(f.jumping&&f.jumping.torn)+' drp '+DRP.length+' hp '+f.hp);`);
exports.lw=`lateWarm(); renderScene(); console.log("#lw "+LWO.length);`;
exports.tf0=`{ const L=city.trunks.filter(t=>!t.dead&&t.ref&&Math.hypot(t[0],t[1])<62).concat(city.trunks.filter(t=>t.ref&&t.ref[3])); window.__TT=L.slice(0,1).concat(L.slice(-1)); const t=L[0]; window.__TX=CITY.x+t[0]; window.__TZ=CITY.z+t[1]; physBlast(new V3(__TX+3,CITY.y+1,__TZ+1),1.2); }`+RUN(35)+`cam(__TX+26,CITY.y+20,__TZ+26,__TX-3,CITY.y+4,__TZ,55); console.log('#caidas '+FELL.length);`;
exports.tf1=RUN(120)+`cam(__TX+26,CITY.y+20,__TZ+26,__TX-3,CITY.y+4,__TZ,55);`;
exports.cc4=CT(6)+`{ const f=window.__CF, c=f.jumping.gear.can; cam(f.pos.x+14,f.pos.y+9,f.pos.z+22,f.pos.x,f.pos.y+6,f.pos.z,50); console.log('#can '+c.scale.toArray().map(v=>v.toFixed(2))+' torn '+f.jumping.torn+' kind '+f.jumping.kind+' par '+(c.parent===f.g)+' alive '+f.alive+' n '+f.g.children.filter(o=>o.children[0]&&o.children[0].geometry===c.children[0].geometry).length); }`;
exports.sk0=`{ const h=city.houses.find(h=>h.g.userData.skel), f=fighters.find(f=>f.alive&&!f.jumping); f.pos.set(CITY.x+h.x+3,CITY.y+1,CITY.z+h.z-2); f.g.position.copy(f.pos); f.g.visible=true; }`+RUN(20)+`{ const h=city.houses.find(h=>h.g.userData.skel); cam(CITY.x+h.x+30,CITY.y+9,CITY.z+h.z-30,CITY.x+h.x,CITY.y+6,CITY.z+h.z,60); }`;
exports.pg0=`window.__PG=new Set(renderer.info.programs.map(p=>p.cacheKey)); console.log('#programas '+__PG.size); window.__PN=(w)=>{ renderer.info.programs.forEach(p=>{ if(!__PG.has(p.cacheKey)){ __PG.add(p.cacheKey); let who=[]; scene.traverse(o=>{ const L=o.material?(Array.isArray(o.material)?o.material:[o.material]):[]; L.forEach(m=>{ const q=renderer.properties; if(m.__p===undefined){} }); }); console.log('#novo '+w+' '+p.name+' t='+LIVE.t.toFixed(0)+' '+p.cacheKey.replace(/[\\s\\S]*?(?=highp)/,'').slice(0,260)); } }); };`;
const PGR=(n,k)=>`for(let q=0;q<${n};q++){ for(let z=0;z<${k};z++) frame(last+16.7); renderScene(); __PN('q'+q); }`;
exports.pg1=PGR(30,20); exports.pg2=PGR(40,40); exports.pg3=PGR(40,60);
exports.pgs=`$('watch').click(); console.log('#fase '+R.phase+' '+R.stage+' auto '+LIVE.auto);`;
exports.pg4=exports.pg3; exports.pg5=exports.pg3; exports.pg6=exports.pg3;
exports.pg1b=`renderer.setSize(320,180); FX.resize&&FX.resize();`;
exports.pa=`window.__PK=()=>new Map(renderer.info.programs.map(p=>[p.cacheKey,p])); lateWarm(); $('watch').click(); for(let z=0;z<900;z++) frame(last+16.7); LIVE.mode[0]='x'; cam(CITY.x+60,CITY.y+40,CITY.z+90,CITY.x,CITY.y+5,CITY.z,65); renderScene(); renderScene(); window.__K0=__PK(); console.log('#antes '+__K0.size);`;
const PB=t=>`{ cam(CITY.x+60,CITY.y+40,CITY.z+90,CITY.x,CITY.y+5,CITY.z,65); renderScene(); renderScene(); const K=__PK(); let n=0; const own=new Map(); scene.traverse(o=>{ if(o.material) (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ const q=m.uuid; own.set(q,[m,o]); }); }); K.forEach((p,k)=>{ if(!__K0.has(k)){ n++; let b=null,bd=1e9; const a=k.split(','); __K0.forEach((q,k0)=>{ if(q.name!==p.name) return; const c=k0.split(','); if(c.length!==a.length) return; let d=0; a.forEach((v,i)=>{ if(v!==c[i]) d++; }); if(d<bd){ bd=d; b=c; } }); const df=[]; if(b) a.forEach((v,i)=>{ if(v!==b[i]) df.push(i-a.findIndex(x=>x==='highp')+':'+b[i].slice(-30)+'>'+v.slice(-30)); }); console.log('#+ ${t} '+p.name+' '+df.slice(0,5).join(' ')); } }); __K0=K; console.log('#${t} novos '+n+' total '+K.size); }`;
exports.pb=`explode(new V3(CITY.x+20,CITY.y+3,CITY.z+20),1.4);`+PB('explosao');
exports.pc=`NIGHT.on=true; LIVE.boom.push({}); for(let z=0;z<30;z++) nightTick(1/60);`+PB('noite0');
exports.pd=`for(let z=0;z<1800;z++) nightTick(1/60);`+PB('noite1');
exports.pe=`{ const h=city.houses.find(h=>h.tower&&h.alive); wreckFall(h,false,null); for(let z=0;z<60;z++) physTick(1/60); ruinAdd(city.houses[3]); }`+PB('queda');
exports.cp=`cityPrep(); wreckWarm(); lateWarm(); renderScene();`;

exports.ch0=`{ const o=COL.find(q=>q.house&&q.house.tower&&!q.sub&&!q.house.g.userData.skel), f=fighters[0]; f.alive=true; window.__cw=[o.x+o.hx+2,o.z]; }`+`for(let k=0;k<50;k++){ const f=fighters[0]; f.pos.set(__cw[0],CITY.y+.3,__cw[1]); f.yaw=Math.PI/2; f.pitch=0; f.vel.set(0,0,0); frameId++; liveTPCamera(f,1/60); } camera.updateMatrixWorld(true); renderScene(); console.log('#cam '+TPC.pos.distanceTo(fighters[0].pos).toFixed(1)+' escondido '+!!CHF);`;
exports.wl0=`{ const W=WLS.w.find(W=>W.C.length>5&&W.q.hx+W.q.hz>7); window.__W=W; const q=W.q; cam(q.x+(q.ax==='x'?6:16),q.gy+8,q.z+(q.ax==='x'?16:6),q.x,q.gy+3,q.z,55); }`;
exports.wl1=`{ const q=__W.q; explode(new V3(q.x+(q.ax==='x'?-2:-3),q.gy+1.5,q.z+(q.ax==='x'?-3:-2)),1); }`+RUN(22)+exports.wl0.replace('window.__W=W;','');
exports.wl2=RUN(200)+exports.wl0.replace('window.__W=W;','');
exports.lp0=`{ const L=city.trunks.filter(t=>t.lamp!==undefined&&!t.dead)[3]; window.__L=L; physBlast(new V3(CITY.x+L[0]+3,CITY.y+1,CITY.z+L[1]),1); }`+RUN(30)+`cam(CITY.x+__L[0]+18,CITY.y+10,CITY.z+__L[1]+18,CITY.x+__L[0],CITY.y+4,CITY.z+__L[1],55);`;
exports.wl3=`{ const q=__W.q; for(const [n,L] of [['f',fighters],['g',GUARDS],['c',civs]]) L.forEach((f,i)=>{ const d=Math.hypot(f.pos.x-q.x,f.pos.z-q.z); if(d<26&&f.alive) console.log('#'+n+i+' '+f.name+' d'+d.toFixed(0)+' y '+(f.pos.y-q.gy).toFixed(2)+' chao '+(mGroundY(f.pos.x,f.pos.z,f.pos.y)-q.gy).toFixed(2)+' vis '+f.g.visible+' cul '+f._culled+' vy '+f.vy); }); }`;
exports.ct0=`{ const c=(r)=>{ let n=0,cs=0,sm=0; r.traverseVisible(o=>{ if(o.isMesh){ n++; if(o.castShadow) cs++; const g=o.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); if(g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()<.6) sm++; } }); return n+'/'+cs+'s/'+sm+'p'; }; scene.updateMatrixWorld(true); console.log('#aviao '+planes.map(p=>c(p.root)).join(' ')); console.log('#heli '+helis.map(p=>c(p.root)).join(' ')); console.log('#gente '+fighters.map(p=>c(p.g)).join(' ')); console.log('#guarda '+GUARDS.slice(0,4).map(p=>c(p.g)).join(' ')+' civ '+civs.slice(0,4).map(p=>c(p.g)).join(' ')); console.log('#navio '+Object.values(BASES).map(b=>c(b.g)).join(' ')); }`;
exports.sn0=`LIVE.start='navio'; $('watch').click();`+RUN(1500);
exports.ct1=`{ const p=planes.find(p=>p.root.visible&&p.parts), L=[]; const w=(r,t)=>{ const M=new Map(); r.traverseVisible(o=>{ if(!o.isMesh) return; const g=o.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); L.push((g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()).toFixed(1)+' t'+((g.index?g.index.count:g.attributes.position.count)/3|0)+' '+(o.material.map?'map':'')+(o.material.vertexColors?'vc':'')+(o.material.transparent?'T':'')+' '+o.material.color.getHexString()+(o.castShadow?' s':'')); }); console.log('#'+t+' '+L.sort((a,b)=>parseFloat(b)-parseFloat(a)).join(' | ')); L.length=0; }; w(p.root,'aviao'); w(helis.find(h=>h.root.visible).root,'heli'); w(BASES.A.g,'navio'); const f=fighters.find(f=>f.alive&&f.g.visible)||GUARDS.find(g=>g.g.visible); if(f) w(f.g,'gente'); }`;
exports.lda=`{ const L=planes.filter(p=>p.root.visible); LIVE.t=5; const c=CITY; window.__PL=L; L.slice(0,5).forEach((p,i)=>{ const d=[60,150,260,420,700][i]; p.root.position.set(c.x-60+i*d*.16,c.y+140+i*4,c.z-d); p.q.set(0,.5,.1,.86).normalize(); }); scene.updateMatrixWorld(true); cam(c.x,c.y+145,c.z,c.x-20,c.y+142,c.z-200,65); const a=()=>{ renderScene(); renderScene(); return FX.info?FX.info.calls:renderer.info.render.calls; }; const b0=a(); window.__b0=b0; }`;
exports.ldb=`{ for(let i=0;i<60;i++) lodTick(); const a=()=>{ renderScene(); renderScene(); return FX.info?FX.info.calls:renderer.info.render.calls; }; console.log('#desenhos '+__b0+' -> '+a()); }`;
exports.hv=`cam(-2600,700,1900,0,0,0,65); { renderScene(); renderScene(); const N=()=>FX.info?FX.info.calls:renderer.info.render.calls; const a=N(); const T=[...VEGS]; VEGS.length=0; renderScene(); renderScene(); const b=N(); T.forEach(q=>{ q.im.visible=false; VEGS.push(q); }); renderScene(); console.log('#mapa '+b+' -> '+a+' grupos '+T.length+' celulas '+VEG.length); }`;

const CW=(ya,p)=>`{ const o=COL.find(q=>q.house&&q.house.tower&&!q.sub&&!q.house.g.userData.skel&&q.house.g.userData.tier)||COL.find(q=>q.house&&q.house.tower&&!q.sub&&!q.house.g.userData.skel), f=fighters[0]; f.alive=true; let ins=0; TPC.pos=null; for(let k=0;k<60;k++){ f.pos.set(o.x+o.hx+1.8,CITY.y+.3,o.z+3); f.yaw=${ya}; TPC.yaw=${ya}; TPC.p=${p}; f.vel.set(0,0,0); frameId++; liveTPCamera(f,1/60); const c=TPC.pos; if(Math.abs(c.x-o.x)<o.hx&&Math.abs(c.z-o.z)<o.hz&&c.y<o.y1) ins++; } camera.updateMatrixWorld(true); renderScene(); console.log('#parede ${ya} dentro '+ins+' some '+!!CHF); }`;
exports.cw0=CW(0,-.1); exports.cw1=CW('Math.PI',-.1); exports.cw2=CW('Math.PI/2',-.1); exports.cw3=CW('Math.PI/2',.35); exports.cw4=CW('Math.PI*.75',.1); exports.cw5=CW('-Math.PI/2',-.1);
exports.cw6=`{ const f=fighters[0]; const p=new V3(f.pos.x,f.pos.y+6.4,f.pos.z); const r=rayWorld(p,new V3(1,.1,0),16), h=r.hit; console.log('#d '+TPC.pos.distanceTo(p).toFixed(1)+' ray '+r.t.toFixed(1)+' '+(h&&h!=='ground'?[h.x-CITY.x,h.z-CITY.z,h.hx,h.hz,h.y0-CITY.y,h.y1-CITY.y].map(v=>v.toFixed(1))+' casa '+!!h.house+' poste '+!!h.r:h)+' eu '+(f.pos.x-CITY.x).toFixed(1)+','+(f.pos.z-CITY.z).toFixed(1)); }`;
exports.cw7=`{ const f=fighters[0], p=new V3(f.pos.x,f.pos.y+6.4,f.pos.z-2.5), d=new V3(.995,.0998,0); const S=new Set([...(mvNear(p.x,p.z)||[]),...(mvNear(p.x+15,p.z)||[])]); for(const o of S){ if(!o.house) continue; const e=2.1; const sk=Math.abs(p.x-o.x)<o.hx+e&&Math.abs(p.z-o.z)<o.hz+e; const t=rayBox(p,d,{x:o.x,z:o.z,hx:o.hx+e,hz:o.hz+e,y0:o.y0,y1:o.y1+1},15); if(t>=0) console.log('#b '+[o.x-CITY.x,o.z-CITY.z,o.hx,o.hz,o.y0-CITY.y,o.y1-CITY.y,t].map(v=>v.toFixed(1))+' pula '+sk); } console.log('#tpc '+[TPC.pos.x-f.pos.x,TPC.pos.y-f.pos.y,TPC.pos.z-f.pos.z].map(v=>v.toFixed(2))+' aim '+TPC.aimK.toFixed(2)+' p '+TPC.p+' yaw '+TPC.yaw.toFixed(2)+' scoped '+f.scoped+' vivo '+f.alive); }`;
exports.cw8=`{ const f=fighters[0], p=new V3(f.pos.x,f.pos.y+6.4,f.pos.z); for(const dz of [0,-1,-2,-2.5]) for(const cr of [true,false]){ const q=p.clone(); q.z+=dz; CAMR=cr; const r=rayWorld(q,new V3(.995,.0998,0),15.4), h=r.hit; CAMR=false; console.log('#r dz '+dz+' cam '+cr+' t '+r.t.toFixed(2)+' '+(h&&h!=='ground'?[h.x-f.pos.x,h.z-f.pos.z,h.hx,h.hz,h.y0-f.pos.y,h.y1-f.pos.y].map(v=>(+v).toFixed(1))+' casa '+!!h.house+' chaves '+Object.keys(h).join('/'):h)); } }`;
const HVD=(land)=>`{ const W=WLS.w.filter(W=>W.C.length>4&&W.C.every(K=>K.B[0].on))[2], q=W.q; window.__Q=q; const h=helis[1]; h.spawn(new V3(q.x,q.gy+20,q.z),q.ax==='x'?.3:1.9); h.sc=2.3; h.root.scale.setScalar(2.3); h.landed=false; window.__H=h; window.__HS=[]; ${land?`for(let i=0;i<900;i++){ Object.assign(h.in,{up:-.7,fwd:0,side:0,yaw:0,fire:false,rkt:false}); h.update(1/60); if(i%100===0) __HS.push([h.pos.y-q.gy,h.pos.x-q.x,h.pos.z-q.z].map(v=>v.toFixed(1)).join()); }`:`h.vel.set(4,-6,2); h.kill(null,'crash'); for(let i=0;i<420;i++) updateDebris(1/60);`} console.log('#heli '+h.alive+' '+h.landed+' '+__HS.join(' | ')); }`;
const HVC=`{ const q=__Q, p=__H.alive?__H.pos:(debris.find(d=>d.big&&d.owner===__H)||{obj:{position:new V3(q.x,q.gy,q.z)}}).obj.position; cam(p.x+(q.ax==='x'?8:24),q.gy+13,p.z+(q.ax==='x'?24:8),(p.x+q.x)/2,q.gy+4,(p.z+q.z)/2,58); }`;
exports.hv0=HVD(true)+HVC; exports.hv1=`debris.length=0;`+HVD(false)+HVC;
exports.hv2=`{ const d=debris.find(d=>d.big&&d.owner===__H), p=d.rb.p, f=fighters[0]; f.alive=true; f.pos.set(p.x+9,CITY.y+.3,p.z); obsTick(); if(obsMan(f)) 0; TPC.pos=null; TPC.yaw=f.yaw=Math.PI/2; TPC.p=-.12; for(let i=0;i<40;i++){ obsTick(); obsMan(f); liveTPCamera(f,1/60); } camera.updateMatrixWorld(true); renderScene(); }`;
const MVF=`window.__fr=window.__fr||(()=>{ for(let x=-200;x<200;x+=9) for(let z=-200;z<200;z+=9){ let g=true; for(let a=0;a<6.28&&g;a+=.4) for(let d=0;d<24;d+=3) if(COL.some(o=>Math.abs(CITY.x+x+Math.cos(a)*d-o.x)<o.hx+3&&Math.abs(CITY.z+z+Math.sin(a)*d-o.z)<o.hz+3)){ g=false; break; } if(g) return [CITY.x+x,CITY.z+z]; } })();`;
const MVS=(init,n,cx,cy,cz,fov)=>`{ R.phase='play'; ${MVF} const f=fighters[0], E=fighters[planes.findIndex((p,i)=>i&&p.team!==f.team)]; f.alive=true; f.hp=100; f.dn=f.gu=f.dv=f.sl=f.rl=f.vt=f.rag=null; f.dnI=0; f.weapon!=='fuzil'&&f.setWeapon('fuzil'); f.pos.set(__fr[0],mGroundY(__fr[0],__fr[1],CITY.y+3),__fr[1]); f.yaw=0; f.vel.set(0,0,0); f.vy=0; f.grounded2=true; f.in={x:0,z:0,walk:false}; ${init} for(let i=0;i<${n};i++){ time+=1/60; f.update(1/60); f.g.updateMatrixWorld(true); robotTick(f,1/60); if(window.__E){ __E.update(1/60); __E.g.updateMatrixWorld(true); robotTick(__E,1/60); } starTick(1/60); } window.__E=null; cam(f.pos.x+${cx},f.pos.y+${cy},f.pos.z+${cz},f.pos.x,f.pos.y+2.6,f.pos.z,${fov||40}); }`;
exports.jv0=MVS('f.in.wd=[0,1]; f.in.z=1; f.vel.set(0,0,21); jJump(f);',7,15,4,6)+'0;';
exports.jv1=MVS('f.vel.set(0,0,21); f.vy=6; f.pos.y+=2; jDive(f);',14,16,3,4);
exports.jv2=MVS('f.vel.set(0,0,28); f.rl={x:0,z:1,t:0};',11,16,3,4);
exports.jv3=MVS('f.vel.set(0,0,22); jSlide(f);',16,16,3,6);
exports.jv4=MVS('knock(f,4,9,18,null,1);',26,15,4,4);
exports.jv5=MVS('knock(f,2,6,10,null,.8);',110,13,5,8);
exports.jv6=MVS('f.pos.y+=40; f.vy=-24; f.grounded2=false;',20,15,1,8);
exports.jv7=MVS(`spawnGround(planes.indexOf(planes.find((p,i)=>i&&p.team!==f.team)),new V3(__fr[0],0,__fr[1]+4.4),3.1,100); window.__E=E; E.pos.set(__fr[0],f.pos.y,__fr[1]+4.4); E.in={x:0,z:0}; shove(f);`,12,17,4,4);
exports.jv8=MVS('f.in.wd=[0,1]; f.in.z=1; f.vel.set(21,0,0);',5,-10,4,14);
const BSR=(n)=>`for(let i=0;i<${n};i++){ time+=1/60; f.update(1/60); f.g.updateMatrixWorld(true); robotTick(f,1/60); }`;
const BS0=`R.phase='play'; const f=fighters[0]; f.alive=true; f.hp=100; f.dn=f.gu=f.dv=f.sl=f.rl=f.vt=f.rag=f.ld=f.zp=null; f.vy=0; f.vel.set(0,0,0); LIVE.auto=true; f.in={x:0,z:0};`;
exports.bd0=`{ ${BS0} const l=LAD[2]; f.pos.set(l.x+l.nx,l.y0+14,l.z+l.nz); ladOn(f,l); ${BSR(12)} cam(f.pos.x+l.nx*20+l.nz*12,f.pos.y+5,f.pos.z+l.nz*20+l.nx*12,f.pos.x,f.pos.y+2,f.pos.z,42); }`;
exports.bd1=`{ ${BS0} const c=ZIP[0]; zipOn(f,c); f.zp.s=c.L*.4; f.zp.v=30; f.yaw=Math.atan2(c.d.x,c.d.z); ${BSR(6)} cam(f.pos.x-c.d.x*16+c.d.z*13,f.pos.y+6,f.pos.z-c.d.z*16-c.d.x*13,f.pos.x+c.d.x*8,f.pos.y+2,f.pos.z+c.d.z*8,55); }`;
exports.bd2=`{ ${BS0} const c=ZIP[1]; f.pos.set(c.A.x-c.d.x*3,c.A.y,c.A.z-c.d.z*3); f.pos.y=mGroundY(f.pos.x,f.pos.z,c.A.y-5); f.yaw=Math.atan2(c.d.x,c.d.z); ${BSR(10)} cam(f.pos.x-c.d.x*13+c.d.z*7,f.pos.y+8,f.pos.z-c.d.z*13-c.d.x*7,f.pos.x+c.d.x*30,f.pos.y-6,f.pos.z+c.d.z*30,60); }`;
const BTP=`{ R.phase='play'; const L=city.houses.filter(h=>h.tower&&h.alive&&!h.rf.sk); let b=null,bd=1e9; for(const a of L) for(const c of L) if(a!==c&&a.h>c.h-2){ const dx=c.x-a.x,dz=c.z-a.z,d=Math.hypot(dx,dz); if(Math.abs(dz)<9&&d<50&&d<bd){ bd=d; b=[a,c]; } } const [h,c]=b||[L[0],L[1]], s=Math.sign(c.x-h.x); window.__B=[h,c,s]; wreckBuild(h); wreckHit(h,new V3(CITY.x+h.x,CITY.y-500,CITY.z+h.z),1,1,1); for(const z of [-.8,-.4,0,.4,.8]) for(let r=0;r<4;r++) wreckHit(h,new V3(CITY.x+h.x+s*h.hx,CITY.y+3,CITY.z+h.z+z*h.hz),4.2,9,8); console.log('#par '+[h.x,h.z,c.x,c.z,h.h,c.h].join()); }`;
const BTC=`{ const [h,c]=__B; cam(CITY.x+(h.x+c.x)/2,CITY.y+34,CITY.z+h.z+78,CITY.x+(h.x+c.x)/2,CITY.y+20,CITY.z+h.z,52); }`;
exports.bt0=BTP+`for(let i=0;i<95;i++) updateDebris(1/60);`+BTC; exports.bt1=`for(let i=0;i<45;i++) updateDebris(1/60);`+BTC; exports.bt2=`for(let i=0;i<260;i++) updateDebris(1/60);`+BTC;
const TYF=`R.phase='play'; ${MVF} LIVE.auto=true; const f=fighters[0], E=fighters[planes.findIndex((p,i)=>i&&p.team!==f.team)]; for(const q of [f,E]) { q.dn=q.gu=q.dv=q.sl=q.rl=q.vt=q.rag=q.ld=q.zp=q.carry=q.held=q.sg=null; q.dnI=0; q.shT=0; } f.alive=true; f.hp=100; f.pos.set(__fr[0],mGroundY(__fr[0],__fr[1],CITY.y+3),__fr[1]); f.yaw=0; f.vel.set(0,0,0); f.vy=0; f.in={x:0,z:0};`;
const TYR=n=>`for(let i=0;i<${n};i++){ time+=1/60; frameId++; for(const q of [f,E]) if(q.alive&&q.g){ q.update(1/60); q.g.updateMatrixWorld(true); } physTick(1/60); for(const q of [f,E]) if(q.alive&&q.robo){ robotTick(q,1/60); } starTick(1/60); }`;
exports.ty0=`{ ${TYF} drumTint(); const b=DYN.find(b=>b.drum&&b.k%3!==1); b.p.set(f.pos.x,f.pos.y+1.5,f.pos.z+3.4); carryPick(f,{b}); ${TYR(30)} cam(f.pos.x+13,f.pos.y+4,f.pos.z+12,f.pos.x,f.pos.y+4,f.pos.z,42); }`;
exports.ty1=`{ ${TYF} spawnGround(fighters.indexOf(E),new V3(__fr[0],0,__fr[1]+4),3.1,100); E.pos.set(f.pos.x,f.pos.y,f.pos.z+4); knock(E,0,2,0,f,2); ${TYR(10)} carryPick(f,{f:E}); ${TYR(34)} cam(f.pos.x+14,f.pos.y+4,f.pos.z+12,f.pos.x,f.pos.y+4,f.pos.z,42); }`;
exports.ty2=`{ const c=CTN.find(q=>!q.cr); for(let i=0;i<4;i++) contBlast(new V3(c.x,CITY.y+3,c.z),1.2); cam(c.x+24,CITY.y+13,c.z+22,c.x,CITY.y+3,c.z,46); }`;
exports.ty3=`{ ${TYF} E.alive=false; E.g.visible=false; const D=DYN.filter(b=>b.drum&&b.k%3!==1).slice(0,5); D.forEach((b,i)=>{ b.gone=false; b.p.set(f.pos.x-9+i*5,f.pos.y+1.5,f.pos.z+14); b.sleep=false; }); drumLight(D[0],.05); for(let i=0;i<46;i++){ time+=1/60; updateDebris(1/60); smokeS.update&&smokeS.update(1/60); } cam(f.pos.x+4,f.pos.y+13,f.pos.z-22,f.pos.x+2,f.pos.y+4,f.pos.z+14,55); }`;
const RDF=`R.phase='play'; LIVE.auto=false; BOMB.holder=-1; BOMB.state='none'; const f=fighters[0], b=DYN.find(q=>q.car); for(const q of fighters) if(q!==f&&q.alive&&Math.abs(q.pos.x-CITY.x)<30){ q.g.visible=false; q.alive=false; } f.alive=true; f.hp=100; f.dn=f.gu=f.car=f.hk=f.ld=f.zp=f.carry=f.rag=null; b.drv=null; f.spawned=true; const RR=n=>{ for(let i=0;i<n;i++){ time+=1/60; frameId++; f.update(1/60); f.g.updateMatrixWorld(true); physTick(1/60); robotTick(f,1/60); } };`;
exports.rd0=`{ ${RDF} b.p.set(CITY.x+5,CITY.y+2.1,CITY.z+150); b.q.set(0,0,0,1); f.pos.copy(b.p); carIn(f,b); keys.KeyW=true; RR(70); keys.KeyA=true; RR(16); keys.KeyW=keys.KeyA=false; const p=b.p; cam(p.x-13,p.y+5,p.z-13,p.x,p.y+1,p.z,46); }`;
exports.rd1=`{ ${RDF} b.p.set(CITY.x+5,CITY.y+2.1,CITY.z+150); b.q.set(0,0,0,1); b.v.set(0,0,0); f.pos.copy(b.p); carIn(f,b); keys.KeyW=true; RR(60); TPC.pos=null; for(let i=0;i<30;i++){ RR(1); liveTPCamera(f,1/60); } keys.KeyW=false; camera.updateMatrixWorld(true); renderScene(); }`;
exports.rd2=`{ ${RDF} const h=helis[1]; h.spawn(new V3(CITY.x+40,CITY.y+62,CITY.z+120),.6); h.sc=2.3; h.root.scale.setScalar(2.3); h.landed=false; h.vel.set(-14,0,-18); h.root.updateMatrixWorld(true); f.hk={h,s:1,t:0}; for(let i=0;i<60;i++){ h.pos.addScaledVector(h.vel,1/60); h.root.updateMatrixWorld(true); RR(1); } const p=f.pos; cam(p.x+22,p.y+5,p.z+20,p.x-2,p.y+6,p.z,48); }`;
exports.rd3=`{ ${RDF} const h=helis[0], c=DYN.filter(q=>q.car)[3]; LIVE.mode[0]='heli'; h.spawn(new V3(c.p.x,CITY.y+18,c.p.z),0); h.sc=2.3; h.root.scale.setScalar(2.3); h.landed=false; hookKey(h); for(let i=0;i<120&&!HOOK.o;i++){ h.vel.set(0,0,0); hookTick(1/60); } for(let i=0;i<200;i++){ h.pos.y+=12/60; h.pos.x+=8/60; h.vel.set(8,12,0); h.root.updateMatrixWorld(true); hookTick(1/60); } const p=c.p; cam(p.x+30,p.y+8,p.z+34,p.x,p.y+8,p.z,46); LIVE.mode[0]='chao'; }`;
exports.ev0=`{ ${TYF} E.alive=false; E.g.visible=false; let p=null; for(const t of city.trunks) if(!t.dead&&t.lamp===undefined&&Math.hypot(t[0],t[1])<170&&!onStreet(t[0],t[1],8)&&Math.abs(t[0])>25&&Math.abs(t[1])>25){ p=t; break; } const x=CITY.x+p[0], z=CITY.z+p[1]; windTick(1); for(let i=0;i<5;i++) fireAdd(x+Math.cos(i*1.3)*5,z+Math.sin(i*1.3)*5,2.6); const q=fireAdd(x,z,3); if(q) q.up=7; cam(x+20,CITY.y+11,z+22,x,CITY.y+4,z,50); for(let i=0;i<110;i++){ time+=1/60; fireTick(1/60); fireS.update(1/60); smokeS.update(1/60); } cam(x+20,CITY.y+11,z+22,x,CITY.y+4,z,50); }`;
exports.ev1=`{ ${TYF} FR.length=0; E.alive=false; E.g.visible=false; let b=null; for(let x=-180;x<180&&!b;x+=6) for(let z=-180;z<180&&!b;z+=6){ if(Math.hypot(x,z)>185) continue; const n=CRT.L.length; crater(CITY.x+x,CITY.z+z,5.4); if(CRT.L.length>n) b=CRT.L[n]; } if(b){ f.pos.set(b.x+1,CITY.y+.3,b.z); f.in.crouch=true; ${TYR(12)} scorch(b.x,b.z,9); cam(b.x+15,CITY.y+8,b.z+14,b.x,CITY.y+1,b.z,48); } }`;
exports.ev2=`{ ${TYF} E.alive=false; E.g.visible=false; const s=SHD[0]||(shdDrop(f.pos.x,f.pos.z),SHD[0]); SHD.shift(); s.m.rotation.set(0,0,0); f.g.add(s.m); f.shd={m:s.m,hp:s.hp}; f.switchTo('pistola'); ${TYR(8)} shdTick(f,.01); cam(f.pos.x+9,f.pos.y+4,f.pos.z+11,f.pos.x,f.pos.y+3,f.pos.z,42); }`;
exports.ev3=`{ windTick(1); flagTick(1); const c=ZIP[0]; cam(c.A.x+16,c.A.y+3,c.A.z+18,c.A.x+1,c.A.y-3,c.A.z,46); }`;
const DMT=`R.phase='play'; const f=fighters[0], L=city.houses.filter(h=>h.tower&&h.alive&&!h.rf.sk&&Math.hypot(h.x,h.z)<200), free=h=>{ for(const [nx,nz] of [[1,0],[0,1],[-1,0],[0,-1]]){ let g=true; for(let s=0;s<34&&g;s+=2) if(boxAt(new V3(CITY.x+h.x+nx*(h.hx+4+s),CITY.y+2.5,CITY.z+h.z+nz*(h.hz+4+s)),1.6)) g=false; if(g) return [nx,nz]; } return null; }; const PR=L.map(h=>[h,free(h)]).filter(q=>q[1]);`;
const TKK=n=>`for(let i=0;i<${n};i++){ time+=1/60; frameId++; physTick(1/60); smokeUpdate(1/60); fireS.update(1/60); smokeS.update(1/60); }`;
const DCAM=(d,y,ty,fv)=>`cam(CITY.x+h.x+s[0]*(h.hx+${d})+s[1]*9,CITY.y+${y},CITY.z+h.z+s[1]*(h.hz+${d})+s[0]*9,CITY.x+h.x,CITY.y+${ty},CITY.z+h.z,${fv});`;
exports.dm0=`{ ${DMT} const [h,s]=PR[0]; f.alive=true; f.hp=100; f.dn=null; f.pos.set(CITY.x+h.x+s[0]*(h.hx+3.4),CITY.y+.4,CITY.z+h.z+s[1]*(h.hz+3.4)); f.yaw=Math.atan2(-s[0],-s[1]); f.chg=3; chgPlace(f,{d:new V3(-s[0],-.1,-s[1]).normalize()}); f.pos.x+=s[0]*6+s[1]*4; f.pos.z+=s[1]*6+s[0]*4; f.g.updateMatrixWorld(true); console.log('#cargas '+TNT.length); ${DCAM(17,6,5,46)} }`;
exports.dm1=`{ ${DMT} const [h,s]=PR[0]; chgFire(f); ${TKK(100)} ${DCAM(17,6,5,46)} }`;
exports.dm2=`{ ${DMT} const [h,s]=PR[1]; ${DCAM(46,16,16,58)} for(const o of [-.62,0,.62]) wreckHit(h,new V3(CITY.x+h.x+(s[0]?s[0]*(h.hx-1):o*h.hx),CITY.y+3,CITY.z+h.z+(s[1]?s[1]*(h.hz-1):o*h.hz)),3.4,17,13); console.log('#doom '+DOOM.length); ${TKK(95)} ${DCAM(46,16,16,58)} }`;
exports.dm3=`{ ${DMT} const [h,s]=window.__q=PR[1]; ${TKK(110)} ${DCAM(60,20,14,58)} }`;
exports.dm4=`{ ${DMT} const [h,s]=PR.find(q=>!q[0].W||!q[0].W.on)||PR[3]; window.__q=[h,s]; ${DCAM(56,17,16,58)} for(let r=0;r<4;r++) for(let a=0;a<6.28;a+=.35) wreckHit(h,new V3(CITY.x+h.x+Math.cos(a)*h.hx,CITY.y+3,CITY.z+h.z+Math.sin(a)*h.hz),3.6,9,6); console.log('#pan '+(DOOM[0]&&DOOM[0].doom.pan)); ${TKK(190)} ${DCAM(56,17,16,58)} }`;
exports.dm5=`{ ${DMT} const [h,s]=window.__q; for(const w of SMOKES) w.t=.1; ${TKK(900)} f.pos.set(CITY.x+h.x+s[0]*3,0,CITY.z+h.z+s[1]*3); f.pos.y=mGroundY(f.pos.x,f.pos.z,CITY.y+6); f.g.position&&f.g.updateMatrixWorld(true); console.log('#alto '+(f.pos.y-CITY.y)); ${DCAM(26,9,3,50)} }`;
exports.dm6=`{ ${DMT} const [h,s]=PR[2]; flash.intensity=0; const W=wreckOn(h); for(const c of W.C) if(c.wall&&Math.random()<.6) c.hp=c.hp0*rand(.1,.5); CRK.dirty=true; CRK.t=0; crackTick(.2); console.log('#rach '+CRK.n); ${DCAM(20,8,9,52)} }`;
exports.dm7=`{ ${DMT} const [h,s]=PR[1]; ${DCAM(60,14,10,58)} for(const o of [-.62,0,.62]) wreckHit(h,new V3(CITY.x+h.x+(s[0]?s[0]*(h.hx-1):o*h.hx),CITY.y+3,CITY.z+h.z+(s[1]?s[1]*(h.hz-1):o*h.hz)),3.4,17,13); ${TKK(330)} flash.intensity=0; console.log('#fum '+SMOKES.length); ${DCAM(60,14,10,58)} }`;
exports.dm8=`{ ${DMT} ${TKK(500)} const [h,s]=PR[1]||L[0]; ${DCAM(60,14,6,52)} }`;
const EYE=(x,z,y,a,b,c,f)=>`cam(CITY.x+(${x}),mGroundY(CITY.x+(${x}),CITY.z+(${z}),CITY.y+3)+${y},CITY.z+(${z}),CITY.x+(${a}),CITY.y+${b},CITY.z+(${c}),${f||62});`;
exports.q0=EYE(5,60,5.5,0,9,-60); exports.q1=EYE(-46,40,5.5,60,8,0); exports.q2=EYE(20,20,6,-10,3,-6,58); exports.q3=EYE(120,120,60,0,4,0,60); exports.q4=EYE(-5,-150,5.5,0,8,0); exports.q5=EYE(60,96,5.5,110,7,40);
exports.q6=`cam(1500,240,900,1150,20,250,60);`; exports.q7=`{ const h=city.houses.filter(h=>h.tower&&h.rf&&!h.rf.sk).sort((a,b)=>b.h-a.h)[0]; cam(CITY.x+h.x,CITY.y+h.h+7,CITY.z+h.z,CITY.x,CITY.y+4,CITY.z,66); }`;
exports.q8=`{ const f=fighters.find(f=>f.alive&&!f.jumping&&!f.deck&&f.g.visible); if(f){ const s=Math.sin(f.yaw), c=Math.cos(f.yaw); cam(f.pos.x+s*9+c*3,f.pos.y+5,f.pos.z+c*9-s*3,f.pos.x,f.pos.y+3,f.pos.z,46); } }`;
exports.v0=EYE(60,99,5.5,84,4,112,52); exports.v1=`{ const b=DYN.find(b=>b.car); cam(b.p.x+7,b.p.y+2.6,b.p.z-8,b.p.x,b.p.y,b.p.z,44); }`; exports.v2=EYE(52,20,5,30,3,72,56); exports.v3=`{ for(let i=0;i<90;i++){ time+=1/60; fountTick(1/60); smokeS.update(1/60); } cam(CITY.x+17,CITY.y+7,CITY.z+17,CITY.x,CITY.y+3,CITY.z,52); }`;
exports.v4=EYE(5,150,5.5,-3,2,90,60); exports.v5=`{ const h=city.houses.find(h=>h.tower&&h.rf&&!h.rf.sk); cam(CITY.x+h.x+h.hx+9,CITY.y+4.6,CITY.z+h.z+h.hz*.2,CITY.x+h.x+h.hx,CITY.y+4,CITY.z+h.z,60); }`;
exports.v6=`{ const h=city.houses.filter(h=>h.tower&&h.rf&&!h.rf.sk)[3]; cam(CITY.x+h.x+4,CITY.y+(h.rf.t?h.rf.t[2]:h.h)+9+(h.rf.t?14:0),CITY.z+h.z-13,CITY.x+h.x,CITY.y+h.h+1,CITY.z+h.z+4,62); }`;
exports.v7=`{ const b=DYN.find(b=>b.car); cam(b.p.x-6,b.p.y+2.2,b.p.z+8,b.p.x,b.p.y,b.p.z,44); let q=[]; scene.traverse(o=>{ if(o.isMesh&&o.visible){ o.geometry.computeBoundingBox(); const bb=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld), s=bb.max.clone().sub(bb.min); if(s.x<30&&s.y<14&&Math.hypot((bb.max.x+bb.min.x)/2-CITY.x,(bb.max.z+bb.min.z)/2-CITY.z)<6) q.push([o.name,o.material.type,o.isInstancedMesh,s.x.toFixed(1),s.y.toFixed(1),s.z.toFixed(1)].join()); } }); console.log('#c '+q.join(' | ')); }`;
exports.x0=`{ ${DMT} const [h,s]=PR[2]; f.alive=true; f.hp=100; f.dn=null; f.pos.set(CITY.x+3,CITY.y+.4,CITY.z+110); f.yaw=.5; f.pitch=.05; f.in={x:0,z:0}; f.pos.set(CITY.x+3,CITY.y+.4,CITY.z+196); cam(f.pos.x+9,f.pos.y+5.5,f.pos.z+5,f.pos.x,f.pos.y+3.6,f.pos.z,40); f.setWeapon('bazuca'); f.ammo.bazuca={mag:1,res:1}; f.aimW=1; f.shotT=time; LIVE.auto=true; for(let i=0;i<20;i++){ time+=1/60; frameId++; f.shotT=time; f.update(1/60); f.g.updateMatrixWorld(true); robotTick(f,1/60); } cam(f.pos.x+9,f.pos.y+5.5,f.pos.z+5,f.pos.x,f.pos.y+3.6,f.pos.z,40); }`;
exports.x1=`{ const f=fighters[0]; rktFire(f,new V3(-.2,.04,-.96)); ${TKK(14)} cam(f.pos.x-11,f.pos.y+6,f.pos.z+9,f.pos.x,f.pos.y+4,f.pos.z-9,58); }`;
exports.x2=`{ const f=fighters[0]; for(let i=0;i<10;i++) physTick(1/60); const h=city.houses.find(h=>h.tower&&h.x===-38&&h.z===76); f.pos.set(CITY.x+3,CITY.y+.4,CITY.z+186); cam(f.pos.x+8,f.pos.y+7,f.pos.z+8,f.pos.x,f.pos.y+3,f.pos.z,42); f.setWeapon('smg'); bury(f); PILE.set(pileK(f.pos.x,f.pos.z),CITY.y+2.2); for(let i=0;i<12;i++){ time+=1/60; frameId++; f.update(1/60); f.g.updateMatrixWorld(true); robotTick(f,1/60); } cam(f.pos.x+8,f.pos.y+7,f.pos.z+8,f.pos.x,f.pos.y+3,f.pos.z,42); }`;
exports.x3=`{ siteDecor(); const h=cTower(); cam(CITY.x+22,CITY.y+16,CITY.z-20,CITY.x+h.x,CITY.y+20,CITY.z+h.z,66); }`;

exports.x4=EYE(5,190,6,-3,3,90,62); exports.x5=`{ const f=fighters[0]; cam(f.pos.x-9,f.pos.y+5,f.pos.z-6,f.pos.x,f.pos.y+3.4,f.pos.z,40); }`;
exports.w0=`{ ${RDF} b.p.set(CITY.x+3,CITY.y+2.1,CITY.z+196); b.q.setFromAxisAngle(UPY,0); b.v.set(0,0,-30); b.w.set(0,0,0); b.chp=undefined; b.flat4=null; b.lw=null; f.alive=true; f.dn=null; carIn(f,b); f.botCtl=true; f.bd={th:1,st:0,hb:false}; for(let i=0;i<75;i++){ time+=1/60; frameId++; if(i>18){ f.bd.st=1; f.bd.hb=true; f.bd.th=0; } f.update(1/60); physTick(1/60); smokeS.update(1/60); } f.g.updateMatrixWorld(true); cam(b.p.x+11,b.p.y+7,b.p.z+13,b.p.x,b.p.y,b.p.z+3,50); }`;
exports.w1=`{ const b=fighters[0].car||DYN.find(b=>b.car); cam(b.p.x-6,b.p.y+1.4,b.p.z-6,b.p.x,b.p.y-.2,b.p.z,44); }`;
exports.w2=`{ const f=fighters[0]; if(f.car) carOut(f); f.botCtl=false; const h=AWN[4].h, L=AWN.filter(a=>a.h===h&&a.q===AWN[4].q); awnTear(L[0]); for(let i=0;i<70;i++) awnAnim(1/60); const a=L[Math.min(1,L.length-1)]; for(let i=0;i<9;i++) glassMark(h,new V3(a.x+rand(-7,7),CITY.y+rand(2,5),a.z-a.q*1.4),new V3(0,0,-a.q)); cam(a.x+6,CITY.y+5,a.z+a.q*17,a.x,CITY.y+4,a.z,52); }`;
exports.w3=`{ const h=helis[1], q=DYN.filter(b=>b.car)[3]; h.build(); h.alive=true; h.root.visible=true; h.sc=2.3; h.root.scale.setScalar(2.3); h.team='A'; h.pos.set(CITY.x+8,CITY.y+52,CITY.z+60); h.q.set(0,0,0,1); h.root.position.copy(h.pos); h.root.updateMatrixWorld(true); HOOK.h=h; HOOK.w=fighters[1]; HOOK.on=true; hookAnchor(h,HOOK.p); HOOK.p.y-=14; HOOK.v.set(0,0,0); HOOK.o={b:q,y:0,w:0}; for(let i=0;i<20;i++){ h.vel.set(0,0,0); physTick(1/60); } wheelPut(q,0); cam(CITY.x+34,CITY.y+34,CITY.z+92,CITY.x+8,CITY.y+38,CITY.z+60,58); }`;
/* cidade do alto: posições no sistema da vila */
const AE=(x,z,y,a,b,c,f)=>`cam(ALTO.x+(${x}),ALTO.y+${y},ALTO.z+(${z}),ALTO.x+(${a}),ALTO.y+${b},ALTO.z+(${c}),${f||62});`;
exports.a0=AE(150,150,95,-10,0,-10,58); exports.a1=AE(100,4,6,20,9,-2); exports.a2=AE(-4,34,6,30,12,-20,66); exports.a3=AE(20,92,6,-60,9,80); exports.a4=AE(100,60,7,118,12,20,60); exports.a5=AE(-150,40,8,-60,10,-10);
const IW=(x,y,z,a,b,c,f)=>`cam(${x},${y},${z},${a},${b},${c},${f||60});`;
exports.r0=IW(560,190,230,-60,120,1000,64); exports.r1=IW(900,70,300,100,120,900,62); exports.r2=IW(330,300,1500,0,170,900,60); exports.r3=IW(80,330,700,900,0,300,66);
exports.wf=AE(-8,150,6,-10,30,240,66); exports.r4=IW(330,120,1330,90,150,1150,60); exports.r5=`{ const p=ROAD.P[330], q=ROAD.P[352]; cam(p.x,p.y+7,p.z,q.x,q.y+4,q.z,66); }`; exports.r6=IW(300,260,800,-40,190,1000,66);
exports.b0=IW(740,120,300,540,10,540,58); exports.b1=IW(640,21,400,500,20,500,66); exports.b2=IW(505,20,480,620,16,500,62); exports.b3=IW(565,22,285,560,22,420,60); exports.u0=EYE(10,-205,20,-60,12,-275,60); exports.u1=EYE(-30,-228,6,-60,14,-280,66);
/* Operação Apagão: partida montada (gp primeiro) */
exports.gp=`LIVE.mission='apg'; LIVE.start='navio'; LIVE.noHangar=true; newMatch('A'); startRound();`+RUN(240);
const ATT=(x,z,yaw,n)=>`{ const F=fighters[0]; if(LIVE.mode[0]!=='chao') setMode(0,'chao',{pos:new V3(${x},20,${z}),why:'t'}); if(F.car) carOut(F); F.pos.set(${x},mGroundY(${x},${z},ZY(${x})+3),${z}); F.vel.set(0,0,0); F.hp=100; F.yaw=TPC.yaw=${yaw}; TPC.p=-.12; TPC.pos=null; }`+RUN(n||40);
exports.g1=ATT(560,470,-2.2); exports.g2=ATT(500,592,.4); exports.g3=ATT(-150,1134,-1.57); exports.g4=ATT(1140,40,-2.6);
exports.g5=`{ const F=fighters[0], q=ROAD.P[430], b=DYN.find(b=>b.car&&!b.gone&&!b.drv&&b.p.x<300); if(LIVE.mode[0]!=='chao') setMode(0,'chao',{pos:new V3(q.x,q.y,q.z)}); F.hp=100; b.p.set(q.x-q.tz*3,q.y+2,q.z+q.tx*3); b.q.setFromAxisAngle(UPY,Math.atan2(-q.tx,-q.tz)); b.v.set(q.tx*30,0,q.tz*30); b.w.set(0,0,0); b.chp=100; BOMB.holder=-1; carIn(F,b); TPC.yaw=Math.atan2(q.tx,q.tz); TPC.pos=null; keys.KeyW=true; }`+RUN(70)+`keys.KeyW=false;`;
const NT=v=>`{ LIVE.boom=[{name:"x x"}]; NIGHT.v=${v}; NIGHT.to=1; nightApply(); nightTick(0); }`;
exports.n0=NT(.40)+IW(300,260,800,-40,190,1000,66); exports.n1=NT(1)+IW(300,260,800,-40,190,1000,66); exports.n2=NT(1)+AE(-4,40,7,30,12,-20,66); exports.n3=NT(1)+IW(700,90,300,480,10,540,60);
exports.n4=NT(1)+`APG.on=true; APG.off=true; for(let i=0;i<240;i++) blackTick(1/20);`+IW(700,160,300,1150,20,250,60);
exports.dbg=`console.log('# BPM',BPM&&BPM.length,BPM&&BPM.map(m=>m.geometry.attributes.position.count+':'+m.material.name).join(' '),'BPH',BPH,'mode',APG.on,JSON.stringify(APG.taken)); cam(620,40,430,520,16,480,60);`;
exports.k0=AE(-150,-230,60,60,10,60,64);exports.k1=IW(-900,330,700,-230,240,1130,62);
exports.us=`{ const m=new THREE.Matrix4(), out=[]; scene.traverse(o=>{ if(!o.isMesh&&!o.isInstancedMesh) return; if(o.isInstancedMesh){ for(let i=0;i<o.count;i++){ o.getMatrixAt(i,m); const e=m.elements, x=e[12]+(o.parent===city.g?CITY.x:0)-CITY.x, z=e[14]+(o.parent===city.g?CITY.z:0)-CITY.z; if(x>-60&&x<-8&&z>-250&&z<-205&&out.length<14&&o.geometry.attributes.position.count>400&&!(e[13]<-50)) out.push([o.geometry.type,o.geometry.attributes.position.count,x|0,e[13]|0,z|0].join()); } } }); console.log('# '+out.join(' | ')); }`+EYE(20,-190,26,-40,6,-250,60);
/* de onde vêm os triângulos e as chamadas de desenho, na câmera atual */
const TRI=`{ const fr=new THREE.Frustum(), m=new THREE.Matrix4(); camera.updateMatrixWorld(); m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); fr.setFromProjectionMatrix(m); const L=[]; let tot=0, calls=0, sh=0; const vis=o=>{ for(let p=o;p;p=p.parent) if(!p.visible) return false; return true; };
 scene.traverse(o=>{ if(!(o.isMesh||o.isPoints)||!vis(o)) return; const g=o.geometry; if(!g||!g.attributes.position) return; const per=(g.index?g.index.count:g.attributes.position.count)/3, n=per*(o.isInstancedMesh?o.count:1); if(o.castShadow) sh+=n; if(o.frustumCulled){ if(!g.boundingSphere) g.computeBoundingSphere(); const s=g.boundingSphere.clone().applyMatrix4(o.matrixWorld); if(!fr.intersectsSphere(s)) return; } tot+=n; calls++; L.push([n,o.name||'',o.isInstancedMesh?'i'+o.count:'',per|0,o.material&&(o.material.name||o.material.type||'').replace('Mesh','').replace('Material',''),o.castShadow?'sh':'',o.frustumCulled?'':'nocull']); });
 L.sort((a,b)=>b[0]-a[0]); renderer.info.autoReset=false; renderer.info.reset(); const t0=performance.now(); renderScene(); const ms=performance.now()-t0; const ri=renderer.info.render; renderer.info.autoReset=true; console.log('#TRI cena '+(tot/1e6).toFixed(2)+'M em '+calls+' malhas; sombra pode '+(sh/1e6).toFixed(2)+'M; render real '+(ri.triangles/1e6).toFixed(2)+'M tri '+ri.calls+' chamadas '+ms.toFixed(0)+'ms | '+L.slice(0,26).map(q=>(q[0]/1000|0)+'k:'+q.slice(1).join('/')).join(' | ')); }`;
exports.t_base=TRI; exports.t_city=ATT(1154,330,3.14)+TRI; exports.t_alto=ATT(-226,1190,3.14)+TRI; exports.t_air=`cam(700,330,-200,1100,20,300,62);`+TRI;
const NOC=`{ const L=[]; const m4=new THREE.Matrix4(), p=new V3(); scene.traverse(o=>{ if(!o.isInstancedMesh||o.frustumCulled) return; let v=true; for(let q=o;q;q=q.parent) if(!q.visible) v=false; const g=o.geometry, per=(g.index?g.index.count:g.attributes.position.count)/3; if(per*o.count<12000) return; let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y0=1e9,y1=-1e9; const n=Math.min(o.count,4000); o.updateMatrixWorld(); for(let i=0;i<n;i++){ o.getMatrixAt(i,m4); p.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld); x0=Math.min(x0,p.x); x1=Math.max(x1,p.x); z0=Math.min(z0,p.z); z1=Math.max(z1,p.z); y0=Math.min(y0,p.y); y1=Math.max(y1,p.y); } L.push([(per*o.count/1000|0)+'k',o.count,per|0,v?'vis':'hid',o.castShadow?'sh':'',o.instanceMatrix.usage===35048?'dyn':'',Math.round((x0+x1)/2)+','+Math.round((z0+z1)/2),'r'+Math.round(Math.hypot(x1-x0,z1-z0)/2),'y'+Math.round(y0)+'..'+Math.round(y1),(o.material.map?'map':'')+(o.material.vertexColors?'vc':''),o.name].join('/')); }); console.log('#NOC '+L.length+' | '+L.join(' | ')); }`;
exports.noc=NOC;
exports.nocull=`ICULL.t=1e18;`; exports.icl=`console.log('#ICL '+ICULL.L.length+' '+ICULL.L.map(o=>{ const g=o.geometry, per=(g.index?g.index.count:g.attributes.position.count)/3, S=g.boundingSphere; return o.count+'x'+(per|0)+(o.frustumCulled?'':'!')+'@'+Math.round(S.center.x)+','+Math.round(S.center.y)+','+Math.round(S.center.z)+'r'+Math.round(S.radius)+(o.parent===scene?'':'P'+Math.round(o.parent.position.x)+','+Math.round(o.parent.position.y)); }).join(' | '));`;
exports.m0=`{ const L=MOR.L.filter(g=>g.alive&&g.pos.x>330), g=L[1]||L[0]; g.g.updateMatrixWorld(true); cam(g.pos.x+Math.sin(g.yaw)*10+4,g.pos.y+6,g.pos.z+Math.cos(g.yaw)*10,g.pos.x,g.pos.y+3.4,g.pos.z,46); }`;
exports.m1=`{ const p=sitePos(APGS[0]); cam(p.x+6,p.y+5,p.z+8,p.x-30,p.y+26,p.z-40,70); }`;
exports.m2=`{ const L=MOR.L.filter(g=>g.alive&&g.pos.x<330), g=L[0]; cam(g.pos.x+Math.sin(g.yaw)*11+3,g.pos.y+6,g.pos.z+Math.cos(g.yaw)*11,g.pos.x,g.pos.y+3.4,g.pos.z,46); }`;
exports.m3=ATT(1100,10,-2.4,60)+exports.m0; exports.m4=ATT(1100,10,-2.4,5)+`{ const L=MOR.L.filter(g=>g.alive&&g.pos.x>330).sort((a,b)=>a.pos.distanceTo(player.pos)-b.pos.distanceTo(player.pos)), g=L[0], F=fighters[0]; cam(F.pos.x,F.pos.y+5,F.pos.z,g.pos.x,g.pos.y+3,g.pos.z,30); console.log('#M '+L.map(g=>Math.round(g.pos.distanceTo(F.pos))+'m alt'+Math.round(g.pos.y-ZY(g.pos.x))+(g.g.visible?'':' oculto')+(g.gai.tgt?' mira':'')).join(' | ')); }`;
exports.px=`{ try{ initAudio(); }catch(e){} const rs=renderScene; renderScene=()=>{}; const fr=n=>{ let mx=0,sm=0; for(let i=0;i<n;i++){ window.__now=(window.__now||performance.now())+16.7; const a=performance.now(); frame(window.__now); const d=performance.now()-a; mx=Math.max(mx,d); sm+=d; } return [sm/n,mx]; };
 const F=fighters[0]; const out=[]; const b=fr(120); out.push('base '+b[0].toFixed(2)+'/'+b[1].toFixed(1));
 for(const [nm,fn] of [['explode1',()=>explode(new V3(F.pos.x+18,F.pos.y+2,F.pos.z+6),1)],['explode1b',()=>explode(new V3(F.pos.x-14,F.pos.y+2,F.pos.z+9),1)],['explode2',()=>explode(new V3(F.pos.x+10,F.pos.y+2,F.pos.z-16),2)],['boomSfx',()=>sfx.boom(new V3(F.pos.x+18,F.pos.y+2,F.pos.z+6),1)],['physBlast',()=>physBlast(new V3(F.pos.x+18,F.pos.y+2,F.pos.z+6),1)],['dmgHouses',()=>damageHousesAt(new V3(F.pos.x+18,F.pos.y+2,F.pos.z+6),24,9)],['carBoom',()=>{ const c=DYN.filter(q=>q.car&&!q.gone&&!q.exd).sort((a,b)=>a.p.distanceTo(F.pos)-b.p.distanceTo(F.pos))[0]; c.boomT=.01; }],['collapse',()=>{ const h=city.houses.filter(h=>h.alive).sort((a,b)=>Math.hypot(CITY.x+a.x-F.pos.x,CITY.z+a.z-F.pos.z)-Math.hypot(CITY.x+b.x-F.pos.x,CITY.z+b.z-F.pos.z))[1]; collapseHouse(h); }]]){ const a=performance.now(); try{ fn(); }catch(e){ out.push(nm+' ERR '+e.message); continue; } const d=performance.now()-a, f1=fr(1), f=fr(40); out.push(nm+' chamada '+d.toFixed(1)+'ms, 1o quadro '+f1[1].toFixed(1)+', depois '+f[0].toFixed(2)+'/'+f[1].toFixed(1)); fr(200); }
 renderScene=rs; console.log('#PX '+out.join(' | ')+' | DYN '+DYN.length+' debris '+(typeof debris!=='undefined'?debris.length:'?')); }`;
exports.px_city=ATT(1154,330,3.14)+exports.px;
exports.att_city=ATT(1154,330,3.14);
exports.ls=RUN(400)+`{ try{ liveSteps(); }catch(e){ console.log('#LS ERR '+e.stack); } const el=document.getElementById('lvsteps'); console.log('#LS '+(el?el.style.display+' | '+el.innerText.replace(/\\n/g,' / '):'sem el')+' | board '+!!LIVE.board+' apg '+apgLive()+' panel '+!!LIVE.panel+' modo '+LIVE.mode[0]+' auto '+LIVE.auto+' fase '+R.phase); }`;
exports.ls2=RUN(120)+`{ const el=document.getElementById('lvsteps'); console.log('#LS2 '+(el?el.style.display+' '+el.innerText.slice(0,60):'sem el')); }`;
/* volta pelo mapa: o jogador é levado a cada ponto e a foto é da câmera do jogo */
{ const P=[]; const B=[[0,60,3.1],[0,-60,0],[60,5,-1.6],[-60,5,1.6],[120,-20,-2.2],[-115,60,2.2],[-18,-74,.6],[150,58,-1],[84,100,2.6],[0,150,3.1],[-90,-87,.8],[176,-5,-1.6],[40,84,1],[-150,-5,1.6]]; B.forEach(q=>P.push([1150+q[0],250+q[1],q[2]]));
  const A=[[0,30,3.1],[60,4,-1.6],[-60,-4,1.6],[-100,40,2.4],[100,-50,-.8],[4,90,3.1],[-4,-90,0],[-128,6,1.6],[48,60,2],[150,4,-1.6],[-98,-70,0],[100,70,3.1]]; A.forEach(q=>P.push([-230+q[0],1130+q[1],q[2]]));
  [[560,470,-2.2],[500,592,.4],[610,372,2],[660,420,0],[474,650,1],[640,640,2.6]].forEach(q=>P.push(q));
  P.forEach((q,i)=>{ exports['v'+String(i).padStart(2,'0')]=ATT(q[0],q[1],q[2],10); }); exports.__tour=P.length; }
exports.mt1=`cam(-700,300,560,-330,240,1000,50);`; exports.mt2=`cam(1500,160,900,1900,60,1500,55);`; exports.mt3=`cam(250,180,760,-60,170,1000,45);`;
exports.ae1=`cam(1150,150,400,1150,10,250,55);`; exports.ae2=`cam(-230,330,1290,-230,190,1130,55);`; exports.ae3=`cam(1230,70,330,1150,10,250,55);`;
exports.ae4=`cam(-150,300,1200,-230,190,1130,55);`; exports.ae5=`cam(-230,420,1131,-230,190,1130,50);`;
exports.chr1=ATT(1150,310,3.1,10)+`{ const F=fighters[0], p=F.pos; cam(p.x+2.2,p.y+2.2,p.z+3.4,p.x,p.y+1.5,p.z,42); }`;
exports.chr2=ATT(1150,310,3.1,10)+`{ const F=fighters[0], p=F.pos; cam(p.x-6,p.y+2.4,p.z-1,p.x,p.y+1.3,p.z,40); }`;
exports.chr3=ATT(1150,310,3.1,10)+`{ const F=fighters[0], p=F.pos; cam(p.x+3,p.y+4.2,p.z+9,p.x,p.y+3,p.z,42); }`;
exports.chr4=ATT(1150,310,3.1,10)+`{ const F=fighters[0], p=F.pos; cam(p.x-8,p.y+4,p.z-4,p.x,p.y+3,p.z,42); }`;
exports.bch1=`cam(1290,6,120,1150,14,250,60);`; exports.bch2=`cam(1040,5,60,1150,20,250,60);`; exports.sea1=`cam(1500,4,-100,1150,30,250,60);`;
exports.al1=ATT(-230+63,1130+40,3.1,10); exports.al2=ATT(-230+38,1130-46,0,10); exports.al3=ATT(-230+106,1130+40,1.6,10); exports.al4=ATT(-230-66,1130+88,1.6,10);
/* derrubada no Alto e na praia: vários tempos da mesma queda */
const BLD=(alto,n)=>`{ R.phase='play'; if(!window.__B){ const H=city.houses.filter(h=>h.alive&&h.hx&&!!h.alto===${alto}&&h.hp!==undefined&&h!==USINA.h&&h!==RADAR.h).sort((a,b)=>(b.h||0)-(a.h||0)); const h=H[${alto?6:2}]; window.__B=h; const cx=CITY.x+h.x, cz=CITY.z+h.z; let k=0; for(const o of [-.6,0,.6]) k+=wreckHit(h,new V3(cx+h.hx-1,ZY(cx)+3,cz+o*h.hz),3.6,17,13); for(const o of [-.6,0,.6]) k+=wreckHit(h,new V3(cx+o*h.hx,ZY(cx)+3,cz+h.hz-1),3.6,17,13); console.log('#blocos '+k); } const h=window.__B, cx=CITY.x+h.x, cz=CITY.z+h.z; `+TKK(n)+` cam(cx+52,ZY(cx)+24,cz+44,cx,ZY(cx)+10,cz,55); }`;
exports.bA0=BLD(true,20); exports.bA1=BLD(true,50); exports.bA2=BLD(true,50); exports.bA3=BLD(true,200);
exports.bP0=BLD(false,6); exports.bP1=BLD(false,60); exports.bP2=BLD(false,90); exports.bP3=BLD(false,220);
exports.nm=`LIVE.forceAuto=true; newMatch("A");`+RUN(5)+`startRound();`+RUN(5);
exports.bA4=`{ const h=window.__B, cx=CITY.x+h.x, cz=CITY.z+h.z; `+TKK(500)+` cam(cx+34,ZY(cx)+16,cz+30,cx,ZY(cx)+3,cz,55); console.log('#resto corpos '+WB.length+' pilha '+PILE.size+' cobertura '+COL.filter(o=>o.stub).length); }`;
exports.bA5=`{ const h=window.__B, cx=CITY.x+h.x, cz=CITY.z+h.z; cam(cx-30,ZY(cx)+7,cz-26,cx,ZY(cx)+2,cz,60); }`;
exports.wxr=`WTH.lock='chuva'; LIVE.forceAuto=true; newMatch("A");`+RUN(5)+`startRound();`+RUN(40)+ATT(1150,310,3.1,20);
exports.wxf=`WTH.k='neblina'; if(WTH.rain) WTH.rain.visible=false; cam(900,120,700,1150,30,250,60);`;
exports.wxf2=`WTH.k='neblina';`+ATT(1150,310,3.1,5);
exports.aa1=`WTH.k='limpo'; { const a=AAG.L[0]; cam(a.x+9,a.y+5,a.z+10,a.x,a.y+1.5,a.z,50); }`;
exports.aa2=`{ const a=AAG.L[2]; cam(a.x+26,a.y+14,a.z+30,a.x,a.y+1.5,a.z,50); }`;
exports.fl1=`{ const f=fighters[0]; FLR.cd.A=FLR.cd.D=0; flareCall(f,new V3(f.pos.x+10,f.pos.y,f.pos.z-45)); }`+RUN(150)+ATT(1150,310,3.1,2);
exports.sl1=`{ const P=ROAD.P; for(let i=10;i<P.length-10&&!SLD.L.length;i+=4) slideTry(new V3(P[i].x,P[i].y,P[i].z),1.5); const s=SLD.L[0]; console.log('#sld '+SLD.L.length); const q=roadNear(s.x,s.z), p=ROAD.P[q.i]; cam(s.x+p.tx*34+p.tz*4,s.y+12,s.z+p.tz*34-p.tx*4,s.x,s.y+1,s.z,55); }`;
/* câmera: de costas para a parede, de lado, num beco */
const CAMW=(i,dx,dz,yaw)=>`{ const h=city.houses.filter(h=>h.alive&&h.tower&&!h.alto&&Math.hypot(h.x,h.z)<160)[${i}], cx=CITY.x+h.x, cz=CITY.z+h.z; window.__cw=[cx+${dx}*(h.hx+2.2),cz+${dz}*(h.hz+2.2)]; }`+'{ const q=window.__cw; '+ATT('q[0]','q[1]',yaw,25)+' }';
exports.cw1=`LIVE.forceAuto=false;`+CAMW(3,1,0,1.57); exports.cw2=CAMW(3,1,0,0); exports.cw3=CAMW(5,0,1,3.14); exports.cw4=CAMW(5,0,1,0);
exports.cnt=`{ let n=0,b=0,au=0,m=0,inv=0; const top={}; scene.traverse(o=>{ n++; if(o.isBone) b++; if(o.matrixAutoUpdate) au++; if(o.isMesh) m++; }); scene.children.forEach(c=>{ let k=0; c.traverse(()=>k++); if(k>40) top[(c.name||c.type)+"#"+c.id]=k; }); console.log("#objetos "+n+" ossos "+b+" auto "+au+" malhas "+m+" grupos grandes "+JSON.stringify(Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,14))); }`;
exports.mxc=`{ const O=THREE.Object3D.prototype, u=O.updateMatrix; let n=0; O.updateMatrix=function(){ n++; u.call(this); }; for(let i=0;i<30;i++){ window.__now=(window.__now||performance.now())+16.7; frame(window.__now); } O.updateMatrix=u; let tot=0; scene.traverse(()=>tot++); console.log("#matrizes por quadro "+(n/30|0)+" objetos na cena "+tot+" longe "+MXS.far+" peças fora "+MXS.det); }`;
exports.sky1=`cam(1150,600,250,1150,0,260,60);`;
exports.rb=`{ const f=fighters[3], m=f.robot, o=m.userData.one; let t=0,b=0; m.traverse(q=>{ t++; if(q.isBone) b++; }); const K={}; m.traverse(q=>{ if(!q.isBone){ const k=(q.type)+(q.visible?"+":"-")+(q.children.length?"c":""); K[k]=(K[k]||0)+1; } }); console.log("#robo objetos "+t+" ossos "+b+" partes "+o.parts.length+" fora "+(o.det?o.det.length:0)+" "+JSON.stringify(K)+" pais "+[...new Set(o.parts.filter(p=>p.parent).map(p=>p.parent.type+":"+p.parent.name))].slice(0,12).join(",")); }`;
exports.pl0=`LIVE.forceAuto=false; LIVE.auto=false; newMatch("A");`+RUN(5)+`startRound();`+RUN(20)+`{ setMode(0,'chao',{pos:new V3(BSLOT[0][0]+6,CITY.y+1,BSLOT[0][1]),why:'t'}); }`+RUN(10)+`{ console.log('#antes modo '+LIVE.mode[0]+' aim '+mouse.aimMode+' pmode '+pMode()); takePlane(0,0); }`+RUN(30)+`{ console.log('#embarcou modo '+LIVE.mode[0]+' pmode '+pMode()+' land '+player.landState+' aimMode '+mouse.aimMode+' mouseAim '+player.mouseAim+' v '+player.speed.toFixed(0)+' thr '+player.throttle); }`+RUN(420)+`{ console.log('#depois land '+player.landState+' y '+player.pos.y.toFixed(0)+' v '+player.speed.toFixed(0)+' aimMode '+mouse.aimMode+' mouseAim '+player.mouseAim+' assist '+player.assist+' locked '+mouse.locked+' inFlight '+inFlight()); const q0=aimQ.clone(); mouse.locked=true; for(let i=0;i<20;i++) window.dispatchEvent(new MouseEvent('mousemove',{movementX:25,movementY:0,clientX:600,clientY:300})); console.log('#aimQ mudou '+(q0.angleTo(aimQ)).toFixed(3)); const f0=new V3(0,0,-1).applyQuaternion(player.q); `+RUN(90)+` const f1=new V3(0,0,-1).applyQuaternion(player.q); console.log('#nariz virou '+f0.angleTo(f1).toFixed(2)+' rad em 1,5 s; in '+JSON.stringify(player.in)); }`;
exports.ui0=`LIVE.forceAuto=false; LIVE.auto=false; newMatch("A");`+RUN(5)+`startRound();`+RUN(20)+`{ setMode(0,'chao',{pos:new V3(BSLOT[0][0]+6,CITY.y+1,BSLOT[0][1]),why:'t'}); fighters[0].hp=64; }`+RUN(30);
exports.ui1=`{ takePlane(0,0); keys.KeyR=true; }`+RUN(100)+`keys.KeyR=false;`+RUN(5);
exports.ui2=`{ const p=player; p.tko=null; p.q.setFromAxisAngle(UPY,Math.PI); liftOff(p,BASES[p.team],'NO AR'); p.speed=75; p.vel.set(0,8,75); p.pos.y+=40; camQ.copy(p.q); syncAim(p); }`+RUN(150);
exports.jp1=`{ const b=DYN.find(q=>q.car&&!q.gone&&q.p.x>330); window.__jb=b; cam(b.p.x+7,b.p.y+4.5,b.p.z+8,b.p.x,b.p.y+.3,b.p.z,50); }`;
exports.jp2=`{ const b=window.__jb; cam(b.p.x-8,b.p.y+3,b.p.z-7,b.p.x,b.p.y+.3,b.p.z,50); }`;
exports.hg1=`{ R.phase='play'; const H=HANG[1]; cam(H.x+70,CITY.y+26,H.z+38,H.x,CITY.y+8,H.z,55); hangHit(H,140,null); }`+RUN(60);
exports.hg2=`{ const H=HANG[1]; hangHit(H,400,null); }`+RUN(50)+`{ const H=HANG[1]; cam(H.x+70,CITY.y+26,H.z+38,H.x,CITY.y+8,H.z,55); }`;
exports.hg3=RUN(260)+`{ const H=HANG[1]; cam(H.x+60,CITY.y+18,H.z-30,H.x,CITY.y+4,H.z,55); }`;
exports.top1=`cam(1150,520,251,1150,0,250,62);`; exports.top2=`cam(1150,300,560,1150,0,250,55);`;
exports.fr1=ATT(1150,330,3.14,5)+`{ R.phase='play'; const f=fighters[0]; for(const o of [[-6,-22],[3,-26],[10,-20]]) fireAdd(f.pos.x+o[0],f.pos.z+o[1],3,0); }`+RUN(120)+ATT(1150,330,3.14,1);
exports.us1=`cam(CITY.x+USINA.x+95,CITY.y+62,CITY.z+USINA.z+105,CITY.x+USINA.x-4,CITY.y+12,CITY.z+USINA.z,55);`; exports.us2=`cam(CITY.x+USINA.x-70,CITY.y+26,CITY.z+USINA.z+80,CITY.x+USINA.x-10,CITY.y+10,CITY.z+USINA.z+5,55);`;
exports.cb1=ATT(1150,330,3.14,5)+`{ R.phase='play'; const f=fighters[0]; const b=DYN.filter(q=>q.car&&!q.gone).sort((a,c)=>a.p.distanceTo(f.pos)-c.p.distanceTo(f.pos))[0]; window.__cb=b; b.chp=0; b.boomT=.05; }`+RUN(45)+`{ const b=window.__cb; cam(b.p.x+9,b.p.y+5,b.p.z+10,b.p.x,b.p.y+1,b.p.z,55); console.log('#carro exd '+b.exd+' burn '+b.burn+' rodas '+JSON.stringify(b.lw)); }`;
exports.cb2=RUN(200)+`{ const b=window.__cb; cam(b.p.x+9,b.p.y+5,b.p.z+10,b.p.x,b.p.y+1,b.p.z,55); }`;
exports.gs1=ATT(1150+198,250+60,3.14,8); exports.gs2=ATT(1150-60,250+91,1.57,8); exports.gs3=ATT(1150-70,250+20,-1.9,8); exports.gs4=ATT(1150+120,250-198,-1.57,8);
exports.sn0=`{ window.__sl=[]; AC=AC||{currentTime:0,state:'running'}; muted=false; const t0=tone; tone=function(a,b,c,d,e){ window.__sl.push((LIVE.t||0).toFixed(1)+'/'+R.phase+' tone '+a+'>'+b+' '+c+'s '+d+' v'+(+e).toFixed(3)+' @'+(new Error().stack.split('\\n')[2]||'').trim().slice(0,60)); }; const n0=noise; noise=function(a,b,c){ window.__sl.push((LIVE.t||0).toFixed(1)+'/'+R.phase+' noise v'+(+a).toFixed(2)+' '+b+'s '+c+' @'+(new Error().stack.split('\\n')[2]||'').trim().slice(0,60)); }; const s0=smp; smp=function(n,v){ window.__sl.push((LIVE.t||0).toFixed(1)+'/'+R.phase+' smp '+n+' v'+(+v||1).toFixed(2)); return true; }; LIVE.forceAuto=false; LIVE.auto=false; newMatch("A"); }`+RUN(240)+`{ startRound(); }`+RUN(900)+`{ const c={}; for(const s of window.__sl){ const k=s.replace(/^[0-9.]+\\//,''); c[k]=(c[k]||0)+1; } console.log('#sons '+window.__sl.length+' :: '+Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,22).map(e=>e[1]+'x '+e[0]).join(' || ')); console.log('#primeiros '+window.__sl.slice(0,14).join(' || ')); }`;
exports.bP4=`{ const h=window.__B, cx=CITY.x+h.x, cz=CITY.z+h.z; `+TKK(300)+` cam(cx+60,ZY(cx)+34,cz+50,cx,ZY(cx)+12,cz,55); console.log('#casa viva '+h.alive+' g.visible '+h.g.visible+' segs '+(h.segs?h.segs.length:0)+' zerado '+(h.segs?h.segs.map(s=>{ const p=s.geo.attributes.position.array; let n=0; for(let i=s.a;i<s.b;i++) if(p[i]!==0) n++; return n; }).join(','):'')); }`;
exports.bP5=`{ const h=window.__B, cx=CITY.x+h.x, cz=CITY.z+h.z; cam(cx+95,ZY(cx)+95,cz+95,cx,ZY(cx)+14,cz,50); const L=[]; scene.traverse(o=>{ if(o.isMesh&&o.visible&&o.geometry&&o.geometry.boundingSphere){ } }); console.log('#h '+h.h+' hx '+h.hx+' torre '+h.tower+' chaves '+Object.keys(h).join(',')); }`;
exports.bP6=`{ const h=window.__B, cx=CITY.x+h.x, cz=CITY.z+h.z; cam(cx-95,ZY(cx)+80,cz-80,cx,ZY(cx)+14,cz,50); }`;
exports.bP7=`{ const h=window.__B; const W=h.W; console.log("#W "+(W?Object.keys(W).join(","):"-")+" | malha visível "+(W&&W.m?W.m.visible:"?")+" pai "+(W&&W.m&&W.m.parent?W.m.parent.type:"-")+" doom "+(W&&W.doom)+" dead "+(W&&W.dead)+" bodies "+(typeof WB!=="undefined"?WB.length:"?")); }`;
exports.bP8=`{ const h=window.__B, cx=CITY.x+h.x, cz=CITY.z+h.z, y0=ZY(cx); const L=[]; scene.traverse(o=>{ if(!o.isMesh||!o.geometry) return; let v=o; while(v){ if(!v.visible) return; v=v.parent; } const g=o.geometry; if(!g.boundingBox) g.computeBoundingBox(); const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld); if(b.min.x<cx+2&&b.max.x>cx-2&&b.min.z<cz+2&&b.max.z>cz-2&&b.max.y>y0+30&&(b.max.x-b.min.x)<80){ L.push(o.type+':'+(o.name||'')+' mat='+(o.material&&(o.material.name||o.material.type))+' tam='+(b.max.x-b.min.x|0)+'x'+(b.max.y-b.min.y|0)+' inst='+(o.count||'')+' pai='+(o.parent&&(o.parent.name||o.parent.type))+' transp='+(o.material&&o.material.transparent)); } }); console.log('#sobrou '+L.length+' :: '+L.join(' || ')); }`;
exports.bP9=`{ const h=window.__B, W=h.W, n=W.C.length, s0=W.C.filter(c=>c.st===0).length, top=Math.max(...W.C.filter(c=>c.st===0).map(c=>c.c.y+c.hy)); console.log("#celulas "+n+" de pé "+s0+" topo "+top.toFixed(0)+" de "+h.h+" ruin "+JSON.stringify(W.ruin)+" go "+W.go+" quiet "+W.quiet+" hp "+W.hp+" h.hp "+h.hp+" estados "+JSON.stringify(W.C.reduce((a,c)=>{a[c.st]=(a[c.st]||0)+1;return a;},{}))); }`;
exports.bPa=`{ const h=window.__B, cx=CITY.x+h.x, cz=CITY.z+h.z, y0=ZY(cx), hx=(h.hx||8), hz=(h.hz||8); const L=[]; scene.traverse(o=>{ if(!(o.isMesh||o.isPoints||o.isLine)||!o.geometry||!o.geometry.attributes.position) return; let v=o; while(v){ if(!v.visible) return; v=v.parent; } if(o.isSkinnedMesh) return; const P=o.geometry.attributes.position, a=P.array, e=o.matrixWorld.elements; let n=0, ymax=-1e9; const st=P.data?P.data.stride:3, of=P.offset||0, arr=P.data?P.data.array:a; for(let i=0;i<P.count;i++){ const x=arr[i*st+of], y=arr[i*st+of+1], z=arr[i*st+of+2]; const X=e[0]*x+e[4]*y+e[8]*z+e[12], Y=e[1]*x+e[5]*y+e[9]*z+e[13], Z=e[2]*x+e[6]*y+e[10]*z+e[14]; if(Math.abs(X-cx)<hx+1&&Math.abs(Z-cz)<hz+1&&Y>y0+12){ n++; if(Y>ymax) ymax=Y; } } if(n>0&&!o.isInstancedMesh) L.push((o.name||o.type)+' n='+n+' topo='+(ymax-y0|0)+' mat='+(o.material&&(o.material.name||o.material.type))+' transp='+(o.material&&o.material.transparent)+' verts='+P.count+' pai='+(o.parent&&(o.parent.name||o.parent.type))); if(o.isInstancedMesh){ const M=new THREE.Matrix4(), V=new THREE.Vector3(); let k=0; for(let i=0;i<o.count;i++){ o.getMatrixAt(i,M); V.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld); if(Math.abs(V.x-cx)<hx+1&&Math.abs(V.z-cz)<hz+1&&V.y>y0+12&&Math.abs(M.elements[0])+Math.abs(M.elements[5])>.01) k++; } if(k) L.push('INST '+(o.name||'')+' k='+k+' mat='+(o.material&&o.material.type)+' pai='+(o.parent&&(o.parent.name||o.parent.type))); } }); console.log('#coluna h='+h.h+' hx='+hx+' :: '+L.join(' || ')); }`;
exports.bPb=`{ const h=window.__B, cx=CITY.x+h.x, cz=CITY.z+h.z, y0=ZY(cx), hx=(h.hx||8), hz=(h.hz||8); scene.traverse(o=>{ if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry) return; let v=o; while(v){ if(!v.visible) return; v=v.parent; } const P=o.geometry.attributes.position; if(P.count!==216) return; const a=P.array, e=o.matrixWorld.elements; let mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9], n=0; for(let i=0;i<P.count;i++){ const x=a[i*3],y=a[i*3+1],z=a[i*3+2]; const X=e[0]*x+e[4]*y+e[8]*z+e[12], Y=e[1]*x+e[5]*y+e[9]*z+e[13], Z=e[2]*x+e[6]*y+e[10]*z+e[14]; if(Math.abs(X-cx)<hx+1&&Math.abs(Z-cz)<hz+1&&Y>y0+12){ n++; mn[0]=Math.min(mn[0],X-cx); mn[1]=Math.min(mn[1],Y-y0); mn[2]=Math.min(mn[2],Z-cz); mx[0]=Math.max(mx[0],X-cx); mx[1]=Math.max(mx[1],Y-y0); mx[2]=Math.max(mx[2],Z-cz); } } if(!n) return; const m=o.material; console.log('#m216 n='+n+' min='+mn.map(q=>q.toFixed(1))+' max='+mx.map(q=>q.toFixed(1))+' cor='+(m.color&&m.color.getHexString())+' vc='+m.vertexColors+' map='+!!m.map+' ud='+JSON.stringify(o.userData).slice(0,200)+' cast='+o.castShadow+' ro='+o.renderOrder+' pos='+o.position.toArray().map(q=>q|0)+' paiUd='+JSON.stringify(o.parent.userData).slice(0,100)+' irmaos='+o.parent.children.length+' avo='+(o.parent.parent&&o.parent.parent.type)); }); }`;
exports.bPc=`{ const h=window.__B, cx=CITY.x+h.x, cz=CITY.z+h.z, y0=ZY(cx), hx=(h.hx||8), hz=(h.hz||8); scene.traverse(o=>{ if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry) return; let v=o; while(v){ if(!v.visible) return; v=v.parent; } const P=o.geometry.attributes.position; if(P.count!==216) return; const a=P.array, e=o.matrixWorld.elements, C=o.geometry.attributes.color; const S=new Set(); for(let i=0;i<P.count;i++){ const x=a[i*3],y=a[i*3+1],z=a[i*3+2]; const X=e[0]*x+e[4]*y+e[8]*z+e[12], Y=e[1]*x+e[5]*y+e[9]*z+e[13], Z=e[2]*x+e[6]*y+e[10]*z+e[14]; if(Math.abs(X-cx)<hx+1&&Math.abs(Z-cz)<hz+1&&Y>y0+12) S.add((X-cx).toFixed(1)+','+(Y-y0).toFixed(1)+','+(Z-cz).toFixed(1)+(C?' c'+C.getX(i).toFixed(2):'')); } const m=o.material; console.log('#v '+[...S].join(' | ')+' ## img='+(m.map.image&&(m.map.image.width+'x'+m.map.image.height))+' rough='+m.roughness+' metal='+m.metalness+' emis='+(m.emissive&&m.emissive.getHexString())+' segsMesmoGeo='+h.segs.filter(s=>s.geo===o.geometry).length+' outrasCasasComEsteGeo='+city.houses.filter(q=>q.segs&&q.segs.some(s=>s.geo===o.geometry)).length+' hsegs='+h.segs.length+' idx='+city.houses.indexOf(h)+' tower='+h.tower+' kind='+(h.kind||h.type||h.style)); }); }`;
exports.bPd=`{ const h=window.__B; scene.traverse(o=>{ if(!o.isMesh||o.isSkinnedMesh||!o.geometry||o.geometry.attributes.position.count!==216||!o.material.metalnessMap) return; let v=o, ch=[]; while(v){ ch.push(v.type+(v.visible?'':'(oculto)')+(v===h.g?'=h.g':'')+(v===scene?'=cena':'')); v=v.parent; } console.log('#cadeia '+ch.join(' < ')+' | filhos '+o.parent.children.map(c=>c.type+':'+(c.geometry?c.geometry.attributes.position.count:'-')+(c.visible?'':'x')).join(',')+' | donoCasa='+city.houses.findIndex(q=>q.g===o.parent)+' alvo='+city.houses.indexOf(h)+' h.g.visible='+h.g.visible+' h.alive='+h.alive+' on='+h.on+' FALLS='+FALLS.length); }); }`;
exports.bPe=`{ const h=window.__B; const sum=g=>g.children.map(c=>c.type+':'+(c.geometry?c.geometry.attributes.position.count:'-')+(c.visible?'':'x')).join(','); console.log('#hg '+sum(h.g)+' pos '+h.g.position.toArray().map(q=>q|0)+' pai '+(h.g.parent&&h.g.parent.type)+' paiÉcity.g '+(h.g.parent===city.g)+' ud '+Object.keys(h.g.userData)); scene.traverse(o=>{ if(!o.isMesh||o.isSkinnedMesh||!o.geometry||o.geometry.attributes.position.count!==216||!o.material.metalnessMap) return; const p=o.parent; console.log('#orf '+sum(p)+' pos '+p.position.toArray().map(q=>q|0)+' ud '+Object.keys(p.userData)+' paiÉcity.g '+(p.parent===city.g)+' é h.g '+(p===h.g)+' mesmaGeo '+h.g.children.some(c=>c.geometry===o.geometry)+' matIdx '+BLDM.indexOf(o.material)+' name '+p.name); }); }`;
const GHO=`{ if(!window.__GH){ window.__GH=1; R.phase='play'; city.houses.forEach(h=>{ if(h.segs){ houseBatch(h,false); h.g.visible=false; } }); const M=[]; scene.traverse(o=>{ if(!(o.isMesh)||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry||!o.geometry.attributes.position) return; let v=o; while(v){ if(!v.visible) return; v=v.parent; } if(o.geometry.attributes.position.count>60000) return; M.push(o); }); const R2=[]; for(const h of city.houses){ if(!h.hx||!h.segs) continue; const cx=CITY.x+h.x, cz=CITY.z+h.z, y0=ZY(cx), hx=h.hx-1.6, hz=h.hz-1.6, top=y0+(h.h||8)+12; let n=0, who=''; for(const o of M){ const s=o.geometry.boundingSphere||(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere); const P=o.geometry.attributes.position, a=P.array, e=o.matrixWorld.elements; if(P.data) continue; let k=0; for(let i=0;i<P.count;i++){ const x=a[i*3],y=a[i*3+1],z=a[i*3+2]; const X=e[0]*x+e[4]*y+e[8]*z+e[12]; if(Math.abs(X-cx)>hx) continue; const Z=e[2]*x+e[6]*y+e[10]*z+e[14]; if(Math.abs(Z-cz)>hz) continue; const Y=e[1]*x+e[5]*y+e[9]*z+e[13]; if(Y>y0+2.5&&Y<top) k++; } if(k){ n+=k; who+=(o.material.type||'')+':'+k+(o.material.map?'m':'')+' '; } } if(n) R2.push((h.alto?'ALTO':h.bas?'BASE':'PRAIA')+'#'+city.houses.indexOf(h)+' h='+(h.h|0)+' sobra='+n+' ['+who+']'); } console.log('#fantasmas '+R2.length+' de '+city.houses.length+' :: '+R2.join(' || ')); } }`;
exports.gh0=GHO+`cam(CITY.x+150,ZY(CITY.x)+110,CITY.z+170,CITY.x,ZY(CITY.x)+10,CITY.z,60);`;
exports.gh1=GHO+`cam(ALTO.x+110,ZY(ALTO.x)+80,ALTO.z+120,ALTO.x,ZY(ALTO.x)+8,ALTO.z,60);`;
exports.gh2=GHO+`cam(ALTO.x-40,ZY(ALTO.x)+14,ALTO.z+50,ALTO.x,ZY(ALTO.x)+6,ALTO.z,65);`;
exports.gh3=GHO+`cam(BASEA.x+120,ZY(BASEA.x)+70,BASEA.z+120,BASEA.x,ZY(BASEA.x)+8,BASEA.z,60);`;
const AHS=(i,alto,pw)=>`{ R.phase='play'; const H=city.houses.filter(h=>h.hx&&!!h.alto===${alto}&&h.hp!==undefined&&h!==USINA.h&&h!==RADAR.h&&h.segs&&h.segs.length); const h=H[${i}%H.length]; const cx=CITY.x+h.x, cz=CITY.z+h.z; if(h.alive&&!h.__t){ h.__t=1; const s=[[1,0],[0,1],[-1,0],[0,-1]][${i}%4]; for(const o of [-.5,.5]){ const p=new V3(cx+s[0]*(h.hx-1)+s[1]*o*h.hx,ZY(cx)+3+(${i}%3)*4,cz+s[1]*(h.hz-1)+s[0]*o*h.hz); explode(p,${pw}); blastHurt(p,10,60,null); damageHousesAt(p,9*${pw},16*${pw},null); } } `+TKK(420)+` const W=h.W; let fl=0,s1=0,low=1e9,n0=0; if(W&&W.on){ W.C.forEach(c=>{ if(c.st===1) s1++; if(!c.st){ n0++; low=Math.min(low,c.c.y-c.e[1]); } }); const Q=W.C.filter(c=>!c.st&&c.j===0); const ok=new Set(Q); while(Q.length){ const c=Q.pop(); for(const n of c.nb) if(!n.st&&!ok.has(n)){ ok.add(n); Q.push(n); } } fl=W.C.filter(c=>!c.st&&!ok.has(c)).length; } console.log('#AH ${alto?'alto':'praia'} ${i} casa#'+city.houses.indexOf(h)+' viva '+h.alive+' on '+!!(W&&W.on)+' de pé '+n0+' soltas no ar '+fl+' tombando '+s1+' base '+(low>1e8?'-':low.toFixed(1))+' G '+(W?W.G.length:0)+' corpos '+WB.length+' hp '+h.hp); cam(cx+34,ZY(cx)+16,cz+30,cx,ZY(cx)+7,cz,55); }`;
for(let i=0;i<12;i++){ exports['ah'+i]=AHS(i,true,i%2?1.6:1); exports['ph'+i]=AHS(i+3,false,i%2?2:1.3); }
exports.rerr=`{ try{ renderer.render(scene,camera); console.log('#render ok'); }catch(e){ console.log('#stack '+e.stack.split('\\n').slice(0,6).join(' | ')); const bad=[]; scene.traverse(o=>{ if(o.geometry&&o.geometry.attributes) for(const k in o.geometry.attributes) if(!o.geometry.attributes[k]) bad.push(o.type+' '+k+' mat '+(o.material&&o.material.type)+' pai '+(o.parent&&o.parent.type)+' vis '+o.visible+' count '+o.count+' nome '+o.name); if(o.isInstancedMesh&&(!o.instanceMatrix)) bad.push('inst sem matriz'); if(o.isInstancedMesh&&o.instanceColor===null&&0) bad.push('x'); }); console.log('#ruins '+bad.join(' || ')); } }`;
exports.rerr2=`{ const r0=renderer.renderBufferDirect; let last=null; renderer.renderBufferDirect=function(c,s,g,m,o,gr){ last=[g,m,o]; return r0.apply(this,arguments); }; try{ renderer.render(scene,camera); console.log('#render ok'); }catch(e){ const [g,m,o]=last; let ch=[],v=o; while(v){ ch.push(v.type+(v.name?':'+v.name:'')); v=v.parent; } console.log('#culpado '+ch.join('<')+' mat '+m.type+' key '+(m.customProgramCacheKey?m.customProgramCacheKey():'')+' attrs '+Object.keys(g.attributes).map(k=>k+'='+(g.attributes[k]?g.attributes[k].count:'NULL')).join(',')+' inst '+o.isInstancedMesh+' count '+o.count+' iC '+o.instanceColor+' ud '+JSON.stringify(o.userData).slice(0,150)+' sk '+o.isSkinnedMesh+' pts '+o.isPoints+' morph '+JSON.stringify(Object.keys(g.morphAttributes||{}))); } renderer.renderBufferDirect=r0; }`;
exports.fd0=`cam(ALTO.x+22,ZY(ALTO.x)+3.2,ALTO.z-2,ALTO.x+48,ZY(ALTO.x)+3,ALTO.z-12,70);`;
exports.fd1=`cam(ALTO.x+20,ZY(ALTO.x)+9,ALTO.z-50,ALTO.x+48,ZY(ALTO.x)+4,ALTO.z-21,60);`;
exports.fd2=`{ const h=city.houses.filter(q=>q.alto).sort((a,b)=>Math.hypot(a.x-(ALTO.x-CITY.x)-48,a.z-(ALTO.z-CITY.z)+21)-Math.hypot(b.x-(ALTO.x-CITY.x)-48,b.z-(ALTO.z-CITY.z)+21))[0]; const cx=CITY.x+h.x, cz=CITY.z+h.z; R.phase='play'; const p=new V3(cx-h.hx+1,ZY(cx)+3,cz+h.hz*.3); wreckHit(h,p,3.2,9,13); `+TKK(240)+` const W=h.W; console.log('#fd viva '+h.alive+' on '+(W&&W.on)+' st '+JSON.stringify(W.C.reduce((a,c)=>{a[c.st]=(a[c.st]||0)+1;return a;},{}))+' g.vis '+h.g.visible+' hon '+h.on+' meshesVis '+W.meshes.map(m=>m.visible)+' awn '+AWN.filter(a=>a.h===h).map(a=>(a.y-ZY(a.x)).toFixed(1)+(a.gone?'g':'')+(a.torn?'t':''))); cam(ALTO.x+22,ZY(ALTO.x)+3.2,ALTO.z-2,ALTO.x+48,ZY(ALTO.x)+3,ALTO.z-12,70); }`;
exports.fd3=TKK(600)+`cam(ALTO.x+20,ZY(ALTO.x)+9,ALTO.z-50,ALTO.x+48,ZY(ALTO.x)+4,ALTO.z-21,60);`;
exports.gh4=`{ const M=[]; scene.traverse(o=>{ if(!(o.isMesh)||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry||!o.geometry.attributes.position) return; let v=o; while(v){ if(!v.visible) return; v=v.parent; } if(o.geometry.attributes.position.count>60000) return; M.push(o); }); for(const hi of [3,10,17,34,54,79,119,121]){ const h=city.houses[hi]; const cx=CITY.x+h.x, cz=CITY.z+h.z, y0=ZY(cx), hx=h.hx-1.6, hz=h.hz-1.6, top=y0+(h.h||8)+12; for(const o of M){ const P=o.geometry.attributes.position, a=P.array, e=o.matrixWorld.elements; if(P.data) continue; let k=0, mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9]; for(let i=0;i<P.count;i++){ const x=a[i*3],y=a[i*3+1],z=a[i*3+2]; const X=e[0]*x+e[4]*y+e[8]*z+e[12], Z=e[2]*x+e[6]*y+e[10]*z+e[14], Y=e[1]*x+e[5]*y+e[9]*z+e[13]; if(Math.abs(X-cx)>hx||Math.abs(Z-cz)>hz||Y<y0+2.5||Y>top) continue; k++; const q=[X-cx,Y-y0,Z-cz]; for(let j=0;j<3;j++){ mn[j]=Math.min(mn[j],q[j]); mx[j]=Math.max(mx[j],q[j]); } } if(k){ let ch=[],v=o; while(v&&ch.length<4){ ch.push(v.type+(v.name?':'+v.name:'')+'('+v.children.length+')'); v=v.parent; } console.log('#resto casa'+hi+' k='+k+' de '+P.count+' caixa '+mn.map(q=>q.toFixed(1))+' .. '+mx.map(q=>q.toFixed(1))+' cor '+(o.material.color&&o.material.color.getHexString())+' vc '+o.material.vertexColors+' map '+!!o.material.map+' emis '+(o.material.emissive&&o.material.emissive.getHexString())+' cadeia '+ch.join('<')+' paiÉcity '+(o.parent===city.g)+(o.parent===city.g2?' g2':'')+' lote '+!!o.userData.lote+' ud '+Object.keys(o.userData)); } } } }`;
exports.gh5=`{ R.phase='play'; city.houses.forEach(h=>{ if(h.segs&&h!==USINA.h&&h!==RADAR.h&&!h.bas){ h.alive=false; houseBatch(h,false); h.g.visible=false; } }); `+TKK(40)+` console.log('#extras casas '+HEX.L.length+' pedaços '+HEX.L.reduce((a,h)=>a+h.ext.reduce((b,e)=>b+e.idx.length,0),0)); const M=[]; scene.traverse(o=>{ if(!(o.isMesh)||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry||!o.geometry.attributes.position) return; let v=o; while(v){ if(!v.visible) return; v=v.parent; } if(o.geometry.attributes.position.count>60000) return; M.push(o); }); const R2=[]; for(const h of city.houses){ if(!h.hx||!h.segs||h.alive) continue; const cx=CITY.x+h.x, cz=CITY.z+h.z, y0=ZY(cx), hx=h.hx-1.6, hz=h.hz-1.6, top=y0+(h.h||8)+12; let n=0; for(const o of M){ const P=o.geometry.attributes.position, a=P.array, e=o.matrixWorld.elements; if(P.data) continue; for(let i=0;i<P.count;i++){ const x=a[i*3],y=a[i*3+1],z=a[i*3+2]; if(x===0&&y===0&&z===0) continue; const X=e[0]*x+e[4]*y+e[8]*z+e[12]; if(Math.abs(X-cx)>hx) continue; const Z=e[2]*x+e[6]*y+e[10]*z+e[14]; if(Math.abs(Z-cz)>hz) continue; const Y=e[1]*x+e[5]*y+e[9]*z+e[13]; if(Y>y0+2.5&&Y<top) n++; } } if(n) R2.push('#'+city.houses.indexOf(h)+':'+n); } console.log('#fantasmas2 '+R2.length+' :: '+R2.join(' ')); cam(CITY.x+150,ZY(CITY.x)+110,CITY.z+170,CITY.x,ZY(CITY.x)+10,CITY.z,60); }`;
exports.gh6=`cam(ALTO.x+110,ZY(ALTO.x)+80,ALTO.z+120,ALTO.x,ZY(ALTO.x)+8,ALTO.z,60);`;
exports.jd1=`{ R.phase='play'; const b=DYN.find(q=>q.car&&!q.gone&&!q.drv&&q.p.x>330); const i=planes.findIndex((p,i)=>i&&p.team===player.team), f=fighters[i]; spawnGround(i,new V3(b.p.x+4,0,b.p.z),0,100); LIVE.mode[i]='chao'; const ok=carIn(f,b); for(let k=0;k<30;k++){ time+=1/60; frameId++; try{ liveUpdate(1/60); }catch(e){} physTick(1/60); } console.log('#jd ok '+ok+' escala '+f.g.scale.x.toFixed(2)+' car '+!!f.car); const d=new V3(0,0,-1).applyQuaternion(b.q); cam(b.p.x+d.x*7+d.z*3,b.p.y+2.6,b.p.z+d.z*7-d.x*3,b.p.x,b.p.y+1,b.p.z,45); window.__jb=b; }`;
exports.jd2=`{ const b=window.__jb; const d=new V3(0,0,-1).applyQuaternion(b.q); cam(b.p.x-d.z*7,b.p.y+2.2,b.p.z+d.x*7,b.p.x,b.p.y+1,b.p.z,45); }`;
exports.wx1=`{ WTH.lock='chuva'; WTH.k='chuva'; R.phase='play'; for(let i=0;i<200;i++){ wxRain(1/60); scene.onBeforeRender(); } cam(CITY.x+120,ZY(CITY.x)+30,CITY.z+260,CITY.x,ZY(CITY.x)+25,CITY.z,60); }`;
exports.wx2=`{ cam(CITY.x+20,ZY(CITY.x)+3,CITY.z+120,CITY.x-60,ZY(CITY.x)+14,CITY.z,65); }`;
exports.fd0=`{ const L=city.houses.filter(h=>h.alto&&h.alive); let w=null, wd=0; const R=[]; L.forEach(h=>{ const x=CITY.x+h.x, z=CITY.z+h.z, hx=h.hx||5, hz=h.hz||5; let mn=1e9, mx=-1e9; for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]){ const g=groundY(x+a*hx,z+b*hz); mn=Math.min(mn,g); mx=Math.max(mx,g); } let base=1e9; (h.segs||[]).forEach(s=>{ for(let i=1;i<s.src.length;i+=3) if(s.src[i]<base) base=s.src[i]; }); const by=base+CITY.y; const d=by-mn; R.push(d.toFixed(1)); if(d>wd){ wd=d; w=h; } }); console.log('#vao base-chao por casa: '+R.join(' ')); window.__F=w; const x=CITY.x+w.x, z=CITY.z+w.z; cam(x+26,groundY(x+26,z+20)+5,z+20,x,ZY(x)+4,z,60); }`;
exports.fo0=`{ const h=city.houses.filter(q=>q.alto).sort((a,b)=>Math.hypot(a.x-(ALTO.x-CITY.x)-48,a.z-(ALTO.z-CITY.z)+21)-Math.hypot(b.x-(ALTO.x-CITY.x)-48,b.z-(ALTO.z-CITY.z)+21))[0]; window.__F=h; const x=CITY.x+h.x, z=CITY.z+h.z; cam(x-16,ZY(x)+5,z+30,x,ZY(x)+5,z,62); console.log('#fo h='+h.h+' hp='+h.hp+' hx='+h.hx+' '+h.hz); }`;
exports.fo1=`{ const h=window.__F, x=CITY.x+h.x, z=CITY.z+h.z, V=new THREE.Vector3(); for(let k=0;k<3;k++){ V.set(x+(k-1)*5,ZY(x)+2.5,z+h.hz+1); explode(V,1.1); damageHousesAt(V,10,10,null); `+TKK(40)+` } `+TKK(260)+` cam(x-16,ZY(x)+5,z+30,x,ZY(x)+5,z,62); const W=h.W; console.log('#fo1 viva '+h.alive+' hp '+h.hp+' de pé '+(W?W.C.filter(c=>!c.st).length+'/'+W.C.length:'-')+' G '+(W?W.G.length:0)); }`;
exports.fo2=`{ const h=window.__F, x=CITY.x+h.x, z=CITY.z+h.z, V=new THREE.Vector3(); for(let k=0;k<4;k++){ V.set(x+(k-1.5)*5,ZY(x)+2.5,z-h.hz-1); explode(V,1.1); damageHousesAt(V,10,12,null); `+TKK(40)+` } `+TKK(300)+` cam(x+22,ZY(x)+7,z+28,x,ZY(x)+5,z,62); const W=h.W; console.log('#fo2 viva '+h.alive+' hp '+h.hp+' de pé '+(W?W.C.filter(c=>!c.st).length+'/'+W.C.length:'-')+' G '+(W?W.G.length:0)); }`;
exports.cs1=`{ const x=CITY.x+20, z=CITY.z+91; cam(x,ZY(x)+2.6,z+2,x+60,ZY(x)+9,z-6,62); }`;
exports.cs2=`{ const x=CITY.x+56, z=CITY.z+20; cam(x+1,ZY(x)+3,z,x-10,ZY(x)+12,z+70,66); }`;
exports.cs3=`{ const x=CITY.x-40, z=CITY.z+110; cam(x,ZY(x)+16,z+40,x+50,ZY(x)+10,z-40,58); }`;
exports.st1=`{ const x=CITY.x-70, z=CITY.z+88; cam(x,ZY(x)+2.4,z,x+80,ZY(x)+7,z+3,60); }`;
exports.st2=`{ const x=CITY.x+53, z=CITY.z+150; cam(x,ZY(x)+2.4,z,x+3,ZY(x)+8,z-80,60); }`;
exports.st3=`{ const x=CITY.x-90, z=CITY.z+97; cam(x,ZY(x)+7,z+4,x+40,ZY(x)+3,z-14,55); }`;
exports.st4=`{ const x=CITY.x-56, z=CITY.z-40; cam(x+3,ZY(x)+2.2,z,x-2,ZY(x)+9,z-70,62); }`;
const KIT=(t,i,dx,dy,dz,f)=>`{ const L=city.kit.filter(q=>q[0]==='${t}'); const q=L[${i}%L.length]; const x=CITY.x+q[1], z=CITY.z+q[2], y=ZY(x); const s=STREETS.slice(0,8).map(s=>[Math.max(Math.abs(q[1]-s[0])-s[2]/2,Math.abs(q[2]-s[1])-s[3]/2),s]).sort((a,b)=>a[0]-b[0])[0][1]; const H=s[2]>s[3]; const sx=H?0:Math.sign(s[0]-q[1]), sz=H?Math.sign(s[1]-q[2]):0; cam(x+sx*${dz}+(H?${dx}:0),y+${dy},z+sz*${dz}+(H?0:${dx}),x,y+1.1,z,${f}); console.log('#kit ${t} '+L.length+' total '+city.kit.length); }`;
exports.k1=KIT('bus',0,3.5,2.2,7,50); exports.k2=KIT('kiosk',1,-3,2,7,50); exports.k3=KIT('cafe',2,2.5,1.8,5,50); exports.k4=KIT('bike',1,-2,1.6,4.5,50); exports.k5=KIT('bench',3,2,1.6,4.5,50); exports.k6=KIT('phone',0,-2,1.9,5,50);
exports.k7=`{ const x=CITY.x+56-9, z=CITY.z+91+10; cam(x,ZY(x)+3.2,z,x+9,ZY(x)+2.6,z-10,58); }`;
exports.op0=`{ optToggle(true); const b=OPT.el.querySelector('#oQ button[data-v="1"]'); b.click(); console.log('#opt q='+OPT.q+' lv='+DQ.lv+' pr='+DQ.pr.toFixed(2)+' vis='+OPT.el.style.display); }`;
exports.bf0=`{ const h=city.houses.filter(q=>q.tower&&q.alive&&!q.bas)[3]; window.__F=h; const x=CITY.x+h.x, z=CITY.z+h.z+h.hz, y=ZY(x)+10; bfStart(h,x,y,z); `+TKK(600)+` const f=BFR.L[0]; console.log('#bf ativos '+BFR.L.length+' subiu '+(f?(f.y-y).toFixed(1):'-')+' viva '+h.alive+' blocos fora '+(h.W?h.W.C.filter(c=>c.st).length:0)+' hp '+h.hp); cam(x+22,y+6,z+34,x,y+6,z,55); }`;
exports.bf1=`{ const f=BFR.L[0]; console.log('#bf1 stage '+R.stage+' phase '+R.phase+' t '+(f&&f.t.toFixed(1))+' err '+BFR.err); }`;
exports.bf2=`{ const h=window.__F, f=BFR.L[0], y0=f.y; for(let i=0;i<900;i++){ time+=1/60; frameId++; bfTick(1/60); physTick(1/60); smokeUpdate(1/60); fireS.update(1/60); smokeS.update(1/60); } const g=BFR.L[0]; console.log('#bf2 ativos '+BFR.L.length+' subiu '+(g?(g.y-y0).toFixed(1):'-')+' viva '+h.alive+' blocos fora '+(h.W?h.W.C.filter(c=>c.st).length+'/'+h.W.C.length:0)); const x=CITY.x+h.x, z=CITY.z+h.z+h.hz, y=ZY(x)+14; cam(x+24,y+4,z+36,x,y+4,z,55); }`;
/* linha de base do item A: quantos materiais distintos existem, quantos são duplicata exata, e quantos programas de shader foram compilados */
exports.mats=`{ const all=new Map(), key=m=>[m.type,m.color&&m.color.getHexString(),m.roughness,m.metalness,m.map&&m.map.uuid,m.normalMap&&m.normalMap.uuid,m.roughnessMap&&m.roughnessMap.uuid,m.metalnessMap&&m.metalnessMap.uuid,m.emissive&&m.emissive.getHexString(),m.emissiveMap&&m.emissiveMap.uuid,m.emissiveIntensity,m.alphaMap&&m.alphaMap.uuid,m.side,m.transparent,m.opacity,m.vertexColors,m.flatShading,m.alphaTest,m.depthWrite,m.depthTest,m.blending,m.wireframe,m.fog,m.toneMapped,m.envMap&&m.envMap.uuid,m.aoMap&&m.aoMap.uuid,m.displacementMap&&m.displacementMap.uuid,m.onBeforeCompile?String(m.onBeforeCompile).length:0].join('|');
  let nMesh=0; scene.traverse(o=>{ if(!o.material) return; nMesh++; const L=Array.isArray(o.material)?o.material:[o.material]; L.forEach(m=>{ if(!all.has(m.uuid)) all.set(m.uuid,{m,k:key(m),n:0,tipo:m.type}); all.get(m.uuid).n++; }); });
  const byKey=new Map(); for(const v of all.values()){ if(!byKey.has(v.k)) byKey.set(v.k,[]); byKey.get(v.k).push(v); }
  let dup=0; const grupos=[]; for(const [k,L] of byKey) if(L.length>1){ dup+=L.length-1; grupos.push([L.length,L[0].tipo+' '+(L[0].m.color?L[0].m.color.getHexString():'-')+(L[0].m.map?' map':'')+(L[0].m.vertexColors?' vc':'')+(L[0].m.transparent?' transp':'')]); }
  grupos.sort((a,b)=>b[0]-a[0]);
  const porTipo={}; for(const v of all.values()) porTipo[v.tipo]=(porTipo[v.tipo]||0)+1;
  console.log('#mats objetos-com-material '+nMesh+' | instâncias distintas '+all.size+' | chaves distintas '+byKey.size+' | duplicatas exatas '+dup);
  console.log('#mats por tipo '+JSON.stringify(porTipo));
  console.log('#mats maiores grupos duplicados '+grupos.slice(0,16).map(g=>g[0]+'x '+g[1]).join(' | '));
  console.log('#mats programas compilados '+renderer.info.programs.length+' | memória geometrias '+renderer.info.memory.geometries+' texturas '+renderer.info.memory.textures); }`;
/* por que os aviões custam 236 desenhos com a câmera na cidade: distância, camada e malhas visíveis de cada um */
exports.pl0=`{ cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); camera.updateMatrixWorld(true); const L=[];
  planes.forEach((p,i)=>{ if(!p.root) return; const d=camera.position.distanceTo(p.root.position); let vis=0,tri=0,hid=0; p.root.traverse(o=>{ if(!o.isMesh) return; let v=o.visible, q=o.parent; while(v&&q){ v=q.visible; q=q.parent; } if(!v||o.layers.mask===32){ hid++; return; } vis++; tri+=((o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3)*(o.count||1); });
    L.push({i,d:d|0,vis,hid,tri:tri|0,vivo:p.alive,voando:!!p.flying,dono:p.team}); });
  L.sort((a,b)=>a.d-b.d); console.log('#pl aviões '+L.length+' | '+L.map(o=>o.i+':'+o.d+'m v'+o.vis+'/o'+o.hid+' t'+o.tri+(o.vivo?'':' MORTO')).join(' | '));
  console.log('#pl soma visíveis '+L.reduce((a,o)=>a+o.vis,0)+' ocultas '+L.reduce((a,o)=>a+o.hid,0)+' | LOD lista '+(typeof LODL!=='undefined'?LODL.length:'?')); }`;
/* quais peças do avião parado sobrevivem ao LOD e com que limite */
exports.pl1=`{ cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); camera.updateMatrixWorld(true); const z=Math.tan(camera.fov*Math.PI/360)/.70;
  const alvo=[18,8].map(i=>planes[i]).filter(Boolean);
  alvo.forEach(p=>{ const d=camera.position.distanceTo(p.root.position)*z, E=LODL.find(e=>e.o===p); const L=[];
    p.root.traverse(o=>{ if(!o.isMesh) return; const g=o.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); const s=o.matrixWorld.getMaxScaleOnAxis(), r=g.boundingSphere.radius*s, m=Array.isArray(o.material)?o.material[0]:o.material;
      const K=o.isSkinnedMesh?400:(m&&m.map&&!m.transparent&&r>.9?290:115), tri=((g.index?g.index.count:g.attributes.position.count)/3)*(o.count||1);
      if(o.layers.mask!==32) L.push((o.name||'?')+' r'+r.toFixed(1)+' K'+K+' lim'+(r*K|0)+' t'+(tri|0)); });
    console.log('#pl1 avião d(corrigida)='+(d|0)+'m entradaLOD='+(E?(E.L?E.L.length+' peças':'sem lista'):'FORA DA LISTA')+' | sobrevivem: '+L.join(' , ')); }); }`;
/* o LOD chegou a marcar alguma peça? conta camada 5 por sistema e vê se o lodTick roda nesta cena */
exports.pl2=`{ cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); camera.updateMatrixWorld(true);
  const cnt=()=>{ let c5=0,tot=0; scene.traverse(o=>{ if(!o.isMesh) return; tot++; if(o.layers.mask===32) c5++; }); return c5+'/'+tot; };
  console.log('#pl2 antes camada5 '+cnt()+' | LODL '+LODL.length+' lodI '+lodI+' stage '+R.stage+' phase '+R.phase+' HNG '+(typeof HNG!=='undefined'?HNG.on:'?'));
  for(let i=0;i<40;i++){ time+=1/60; lodTick(); }
  console.log('#pl2 depois de 40 lodTick '+cnt());
  let vis=0; planes.forEach(p=>{ if(!p.root) return; p.root.traverse(o=>{ if(!o.isMesh) return; let v=o.visible,q=o.parent; while(v&&q){ v=q.visible; q=q.parent; } if(v&&o.layers.mask!==32) vis++; }); });
  console.log('#pl2 malhas de avião realmente desenháveis '+vis); }`;
/* o LOD se corrige quando a lista é reconstruída (a cada ~2 s)? */
exports.pl3=`{ cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); camera.updateMatrixWorld(true);
  const vis=()=>{ let v=0; planes.forEach(p=>{ if(!p.root) return; p.root.traverse(o=>{ if(!o.isMesh) return; let q=o.parent,k=o.visible; while(k&&q){ k=q.visible; q=q.parent; } if(k&&o.layers.mask!==32) v++; }); }); return v; };
  console.log('#pl3 início '+vis());
  for(let i=0;i<600;i++){ time+=1/60; lodTick(); }
  console.log('#pl3 após 10 s de lodTick '+vis()+' | entradas com lista '+LODL.filter(e=>e.L).length+'/'+LODL.length);
  const e=LODL.find(x=>x.o===planes[8]); console.log('#pl3 avião 8: lista '+(e&&e.L?e.L.length:'nenhuma')+' root='+(e?!!e.root:'?')+' visível='+(e&&e.root?e.root.visible:'?')+' ligadas '+(e&&e.L?e.L.filter(q=>q[3]).length:'-')); }`;

/* aquecimento: 15 s de partida de verdade, para LOD, vegetação, navio e ICULL convergirem antes de medir */
exports.warm=`{ ${RUN(900)} }`;
/* a lista do LOD é montada uma vez só: quem nasce depois entra? */
exports.pl4=`{ cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); camera.updateMatrixWorld(true);
  const dentro=L=>L.map((o,i)=>LODL.some(e=>e.o===o)?'':i).filter(x=>x!=='').join(',');
  console.log('#pl4 LODL '+LODL.length+' | aviões '+planes.length+' fora: ['+dentro(planes)+'] | helis '+helis.length+' fora: ['+dentro(helis)+'] | soldados '+fighters.length+' fora: ['+dentro(fighters)+'] | civis '+civs.length+' fora: ['+dentro(civs)+'] | guardas '+GUARDS.length+' fora: ['+dentro(GUARDS)+']');
  const semLista=LODL.filter(e=>!e.L).length; console.log('#pl4 entradas sem lista '+semLista+' | aviões longe sem corte: '+planes.map((p,i)=>[i,p]).filter(([i,p])=>p.root&&camera.position.distanceTo(p.root.position)>2000).map(([i,p])=>i+(LODL.some(e=>e.o===p)?'(na lista)':'(FORA)')).join(' ')); }`;
exports.pl5=`{ cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); camera.updateMatrixWorld(true); const z=Math.tan(camera.fov*Math.PI/360)/.70, c=camera.position;
  [0,1,4,11].forEach(i=>{ const p=planes[i], e=LODL.find(x=>x.o===p), root=p.root; const pos=root.position, d=Math.sqrt((pos.x-c.x)**2+(pos.y-c.y)**2+(pos.z-c.z)**2)*z;
    const lig=e&&e.L?e.L.filter(q=>q[3]).length:'-', max=e&&e.L?Math.max(...e.L.map(q=>q[1]))|0:'-';
    console.log('#pl5 avião '+i+' d*z='+(d|0)+' lista='+(e&&e.L?e.L.length:'NENHUMA')+' ligadas='+lig+' maiorLim='+max+' e.root===root '+(e?e.root===root:'?')+' e.t-time='+(e?(e.t-time).toFixed(1):'?')+' rootVis='+root.visible+' mundo='+(root.parent&&root.parent.type)); }); }`;

exports.pl6=`{ const st=()=>{ cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); camera.updateMatrixWorld(true); const z=Math.tan(camera.fov*Math.PI/360)/.70,c=camera.position; return planes.map((p,i)=>{ if(!p.root) return null; const e=LODL.find(x=>x.o===p); const d=c.distanceTo(p.root.position)*z; return (d>2000&&e&&e.L)?i+':'+(d|0)+'m lig'+e.L.filter(q=>q[3]).length+'/'+e.L.length:null; }).filter(Boolean).join(' '); };
  console.log('#pl6 logo apos warm: '+st()); ${RUN(8)} console.log('#pl6 +8 quadros: '+st()); ${RUN(60)} console.log('#pl6 +60 quadros: '+st()); ${RUN(300)} console.log('#pl6 +300 quadros: '+st()); }`;

exports.pl7=`{ window.__c={tick:0,vis:{},reb:{}}; const f0=lodTick; lodTick=function(){ window.__c.tick++; return f0.apply(this,arguments); };
  const g0=lodList; lodList=function(e,root){ const i=planes.indexOf(e.o); if(i>=0) window.__c.reb[i]=(window.__c.reb[i]||0)+1; return g0.apply(this,arguments); };
  ${RUN(300)}
  console.log('#pl7 lodTick rodou '+window.__c.tick+' vezes em 300 quadros | reconstruções por avião '+JSON.stringify(window.__c.reb)); }`;

exports.pl8=`{ ${RUN(120)} cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); camera.updateMatrixWorld(true); const z=Math.tan(camera.fov*Math.PI/360)/.70,c=camera.position;
  const p=planes[0], e=LODL.find(x=>x.o===p), d=c.distanceTo(p.root.position)*z;
  const lig=e.L.filter(q=>q[3]); console.log('#pl8 d='+(d|0)+' ligadas '+lig.length+'/'+e.L.length);
  console.log('#pl8 amostra '+lig.slice(0,8).map(q=>'lim'+(q[1]|0)+' camada'+q[0].layers.mask+' nome'+(q[0].name||'?')+' visPai'+(q[0].parent?q[0].parent.visible:'-')).join(' | '));
  const des=e.L.filter(q=>!q[3]); console.log('#pl8 desligadas '+des.length+' amostra '+des.slice(0,5).map(q=>'lim'+(q[1]|0)+' camada'+q[0].layers.mask).join(' | ')); }`;

/* mesma conta do dd, mas com o LOD convergido para a câmera de medição (o lodTick usa a câmera do jogo; medir logo depois de mover a câmera dá número falso) */
exports.ddc=`{ cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); camera.updateMatrixWorld(true);
  for(let i=0;i<260;i++){ time+=1/60; lodTick(); if(typeof shipDiet==='function') shipDiet(1/60); if(typeof vegTick==='function') vegTick(1/60); if(typeof carLodTick==='function') carLodTick(); if(typeof kitLodTick==='function') kitLodTick(); }
  const I=renderer.info; I.autoReset=false; const cnt=(sh)=>{ I.reset(); sun.shadow.needsUpdate=true; shN=sh?0:1; renderScene(); return [I.render.calls,(I.render.triangles/1e6).toFixed(2)]; };
  const A=cnt(1),B=cnt(0); console.log('#c com sombra '+A.join(' ')+' sem '+B.join(' '));
  const T=(n,L)=>{ L=(L||[]).filter(o=>o&&o.visible); L.forEach(o=>o.visible=false); const a=cnt(1),b=cnt(0); L.forEach(o=>o.visible=true); console.log('# '+n+' total '+(A[0]-a[0])+' '+(A[1]-a[1]).toFixed(2)+' | cena '+(B[0]-b[0])+' '+(B[1]-b[1]).toFixed(2)); };
  T('soldados',fighters.map(f=>f.g)); T('guardas',GUARDS.map(c=>c.g)); T('civis',civs.map(c=>c.g)); T('cidade',[city.g]); T('veg',VEG.flatMap(v=>[v.hi,v.lo])); T('capim',CGRASS||[]); T('avioes',planes.map(p=>p.root)); T('helis',helis.map(p=>p.root)); T('navios',Object.values(BASES).map(b=>b.g)); T('dyn',[DYS.car,DYS.dm,DYS.dr,DYS.cm]); T('entulho',WRK.flatMap(w=>w.meshes));
  I.autoReset=true; }`;

/* de onde vêm os maiores grupos de material idêntico: caminho na árvore e nome das malhas */
exports.mt2=`{ const key=m=>[m.type,m.color&&m.color.getHexString(),m.roughness,m.metalness,m.map&&m.map.uuid,m.normalMap&&m.normalMap.uuid,m.roughnessMap&&m.roughnessMap.uuid,m.metalnessMap&&m.metalnessMap.uuid,m.emissive&&m.emissive.getHexString(),m.emissiveMap&&m.emissiveMap.uuid,m.emissiveIntensity,m.side,m.transparent,m.opacity,m.vertexColors,m.flatShading,m.alphaTest,m.depthWrite,m.blending,m.fog].join('|');
  const porMat=new Map(); scene.traverse(o=>{ if(!o.isMesh&&!o.isPoints) return; const L=Array.isArray(o.material)?o.material:[o.material]; L.forEach(m=>{ if(!m) return; if(!porMat.has(m.uuid)) porMat.set(m.uuid,{m,k:key(m),ex:o}); }); });
  const g=new Map(); for(const v of porMat.values()){ if(!g.has(v.k)) g.set(v.k,[]); g.get(v.k).push(v); }
  const path=o=>{ const L=[]; let q=o; while(q&&L.length<5){ L.push(q.name||q.type); q=q.parent; } return L.join('<'); };
  [...g.entries()].filter(e=>e[1].length>1).sort((a,b)=>b[1].length-a[1].length).slice(0,10).forEach(([k,L])=>{
    console.log('#mt2 '+L.length+'x cor='+(L[0].m.color?L[0].m.color.getHexString():'-')+' vc='+L[0].m.vertexColors+' rug='+L[0].m.roughness+' met='+L[0].m.metalness+' map='+!!L[0].m.map+' transp='+L[0].m.transparent+' :: '+L.slice(0,3).map(v=>path(v.ex)).join('  ||  ')); }); }`;

/* mesma conta do ddc, mas voando sobre a cidade (orçamento do ar: <=500 desenhos, <=2.0 M triângulos) */
exports.ddar=`{ cam(CITY.x-260,CITY.y+210,CITY.z+300,CITY.x,CITY.y,CITY.z,62); camera.updateMatrixWorld(true);
  for(let i=0;i<260;i++){ time+=1/60; lodTick(); if(typeof shipDiet==='function') shipDiet(1/60); if(typeof vegTick==='function') vegTick(1/60); if(typeof carLodTick==='function') carLodTick(); if(typeof kitLodTick==='function') kitLodTick(); }
  const I=renderer.info; I.autoReset=false; const cnt=(sh)=>{ I.reset(); sun.shadow.needsUpdate=true; shN=sh?0:1; renderScene(); return [I.render.calls,(I.render.triangles/1e6).toFixed(2)]; };
  const A=cnt(1),B=cnt(0); console.log('#a com sombra '+A.join(' ')+' sem '+B.join(' '));
  const T=(n,L)=>{ L=(L||[]).filter(o=>o&&o.visible); L.forEach(o=>o.visible=false); const a=cnt(1),b=cnt(0); L.forEach(o=>o.visible=true); console.log('# '+n+' total '+(A[0]-a[0])+' '+(A[1]-a[1]).toFixed(2)+' | cena '+(B[0]-b[0])+' '+(B[1]-b[1]).toFixed(2)); };
  T('cidade',[city.g]); T('veg',VEG.flatMap(v=>[v.hi,v.lo])); T('capim',CGRASS||[]); T('navios',Object.values(BASES).map(b=>b.g)); T('dyn',[DYS.car,DYS.dm,DYS.dr,DYS.cm]); T('soldados',fighters.map(f=>f.g)); T('avioes',planes.map(p=>p.root));
  const cg=[]; city.g.traverseVisible(o=>{ if(o.isMesh) cg.push(o); }); console.log('#a cidade malhas visíveis '+cg.length+' maiores '+cg.map(o=>((o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*(o.count||1))|0).sort((a,b)=>b-a).slice(0,10).join(' '));
  I.autoReset=true; }`;

/* quem gasta os triângulos voando: as 20 maiores malhas realmente desenhadas */
exports.tri=`{ cam(CITY.x-260,CITY.y+210,CITY.z+300,CITY.x,CITY.y,CITY.z,62); camera.updateMatrixWorld(true);
  for(let i=0;i<260;i++){ time+=1/60; lodTick(); if(typeof shipDiet==='function') shipDiet(1/60); if(typeof vegTick==='function') vegTick(1/60); if(typeof carLodTick==='function') carLodTick(); if(typeof kitLodTick==='function') kitLodTick(); }
  const L=[], path=o=>{ const P=[]; let q=o; while(q&&P.length<4){ P.push(q.name||q.type); q=q.parent; } return P.join('<'); };
  scene.traverseVisible(o=>{ if(!o.isMesh&&!o.isPoints) return; if(o.layers.mask===32) return; const g=o.geometry; if(!g||!g.attributes.position) return; const t=((g.index?g.index.count:g.attributes.position.count)/3)*(o.count||1); L.push([t|0,path(o),o.castShadow?'S':'-',o.count||1]); });
  L.sort((a,b)=>b[0]-a[0]); const tot=L.reduce((a,b)=>a+b[0],0);
  console.log('#tri total desenhável '+(tot/1e6).toFixed(2)+' M em '+L.length+' malhas');
  L.slice(0,20).forEach(r=>console.log('#tri '+(r[0]+'').padStart(7)+' '+r[2]+' n'+r[3]+' '+r[1])); }`;

/* identifica as maiores malhas instanciadas comparando com as listas conhecidas do mundo */
exports.tri2=`{ cam(CITY.x-260,CITY.y+210,CITY.z+300,CITY.x,CITY.y,CITY.z,62); camera.updateMatrixWorld(true);
  for(let i=0;i<260;i++){ time+=1/60; lodTick(); if(typeof shipDiet==='function') shipDiet(1/60); if(typeof carLodTick==='function') carLodTick(); if(typeof kitLodTick==='function') kitLodTick(); }
  const reg=[]; const R=(n,v)=>{ (Array.isArray(v)?v:[v]).forEach(o=>{ if(o&&o.isObject3D) reg.push([n,o]); }); };
  try{ VEG.forEach((v,i)=>{ R('VEG'+i+'.hi',v.hi); R('VEG'+i+'.lo',v.lo); }); }catch(e){}
  try{ R('VEGS',typeof VEGS!=='undefined'?VEGS:null); }catch(e){}
  try{ R('CGRASS',CGRASS); }catch(e){}
  try{ for(const k in DYS) R('DYS.'+k,DYS[k]); }catch(e){}
  try{ R('WLS.pool',WLS.pool); }catch(e){}
  try{ for(const k in BASES) R('base:'+k,BASES[k].g); }catch(e){}
  try{ R('city.g',city.g); }catch(e){}
  const nome=o=>{ for(const [n,r] of reg){ let q=o; while(q){ if(q===r) return n; q=q.parent; } } return o.name||'?'; };
  const L=[]; scene.traverseVisible(o=>{ if(!o.isMesh||o.layers.mask===32) return; const g=o.geometry; if(!g||!g.attributes.position) return; const t=((g.index?g.index.count:g.attributes.position.count)/3)*(o.count||1); if(t>20000) L.push([t|0,nome(o),o.count||1,o.castShadow?'S':'-',g.attributes.position.count]); });
  L.sort((a,b)=>b[0]-a[0]); L.slice(0,18).forEach(r=>console.log('#tri2 '+(r[0]+'').padStart(7)+' '+r[3]+' cópias='+(r[2]+'').padStart(5)+' tri/cópia='+((r[0]/r[2])|0)+'  '+r[1]));
  console.log('#tri2 soma dessas '+((L.reduce((a,b)=>a+b[0],0))/1e6).toFixed(2)+' M'); }`;
exports.cl0=`{ const t=g=>((g.index?g.index.count:g.attributes.position.count)/3)|0, C=DYN.filter(b=>b.car);
  const ver=()=>{ for(let i=0;i<30;i++) carLodTick(); const sl=new Set(); let err=0; C.forEach(b=>{ const k=(b.lo?'L':'H')+b.sl; if(sl.has(k)) err++; sl.add(k); if(b.sl>=(b.lo?DYS.carL.count:DYS.car.count)) err++; }); return 'perto '+DYS.car.count+' longe '+DYS.carL.count+' soma '+(DYS.car.count+DYS.carL.count)+'/'+C.length+' vagas repetidas ou fora da contagem '+err; };
  console.log('#cl tri perto '+t(DYS.car.geometry)+' longe '+t(DYS.carL.geometry)+' ('+((t(DYS.carL.geometry)/t(DYS.car.geometry)*100)|0)+'%)');
  cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); camera.updateMatrixWorld(true); console.log('#cl na cidade: '+ver());
  cam(CITY.x-260,CITY.y+210,CITY.z+300,CITY.x,CITY.y,CITY.z,62); camera.updateMatrixWorld(true); console.log('#cl no ar: '+ver());
  const b=C[0]; b.lo=false; carSlots(); carCol(b,0x3a3430); const c1=new THREE.Color(); DYS.car.getColorAt(b.sl,c1); b.lo=true; carSlots(); const c2=new THREE.Color(); DYS.carL.getColorAt(b.sl,c2);
  console.log('#cl cor segue a vaga: perto '+c1.getHexString()+' longe '+c2.getHexString()); }`;
/* mesmo carro de perto (9 m, tem que ficar idêntico) e a 170 m (onde o nível de longe entra) */
const CARSEL=`const b=DYN.filter(q=>q.car).sort((a,c)=>a.p.x-c.p.x)[6], P=b.p;`;
exports.carA=`{ ${CARSEL} cam(P.x+7,P.y+2.4,P.z+6.5,P.x,P.y+.3,P.z,48); camera.updateMatrixWorld(true); for(let i=0;i<30;i++) if(typeof carLodTick==='function') carLodTick(); console.log('#car perto d=9 nivel='+(b.lo?'LONGE':'perto')); }`;
exports.carB=`{ ${CARSEL} const d=170, a=.7; cam(P.x+Math.cos(a)*d,P.y+26,P.z+Math.sin(a)*d,P.x,P.y+.6,P.z,13); camera.updateMatrixWorld(true); for(let i=0;i<30;i++) if(typeof carLodTick==='function') carLodTick(); console.log('#car 170m nivel='+(b.lo?'LONGE':'perto')); }`;
/* trava o clima: sem isso cada rodada sorteia tempo e as fotos A/B ficam incomparáveis */
exports.wxc=`{ if(typeof WTH!=='undefined'){ WTH.lock='limpo'; } }`;
/* mesma cena, mesma execução: força o nível para isolar só a diferença de geometria */
const CFORCE=l=>`const b=DYN.filter(q=>q.car).sort((a,c)=>a.p.x-c.p.x)[6], P=b.p; DYN.forEach(q=>{ if(q.car){ q.lo=${l}; } }); carSlots(); const f0=carLodTick; carLodTick=()=>{};`;
exports.carC=`{ ${CFORCE(0)} cam(P.x+180,P.y+30,P.z+170,P.x,P.y+.6,P.z,48); }`;
exports.carD=`{ ${CFORCE(1)} cam(P.x+180,P.y+30,P.z+170,P.x,P.y+.6,P.z,48); }`;
exports.carE=`{ ${CFORCE(0)} cam(P.x+180,P.y+30,P.z+170,P.x,P.y+.6,P.z,7); }`;
exports.carF=`{ ${CFORCE(1)} cam(P.x+180,P.y+30,P.z+170,P.x,P.y+.6,P.z,7); }`;
/* os dois níveis lado a lado numa foto só: nada se move entre eles, a luz é a mesma */
const CSIDE=`const b=DYN.filter(q=>q.car)[6], P=b.p.clone(), Q=b.q.clone(); DYN.forEach(q=>{ if(q.car) q.lo=false; }); carSlots(); const f0=carLodTick; carLodTick=()=>{};
  DYS.carL.count=1; PMX.compose(new V3(P.x,P.y,P.z+11),Q,new V3(1,1,1)); DYS.carL.setMatrixAt(0,PMX); DYS.carL.instanceMatrix.needsUpdate=true; const cc=new THREE.Color(); DYS.car.getColorAt(b.sl,cc); DYS.carL.setColorAt(0,cc); DYS.carL.instanceColor.needsUpdate=true;`;
exports.cs0=`{ ${CSIDE} cam(P.x+15,P.y+4.5,P.z+5.5,P.x,P.y+.4,P.z+5.5,40); }`;
exports.cs1=`{ ${CSIDE} cam(P.x+196,P.y+22,P.z+5.5,P.x,P.y+.4,P.z+5.5,48); }`;
/* custo de colisão: quantos colisores existem e quanto custa refazer as grades */
exports.col0=`{ const t0=performance.now(); CGR.n=-1; MGR.n=-1; PGRD.n=-1; let n=0;
  const t1=performance.now(); for(let i=0;i<40;i++){ time+=1/60; physTick(1/60); } const t2=performance.now();
  console.log('#col COL '+COL.length+' PLAT '+PLAT.length+' XCOL '+(typeof XCOL!=='undefined'?XCOL.length:'-')+' DYN '+DYN.length+' | 40 physTick '+(t2-t1).toFixed(0)+' ms ('+((t2-t1)/40).toFixed(2)+' ms/quadro)'); }`;
exports.kit0=`{ const T=city.kitTri, L=Object.entries(T).sort((a,b)=>b[1]-a[1]), tot=L.reduce((a,b)=>a+b[1],0);
  const N={}; city.kit.forEach(k=>N[k[0]]=(N[k[0]]||0)+1);
  console.log('#kit total '+(tot|0)+' tri em '+city.kit.length+' peças catalogadas');
  L.forEach(([k,v])=>console.log('#kit '+k.padEnd(8)+' '+((v|0)+'').padStart(6)+' tri  '+((N[k]||0)+'').padStart(4)+' peças  '+((v/(N[k]||1))|0)+' tri/peça  '+((v/tot*100)|0)+'%')); }`;
exports.kit1=`{ const V=()=>city.kitM.filter(e=>e.m.visible).length, T=()=>city.kitM.filter(e=>e.m.visible).reduce((a,e)=>a+(e.m.geometry.index?e.m.geometry.index.count:e.m.geometry.attributes.position.count)/3,0)|0;
  const go=()=>{ camera.updateMatrixWorld(true); for(let i=0;i<10;i++) kitLodTick(); return V()+'/'+city.kitM.length+' malhas, '+T()+' tri'; };
  cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); console.log('#kit1 a pé na cidade: '+go());
  cam(CITY.x-260,CITY.y+210,CITY.z+300,CITY.x,CITY.y,CITY.z,62); console.log('#kit1 voando: '+go()); }`;
/* mesma câmera, mesma execução: miúdo ligado contra miúdo desligado, na distância em que ele some */
const KITCAM=`const s=STREETS[0], x=CITY.x+s[0]-150, z=CITY.z+s[1]; cam(x,ZY(x)+3.2,z,x+170,ZY(x)+3,z,52); camera.updateMatrixWorld(true); const f0=kitLodTick; kitLodTick=()=>{};`;
exports.kitA=`{ ${KITCAM} city.kitM.forEach(e=>e.m.visible=true); }`;
exports.kitB=`{ ${KITCAM} city.kitM.forEach(e=>{ if(e.mi) e.m.visible=Math.hypot(e.x-camera.position.x,e.z-camera.position.z)*Math.tan(camera.fov*Math.PI/360)/.70<150; }); }`;
/* medida 4: pares de peças da cidade perto demais, e peça caída em lugar errado */
exports.esp=`{ const K=city.kit||[]; let perto=0, dentro=0, narua=0; const L=[];
  for(let i=0;i<K.length;i++) for(let j=i+1;j<K.length;j++){ const d=Math.hypot(K[i][1]-K[j][1],K[i][2]-K[j][2]); if(d<1.5){ perto++; if(L.length<12) L.push(K[i][0]+'/'+K[j][0]+' '+d.toFixed(2)+'m em '+(K[i][1]|0)+','+(K[i][2]|0)); } }
  const naRua=(x,z)=>STREETS.slice(0,8).some(s=>Math.abs(x-s[0])<s[2]/2-1&&Math.abs(z-s[1])<s[3]/2-1);
  const DEBAIXO=new Set(['drain','grate','light','sign','frade']);
  for(const [t,x,z] of K){ if(city.houses.some(h=>h.alive&&h.hx&&Math.abs(x-h.x)<h.hx&&Math.abs(z-h.z)<h.hz)) dentro++; if(!DEBAIXO.has(t)&&naRua(x,z)) narua++; }
  console.log('#esp peças '+K.length+' | pares a menos de 1,5 m: '+perto+' | dentro de casa: '+dentro+' | de calçada no meio da rua: '+narua);
  console.log('#esp exemplos: '+L.join(' | ')); }`;
/* medida 5: quanto sobra livre na calçada em cada trecho */
exports.calc=`{ const R=[]; let ruim=0, n=0; const W=1.2;
  STREETS.slice(0,8).forEach((q,k)=>{ const Hz=q[2]>q[3], len=Hz?q[2]:q[3], hw=(Hz?q[3]:q[2])/2;
    for(const s of [-1,1]) for(let t=-len/2+4;t<len/2-4;t+=4){ const cx=Hz?q[0]+t:q[0]+s*(hw+1.6), cz=Hz?q[1]+s*(hw+1.6):q[1]+t; n++;
      let livre=3.2; for(const o of XCOL){ const lx=o.x-CITY.x, lz=o.z-CITY.z; if(Math.abs(lx-cx)>3||Math.abs(lz-cz)>3) continue; const w=Hz?(o.hz||.3):(o.hx||.3); livre=Math.min(livre,3.2-w*2); }
      if(livre<W){ ruim++; if(R.length<10) R.push('rua '+k+' em '+(cx|0)+','+(cz|0)+' sobra '+livre.toFixed(2)+'m'); } } });
  console.log('#calc trechos medidos '+n+' | abaixo de 1,2 m livres: '+ruim+' ('+Math.round(ruim/n*100)+'%)');
  if(R.length) console.log('#calc piores: '+R.join(' | ')); }`;
/* F1: aeronaves paradas que se sobrepõem (asa dentro de asa) */
exports.conv=`{ const L=[]; const box=o=>{ const b=new THREE.Box3(); o.updateMatrixWorld(true); b.setFromObject(o); return b; };
  const A=[]; planes.forEach((p,i)=>{ if(p.root&&p.root.visible) A.push(['aviao'+i,p.root,p.pos]); }); helis.forEach((h,i)=>{ if(h.root&&h.root.visible) A.push(['heli'+i,h.root,h.pos||h.root.position]); });
  const B=A.map(a=>[a[0],box(a[1]),a[2],a[0][0]==='h']);
  /* heli é disco: compara por raio. Avião girado incha a caixa alinhada aos eixos, então encolhe 25% */
  const rad=e=>Math.max(e[1].max.x-e[1].min.x,e[1].max.z-e[1].min.z)/2*(e[3]?1:.75);
  for(let i=0;i<B.length;i++) for(let j=i+1;j<B.length;j++){ const a=B[i], b=B[j]; if(a[1].max.y<b[1].min.y||b[1].max.y<a[1].min.y) continue;
    const d=Math.hypot(a[2].x-b[2].x,a[2].z-b[2].z), s2=rad(a)+rad(b);
    if(d<s2) L.push(a[0]+' x '+b[0]+' a '+d.toFixed(1)+' m, precisam de '+s2.toFixed(1)+' m em '+(a[2].x|0)+','+(a[2].z|0)); }
  console.log('#conv aeronaves visiveis '+B.length+' | pares sobrepostos '+L.length);
  L.slice(0,12).forEach(s=>console.log('#conv  '+s)); }`;
exports.deck=`{ const B=BASES[planes[0].team]; const b=new THREE.Box3(); B.g.updateMatrixWorld(true); b.setFromObject(B.g);
  const p0=deckPoint(B,0,0), pz=deckPoint(B,0,100), px=deckPoint(B,100,0);
  console.log('#deck caixa mundo x '+(b.min.x|0)+'..'+(b.max.x|0)+' z '+(b.min.z|0)+'..'+(b.max.z|0)+' y '+b.max.y.toFixed(1));
  console.log('#deck ponto 0,0 -> '+[p0.x|0,p0.y|0,p0.z|0]+' | 0,100 -> '+[pz.x|0,pz.z|0]+' | 100,0 -> '+[px.x|0,px.z|0]);
  const used=[]; planes.forEach((p,i)=>{ if(p.parkL) used.push(i+':'+p.parkL); }); console.log('#deck vagas usadas: '+used.join(' '));
  console.log('#deck avioes por time '+planes.filter(p=>p.team===planes[0].team).length+' helis '+helis.length+' PARK '+PARK.length+' HPARK '+HPARK.length); }`;
exports.conv2=`{ const b=new THREE.Box3(); const f=(o)=>{ o.updateMatrixWorld(true); b.setFromObject(o); return [(b.max.x-b.min.x).toFixed(1),(b.max.z-b.min.z).toFixed(1)]; };
  [16,18].forEach(i=>{ const p=planes[i]; console.log('#c2 aviao'+i+' tam '+f(p.root)+' pos '+[p.pos.x|0,p.pos.z|0]+' vaga '+p.parkL+' visivel '+p.root.visible+' vivo '+p.alive+' modo '+LIVE.mode[i]); });
  [13,15].forEach(i=>{ const h=helis[i]; console.log('#c2 heli'+i+' tam '+f(h.root)+' pos '+[h.root.position.x|0,h.root.position.z|0]+' visivel '+h.root.visible+' sc '+h.sc); }); }`;
exports.hud1=`{ takePlane(0,0); }`+RUN(40)+`{ const me=planes[0]; if(me&&me.parts){ me.parts.wingL.hp=me.parts.wingL.max*.12; me.parts.engine.hp=me.parts.engine.max*.62; me.parts.tail.alive=false; me.parts.tail.hp=0; me.fuel=me.fuelCap*.45; } }`+RUN(6)+`{ console.log('#hud modo '+pMode()+' vivo '+planes[0].alive); }`;
/* F2: conta elementos de texto visíveis na interface */
exports.txt=`{ const H=document.getElementById('hud'); let n=0, chars=0; const L=[];
  const vis=e=>{ let q=e; while(q&&q!==document.body){ const st=getComputedStyle(q); if(st.display==='none'||st.visibility==='hidden'||+st.opacity===0) return false; q=q.parentElement; } return true; };
  H.querySelectorAll('*').forEach(e=>{ if(e.children.length) return; const t=(e.textContent||'').trim(); if(!t||!vis(e)) return; n++; chars+=t.length; if(L.length<14) L.push(t.slice(0,22)); });
  console.log('#txt elementos de texto visiveis '+n+' | caracteres '+chars);
  console.log('#txt '+L.join(' | ')); }`;
exports.hud2=`{ const me=planes[0]; console.log('#h2 pvTick '+(typeof pvTick)+' ok '+(typeof PVU!=='undefined'?PVU.ok:'-')+' partes '+(typeof PVU!=='undefined'&&PVU.P?Object.keys(PVU.P).join(','):'-'));
  if(typeof PVU!=='undefined'&&PVU.P){ for(const k of ['wingL','wingR','tail','engine']){ const g=PVU.P[k]; if(!g) continue; const m=g.mats&&g.mats[0]; console.log('#h2 '+k+' hp '+(me.parts[k].hp/me.parts[k].max).toFixed(2)+' visivel '+g.group.visible+' cor '+(m&&m.m?m.m.color.getHexString():'-')+' base '+(m&&m.base?m.base.getHexString():'-')); } } }`;
exports.casa=`{ const H=city.houses.filter(h=>!h.tower&&h.alive&&h.hx&&h.hx<12&&h.h<16); const h=H[3]; const x=CITY.x+h.x, z=CITY.z+h.z, y=ZY(x);
  cam(x+13,y+6,z+13,x,y+4,z,45); console.log('#casa alvo '+(h.x|0)+','+(h.z|0)+' h '+h.h.toFixed(1)+' de '+H.length+' casas'); }`;
exports.casaD=`{ const H=city.houses.filter(h=>!h.tower&&h.alive&&h.hx&&h.hx<12&&h.h<16), h=H[3]; const x=CITY.x+h.x, z=CITY.z+h.z, y=ZY(x);
  const conta=()=>{ let n=0; scene.traverseVisible(o=>{ if(!o.isMesh||!o.geometry||!o.geometry.attributes.position) return; const P=o.geometry.attributes.position, A=P.array; for(let i=0;i<P.count;i++){ const X=A[i*3],Y=A[i*3+1],Z=A[i*3+2]; if(Math.abs(X-h.x)<h.hx+1&&Math.abs(Z-h.z)<h.hz+1&&Y>2&&Y<h.h) { n++; break; } } }); return n; };
  console.log('#cd antes malhas sobre a casa '+conta());
  const V=new V3(x,y+2,z); for(let k=0;k<6;k++){ explode(V,1.3); damageHousesAt(V,14,60,null); `+TKK(30)+` } `+TKK(260)+`
  console.log('#cd depois viva '+h.alive+' malhas sobre a casa '+conta()); cam(x+13,y+6,z+13,x,y+3,z,45); }`;
exports.aoi=`console.log('#ao '+JSON.stringify({ms:Math.round(AOV.ms),verts:AOV.nv,cells:AOV.g?AOV.g.length:0,ocupadas:AOV.g?AOV.g.reduce((a,b)=>a+b,0):0,materiais_clonados:AOMAT.size}));`;
exports.rua=`{ const H=city.houses.filter(h=>!h.tower&&h.hx&&h.hx<12&&h.h<16), h=H[3], x=CITY.x+h.x, z=CITY.z+h.z, y=ZY(x); cam(x+16,y+7,z+17,x,y+3.5,z,42); }`;
exports.rua2=`{ cam(CITY.x+40,CITY.y+16,CITY.z+40,CITY.x,CITY.y+5,CITY.z,55); }`;
exports.aoc=`{ const R=[]; city.g.children.concat(city.g2.children).forEach(m=>{ if(!m.userData.lote||!m.geometry.attributes.color) return;
  const C=m.geometry.attributes.color.array, P=m.geometry.attributes.position.array; let lo=9,hi=0,s=0, nbaixo=0,baixo=0,nalto=0,alto=0;
  for(let i=0;i<C.length;i+=3){ const c=C[i]; if(c<lo)lo=c; if(c>hi)hi=c; s+=c; const y=P[i+1]; if(y<1.2){nbaixo++;baixo+=c;} else if(y>6){nalto++;alto+=c;} }
  R.push({tri:(P.length/9)|0,min:+lo.toFixed(2),max:+hi.toFixed(2),med:+(s/(C.length/3)).toFixed(2),base:nbaixo?+(baixo/nbaixo).toFixed(2):null,topo:nalto?+(alto/nalto).toFixed(2):null}); });
  R.sort((a,b)=>b.tri-a.tri); console.log('#aoc '+JSON.stringify(R.slice(0,8))); }`;
/* onde está o custo de scene.updateMatrixWorld: nós por filho da cena, visíveis e escondidos */
exports.mwn=`{ const c=o=>{ let n=0; o.traverse(()=>n++); return n; }; const L=scene.children.map((o,i)=>[c(o),o.visible?1:0,i===-1?'':(o===city.g?'city.g':o===city.g2?'city.g2':o.type+i)]).sort((a,b)=>b[0]-a[0]).slice(0,14); let hid=0; const w=o=>{ if(!o.visible){ hid+=c(o); return; } o.children.forEach(w); }; w(scene);
  let hh=0; city.houses.forEach(h=>{ if(!h.g.visible) hh+=c(h.g); }); const t=()=>{ const a=performance.now(); for(let i=0;i<60;i++) scene.updateMatrixWorld(); return ((performance.now()-a)/60).toFixed(2); }; t();
  console.log('#mwn total '+c(scene)+' escondidos '+hid+' em casas '+hh+' ms '+t()+' '+JSON.stringify(L)); }`;
/* quem projeta sombra, por filho da cena, e se mexeu em 10 s de partida */
exports.shw0=`{ window.__sg=new Map(); scene.updateMatrixWorld(); scene.traverseVisible(o=>{ if(o.isMesh&&o.castShadow){ const e=o.matrixWorld.elements; __sg.set(o,[e[12]+e[13]+e[14]+e[0]*9+e[5]*7,o.isInstancedMesh?o.instanceMatrix.version:0]); } }); }`;
exports.shw1=`{ const A={}; scene.updateMatrixWorld(); __sg.forEach((v,o)=>{ const e=o.matrixWorld.elements, s=e[12]+e[13]+e[14]+e[0]*9+e[5]*7, mv=Math.abs(s-v[0])>.01, iv=o.isInstancedMesh&&o.instanceMatrix.version!==v[1]; let r=o; while(r.parent&&r.parent!==scene) r=r.parent; const nm=r===city.g?'city.g':r===city.g2?'city.g2':r.type+scene.children.indexOf(r); const k=nm+(o.isInstancedMesh?' inst':'')+(mv?' MOVE':'')+(iv?' INSTMOVE':''); const g=o.geometry, t=((g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1))|0; const a=A[k]||(A[k]=[0,0]); a[0]++; a[1]+=t; }); const L=Object.entries(A).sort((a,b)=>b[1][1]-a[1][1]).slice(0,60).map(e=>e[0]+':'+e[1].join('/')); console.log('#shw '+L.join(' | ')); }`;
/* sombra ao longe: mesma foto com e sem (o foco vai para o centro da praça, a caixa de perto acompanha) */
const SFO=(on,c)=>`sunFar.castShadow=${on}; { const fx=CITY.x+20, fz=CITY.z+40, d=skyU.sunDir.value; sun.position.set(fx+d.x*200,CITY.y+d.y*200,fz+d.z*200); sun.target.position.set(fx,CITY.y,fz); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55}); sun.shadow.camera.updateProjectionMatrix(); SFAR.f.set(fx,CITY.y,fz); SFAR.t=-1e6; SFAR.c.set(1e9,0,0); sfarAim(); renderer.shadowMap.needsUpdate=true; } ${c} renderScene(); renderer.shadowMap.needsUpdate=true; SFAR.due=true;`;
const CA="cam(CITY.x+20,CITY.y+9,CITY.z+40,CITY.x-120,CITY.y+4,CITY.z-60,60);", CB="cam(CITY.x+190,CITY.y+95,CITY.z+230,CITY.x,CITY.y+5,CITY.z,55);";
exports.sfA0=SFO(false,CA); exports.sfA1=SFO(true,CA); exports.sfB0=SFO(false,CB); exports.sfB1=SFO(true,CB);
exports.mwt=`{ const t=()=>{ const a=performance.now(); for(let i=0;i<200;i++) scene.updateMatrixWorld(); return (performance.now()-a)/200; }; const A=[],B=[]; for(let k=0;k<5;k++){ MWS.on=false; A.push(t()); MWS.on=true; B.push(t()); } const m=L=>L.sort((a,b)=>a-b)[2].toFixed(3); console.log('#mwt antes '+m(A)+' ms depois '+m(B)+' ms · sombra longe renovou '+SFAR.n+'x media '+(SFAR.ms/Math.max(1,SFAR.n)).toFixed(1)+' ms fora '+SFAR.off.length); }`;
/* custo da sombra ao longe por quadro, com e sem, em pares intercalados (tempo total incluindo a espera da placa) */
exports.sfc=`{ cam(CITY.x+60,CITY.y+8,CITY.z+20,CITY.x+20,CITY.y+6,CITY.z+54,62); const gl=renderer.getContext(), px=new Uint8Array(4), one=()=>{ const a=performance.now(); renderScene(); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); return performance.now()-a; }, run=(on,due)=>{ sunFar.castShadow=on; renderScene(); renderScene(); const L=[]; for(let i=0;i<8;i++){ SFAR.due=!!due; L.push(one()); } return L.sort((a,b)=>a-b)[4]; }; const A=[],B=[],C=[]; for(let k=0;k<3;k++){ A.push(run(false)); B.push(run(true)); C.push(run(true,1)); } const m=L=>L.sort((a,b)=>a-b)[1].toFixed(0); console.log('#sfc sem '+m(A)+' ms · com '+m(B)+' ms · quadro que refaz o mapa '+m(C)+' ms'); }`;
/* tela como o jogador vê: a pé trocando tiro (uf) e no avião acertando inimigo (ua). Usar com UI=1 */
const TXC=t=>`{ const H=document.getElementById('hud'), L=[]; let n=0; [...H.querySelectorAll('*'),...document.querySelectorAll('#cln *,#tut *,#lvsteps *,#inst *,#kp *,#demo *')].forEach(e=>{ let s=''; e.childNodes.forEach(c=>{ if(c.nodeType===3) s+=c.nodeValue; }); s=s.trim(); if(!s) return; let q=e, op=1; while(q&&q!==document.body){ const c=getComputedStyle(q); if(c.display==='none'){ op=0; break; } op*=+c.opacity; q=q.parentElement; } const b=e.getBoundingClientRect(); if(op<.08||b.right<0||b.left>innerWidth||b.bottom<0||b.top>innerHeight) return; n++; L.push(s.slice(0,30)); }); console.log('#txt ${t} elementos '+n+' letras '+L.join('').length+' :: '+L.join(' | ')); }`;
exports.uf=`LIVE.forceAuto=false; LIVE.auto=false; { setMode(0,'chao',{pos:new V3(CITY.x+4,CITY.y+1,CITY.z+60),why:'t'}); } `+RUN(30)+`{ const f=fighters[0]; f.hp=64; f.yaw=Math.PI; f.pitch=0; TPC.yaw=Math.PI; let k=0; for(let i=1;i<planes.length&&k<4;i++){ if(planes[i].team===player.team&&k>1) continue; setMode(i,'chao',{pos:new V3(CITY.x-6+k*5,CITY.y+1,CITY.z+22+k*4),why:'t'}); k++; } } `+RUN(20)+`{ const f=fighters[0]; f.yaw=Math.PI; f.pitch=0; TPC.yaw=Math.PI; const e=fighters.find((q,i)=>i&&q.alive&&LIVE.mode[i]==='chao'&&q.team!==f.team); if(e) e.hurt&&e.hurt(18,f,e.parts&&e.parts[0]||{name:'torso'}); } `+RUN(4)+TXC('a pe');
exports.ua=`{ LIVE.forceAuto=false; LIVE.auto=false; takePlane(0,0); const me=planes[0]; me.landState=null; me.pos.set(CITY.x-300,CITY.y+260,CITY.z+500); me.speed=95; me.throttle=1; me.q.setFromAxisAngle(AY,Math.PI*1.75); let k=0; for(let i=1;i<planes.length&&k<5;i++){ setMode(i,'aviao',{why:'t'}); const p=planes[i]; p.landState=null; p.alive=true; p.root.visible=true; const d=new V3(0,0,-1).applyQuaternion(me.q); p.pos.copy(me.pos).addScaledVector(d,120+k*70); p.pos.x+=(k-2)*22; p.pos.y+=(k%3)*14-8; p.q.copy(me.q); p.speed=90; k++; } } `+RUN(12)+`{ const me=planes[0]; for(let i=1;i<6;i++){ const p=planes[i]; if(p.team!==me.team&&p.damagePart) { p.damagePart('wingL',14,me); p.damagePart('engine',16,me); } } } `+RUN(5)+TXC('aviao');
exports.blk=`{ const L=[]; const w=(e,d)=>{ const c=getComputedStyle(e), b=e.getBoundingClientRect(); if(c.display==='none'||+c.opacity<.05||b.width*b.height<1&&!e.children.length) return; L.push('.'.repeat(d)+(e.id?'#'+e.id:'')+(e.className&&e.className.baseVal===undefined?'.'+String(e.className).replace(/ /g,'.'):'')+' '+[b.left|0,b.top|0,b.width|0,b.height|0].join(',')+' '+(e.children.length?'':e.textContent.slice(0,24))); if(d<1&&(e.id==='hud')) [...e.children].forEach(q=>w(q,d+1)); }; [...document.body.children].forEach(e=>w(e,0)); console.log('#blk '+L.join(' ; ')); }`;
exports.cof=`CLN.on=false; document.body.classList.remove('clean','cfoot','ctab');`;
/* fotos para revisão geral: praia, vila, base, mar, montanha, boneco de perto, noite */
exports.rvA="cam(CITY.x+20,CITY.y+9,CITY.z+40,CITY.x-120,CITY.y+4,CITY.z-60,60);";
exports.rvB="cam(CITY.x+190,CITY.y+95,CITY.z+230,CITY.x,CITY.y+5,CITY.z,55);";
exports.rvC="cam(CITY.x+4,CITY.y+5,CITY.z+110,CITY.x+4,CITY.y+7,CITY.z,65);";
exports.rvD="cam(ALTO.x+60,ALTO.y+14,ALTO.z+80,ALTO.x,ALTO.y+6,ALTO.z,60);";
exports.rvE="cam(BASEA.x+110,CITY.y+38,BASEA.z+150,BASEA.x,CITY.y+3,BASEA.z,58);";
exports.rvF="cam(RWY.x,CITY.y+5,RWY.z0-30,RWY.x,CITY.y+4,RWY.z0+200,60);";
exports.rvG="{ const p=BASES.A.g.position; cam(p.x+190,60,p.z+210,p.x,18,p.z,55); }";
exports.rvH="cam(CITY.x+420,CITY.y+260,CITY.z+700,CITY.x-300,CITY.y,CITY.z-300,60);";
exports.rvI="cam(USINA.x+70,CITY.y+22,USINA.z+80,USINA.x,CITY.y+12,USINA.z,58);";
exports.rvJ="{ const f=fighters.find((q,i)=>i&&q.alive&&LIVE.mode[i]==='chao')||fighters[0]; const p=f.pos; cam(p.x+7,p.y+5,p.z+9,p.x,p.y+3,p.z,50); }";
exports.rvK="NIGHT.v=.95; if(typeof nightApply==='function') nightApply(.95); cam(CITY.x+20,CITY.y+9,CITY.z+40,CITY.x-120,CITY.y+4,CITY.z-60,60);";
/* painel 3D do avião: inteiro, ferido, asa arrancada */
const PVS=c=>`{ const me=planes[0]; ${c} for(let i=0;i<34;i++){ PVU.last-=34; time+=1/30; pvTick(me); } hud(1/60); PVU.last=0; pvTick(me); }`;
exports.pv0=PVS('');
exports.pv1=PVS("me.parts.wingL.hp=me.parts.wingL.max*.28; me.parts.engine.hp=me.parts.engine.max*.45; me.fuel=me.fuelCap*.3;");
exports.pv2=`{ const me=planes[0]; me.parts.wingR.alive=false; me.parts.wingR.hp=0; for(let i=0;i<14;i++){ PVU.last-=34; time+=1/30; pvTick(me); } hud(1/60); }`;

exports.rvK="NIGHT.to=1; NIGHT.v=.95; for(let i=0;i<60;i++) nightTick(1/60); nightApply(); cam(CITY.x+20,CITY.y+9,CITY.z+40,CITY.x-120,CITY.y+4,CITY.z-60,60);";
exports.rvL="{ const p=new V3(CITY.x-60,CITY.y+6,CITY.z-10); cam(CITY.x+20,CITY.y+12,CITY.z+50,p.x,p.y+10,p.z,58); explode(p,1.2); for(let i=0;i<24;i++){ time+=1/60; fireS.update(1/60); smokeS.update(1/60); } }";
exports.rvM="WTH.lock='chuva'; WTH.k='chuva'; NIGHT.v=0; NIGHT.to=0; nightApply(); for(let i=0;i<40;i++){ time+=1/60; wxRain(1/60); } cam(CITY.x+4,CITY.y+5,CITY.z+110,CITY.x+4,CITY.y+7,CITY.z,65);";
exports.pv3=`{ const me=planes[0]; const d=new V3(0,0,-1).applyQuaternion(me.q); cam(me.pos.x-d.x*14+d.z*9,me.pos.y+7,me.pos.z-d.z*14-d.x*9,me.pos.x,me.pos.y,me.pos.z,50); }`;
exports.pvdmg=`{ const me=planes[0]; me.parts.wingL.hp=me.parts.wingL.max*.25; me.parts.engine.hp=me.parts.engine.max*.45; me.fuel=me.fuelCap*.3; for(let i=0;i<60;i++){ PVU.last-=34; time+=1/30; pvTick(me); } for(const i of ['lbar','fwrap']) document.getElementById(i).style.transition='none'; hud(1/60); PVU.last=0; pvTick(me); }`;
exports.lk="WTH.lock='limpo'; WTH.k='limpo';";
exports.vAt=`window.__at=(s,d,hh,fov)=>{ const V=new THREE.Vector3(), W=new THREE.Vector3(); trnAt(s,V); trnAt(s+60,W); const tx=W.x-V.x, tz=W.z-V.z, l=Math.hypot(tx,tz)||1, nx=-tz/l, nz=tx/l;
 cam(V.x+nx*d, V.y+hh, V.z+nz*d, V.x, V.y+2, V.z, fov||55); post(); };`;
exports.vOeste=`__at(2250,170,70,52);`;
exports.vOeste2=`__at(2600,150,60,52);`;
exports.vLago=`__at(1500,200,90,55);`;
exports.vLago2=`__at(1300,120,45,55);`;
exports.vLeste=`__at(3600,260,110,55);`;
exports.vCorte=`__at(700,70,25,55);`;
exports.vAlto=`__at(2950,180,80,55);`;
exports.gPos=`window.__pos=(s)=>{ const T=TRN.L[0]; T.wait=99; T.v=0; T.s=s; trnPose(T); tick(2); const C=T.C[1], sn=Math.sin(C.yaw), cs=Math.cos(C.yaw);
 cam(C.p.x-cs*13+sn*16, C.p.y+6, C.p.z+sn*13+cs*16, C.p.x, C.p.y+2, C.p.z, 55); post(); };`;
exports.p1=`__pos(260);`; exports.p2=`__pos(950);`; exports.p3=`__pos(1560);`; exports.p4=`__pos(2150);`;
exports.p5=`__pos(2760);`; exports.p6=`__pos(3380);`; exports.p7=`__pos(4150);`; exports.p8=`__pos(4850);`;
exports.gFogo=`const T=TRN.L[0]; T.wait=99; T.v=0; T.s=TRN.stop[0]+260; trnPose(T); tick(2);
 physBlast(new THREE.Vector3(T.C[2].p.x+9,T.C[2].p.y+2,T.C[2].p.z),.3); tick(100);
 const K=T.C[2]; cam(K.p.x-19,K.p.y+8,K.p.z-17,K.p.x,K.p.y+2.5,K.p.z,52); post();`;
exports.gPosto=`{const S=PST.L[0], c=Math.cos(S.ang), s=Math.sin(S.ang), L=(lx,lz)=>[S.x+c*lx-s*lz,S.z+s*lx+c*lz];
 tick(3); const A=L(16,33), B=L(-1,2); cam(A[0],S.gy+9.5,A[1],B[0],S.gy+3,B[1],48); post();}`;
exports.gPostoFogo=`{const S=PST.L[0], c=Math.cos(S.ang), s=Math.sin(S.ang), L=(lx,lz)=>[S.x+c*lx-s*lz,S.z+s*lx+c*lz];
 pstLight(S,1,.5); tick(66); const A=L(15,28), B=L(-1,3); cam(A[0],S.gy+9,A[1],B[0],S.gy+3,B[1],50); post();}`;
exports.gPostoBoom=`{const S=PST.L[1]||PST.L[0], c=Math.cos(S.ang), s=Math.sin(S.ang), L=(lx,lz)=>[S.x+c*lx-s*lz,S.z+s*lx+c*lz];
 pstLight(S,0,.3); pstLight(S,1,.5); pstLight(S,2,.8); tick(132); const A=L(22,36), B=L(0,3); cam(A[0],S.gy+12,A[1],B[0],S.gy+4,B[1],52); post();}`;
exports.gTrem=`{const p=planes[0], R=RWY, gy=Math.max(0,terrainH(R.x,R.z0+160));
 p.alive=true; p.landState=null; p.tko=null; p.gearGone=false; p.gw=1; p.gwT=1; p.gnd=1;
 p.pos.set(R.x,gy+1.45,R.z0+160); p.speed=18; p.vel.set(0,0,18); p.q.setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI);
 p.root.position.copy(p.pos); p.root.quaternion.copy(p.q); p.root.visible=true; p.root.updateMatrixWorld(true); tick(3);
 cam(p.pos.x+17,gy+5.2,p.pos.z-13,p.pos.x,gy+2.2,p.pos.z,48); post();}`;
exports.dbgPosto=`{console.log('#posto',PST.L.length,JSON.stringify(PST.L.map(S=>[Math.round(S.x),Math.round(S.z),Math.round(S.gy),S.pumps.length])),'city',!!city,'COL',COL.length);}`;
exports.gViad=`{const S=VD.spans[3]; const d=95; tick(2); cam(S.mid.x+d,S.mid.y+26,S.mid.z+d,S.mid.x,S.mid.y-18,S.mid.z,54); post();}`;
exports.gViadCai=`{const S=VD.spans[3]; physBlast(new THREE.Vector3(S.mid.x,S.mid.y-1,S.mid.z),1.3); tick(26);
 const d=95; cam(S.mid.x+d,S.mid.y+26,S.mid.z+d,S.mid.x,S.mid.y-18,S.mid.z,54); post();}`;
exports.gViadBuraco=`{const S=VD.spans[3]; physBlast(new THREE.Vector3(S.mid.x,S.mid.y-1,S.mid.z),1.3); tick(260);
 const d=78; cam(S.mid.x+d,S.mid.y+8,S.mid.z+d,S.mid.x,S.mid.y-26,S.mid.z,54); post();}`;
exports.gTremCai=`{const S=VD.spans[3]; physBlast(new THREE.Vector3(S.mid.x,S.mid.y-1,S.mid.z),1.3); tick(220);
 const T=TRN.L[0]; T.der=null; T.wait=0; T.v=26; T.s=S.s0-150; trnPose(T); tick(330);
 const C=T.C[0], d=70; cam(C.p.x+d,C.p.y+22,C.p.z+d,C.p.x,C.p.y-6,C.p.z,52); post();}`;
exports.gTraf=`{const t=TRF.L.find(q=>q.b&&!q.b.gone&&q.civ&&Math.hypot(q.b.p.x-CITY.x,q.b.p.z-CITY.z)<700)||TRF.L[0];
 tick(90); const b=t.b, fw=new THREE.Vector3(0,0,-1).applyQuaternion(b.q);
 cam(b.p.x-fw.x*16+fw.z*11,b.p.y+6,b.p.z-fw.z*16-fw.x*11,b.p.x+fw.x*6,b.p.y+.6,b.p.z+fw.z*6,46); post();}`;
exports.gTraf2=`{const t=TRF.L.find(q=>q.b&&!q.b.gone&&q.civ)||TRF.L[0]; tick(200);
 const b=t.b; cam(b.p.x+26,b.p.y+16,b.p.z+26,b.p.x,b.p.y+1,b.p.z,50); post();}`;
/* proporção: pessoa ao lado das coisas, câmera na altura dos olhos (1,62 m) */
const ESC=`const F=fighters[0]; F.alive=true; F.hp=100; F.dn=F.gu=F.car=F.ld=F.vt=null; LIVE.mode[0]='chao'; LIVE.auto=false;
 const pes=(x,z,yaw)=>{ F.pos.set(x,mGroundY(x,z,terrainH(x,z)+40)+.3,z); F.yaw=yaw===undefined?0:yaw; F.g.rotation.set(0,F.yaw,0); F.vel.set(0,0,0); F.vy=0; F.g.visible=true; tick(2); };
 const olho=(x,z,tx,tz,f)=>{ const y=mGroundY(x,z,terrainH(x,z)+40)+M(1.62); cam(x,y,z,tx,mGroundY(tx,tz,terrainH(tx,tz)+40)+M(1.4),tz,f||40); };`;
exports.escCarro=ESC+`{const t=TRF.L.find(q=>q.b&&!q.b.gone)||TRF.L[0], b=t.b; b.v.set(0,0,0); b.sleep=true;
 const fw=new THREE.Vector3(0,0,-1).applyQuaternion(b.q), rt=new THREE.Vector3(1,0,0).applyQuaternion(b.q);
 pes(b.p.x+rt.x*3.4,b.p.z+rt.z*3.4,Math.atan2(-rt.x,-rt.z)); tick(3);
 olho(b.p.x+rt.x*16-fw.x*9,b.p.z+rt.z*16-fw.z*9,b.p.x,b.p.z,38); post();}`;
exports.escPosto=ESC+`{const S=PST.L[0], c=Math.cos(S.ang), s=Math.sin(S.ang), L=(lx,lz)=>[S.x+c*lx-s*lz,S.z+s*lx+c*lz];
 const p=L(-M(3),M(4.4)); pes(p[0],p[1],S.ang+Math.PI); tick(3);
 const q=L(M(7),M(13)); olho(q[0],q[1],S.x,S.z,42); post();}`;
exports.escCasa=ESC+`{const h=city.houses.find(q=>q.alive&&!q.tower&&q.hx>6&&q.hx<14)||city.houses[0];
 const x=CITY.x+h.x+h.hx+M(1.6), z=CITY.z+h.z, gy=mGroundY(x,z,CITY.y+3); pes(x,z,-Math.PI/2); tick(3);
 const cx=x+M(7), cz=z+M(5.5); cam(cx,gy+M(1.62),cz,x,gy+M(1.5),z,42); post();}`;
exports.escTrem=ESC+`{const T=TRN.L[0]; T.wait=99; T.v=0; T.s=TRN.stop[0]+200; trnPose(T); tick(2);
 const C=T.C[1], cs=Math.cos(C.yaw), sn=Math.sin(C.yaw);
 const px=C.p.x+cs*M(3.2), pz=C.p.z-sn*M(3.2); pes(px,pz,C.yaw-Math.PI/2); tick(3);
 const gy=mGroundY(px,pz,C.p.y+6);
 cam(px+cs*M(9)-sn*M(5),gy+M(1.62),pz-sn*M(9)-cs*M(5),C.p.x,C.p.y+M(1.2),C.p.z,42); post();}`;
exports.escRua=ESC+`{const st=STREETS[0]; const x=CITY.x+st[0]+M(3), z=CITY.z+st[1];
 pes(x,z,Math.PI/2); tick(3); const gy=mGroundY(x,z,CITY.y+3);
 cam(x-M(8),gy+M(1.62),z+M(4),x+M(14),gy+M(1.5),z,46); post();}`;
exports.dbgMenu=`{const r=document.querySelectorAll('#ent'); let s=''; r.forEach(d=>{ s+=' linha('+d.querySelectorAll('button').length+' botões: '+[...d.querySelectorAll('button b')].map(b=>b.textContent).join('/')+')'; }); console.log('#menu entradas:'+(r.length?s:' NENHUMA')+' · ENT.on='+(typeof ENT!=='undefined'?ENT.on:'?')+' kit='+(typeof ENT!=='undefined'?ENT.kit:'?'));}`;
exports.dbgFim=`{R.mA=3; R.mE=1; gameOver(); const b=document.getElementById('bDeNovo'), s=document.getElementById('sDeNovo');
 console.log('#fim: botão='+(b?b.textContent:'NENHUM')+' · placar='+(s?s.textContent:'-')+' · fase='+R.phase);}`;
exports.dbgEnt=`{const b=document.getElementById('goA'); ENT.on='ar'; ENT.click=0; const antes=LIVE.start;
 b.click(); const depois=LIVE.start;
 console.log('#entrada: antes='+antes+' · depois do clique no menu='+depois+' · ENT.on='+ENT.on);}`;
exports.hudNovo=ESC+`{R.phase='play'; F.isPlayer=true; F.botCtl=false; F.fol=.42; F.folT=time;
 pes(F.pos.x,F.pos.z,0);
 respMark('head'); CAM2.bloq=true; cam2BloqInit(); if(CAM2.el) CAM2.el.style.opacity=.92; folHud();
 olho(F.pos.x-M(4),F.pos.z-M(4),F.pos.x,F.pos.z,52); post();}`;
exports.hudKill=ESC+`{R.phase='play'; F.isPlayer=true; F.botCtl=false; F.fol=.88; F.folT=time;
 pes(F.pos.x,F.pos.z,0);
 respMark('kill'); folHud();
 olho(F.pos.x-M(4),F.pos.z-M(4),F.pos.x,F.pos.z,52); post();}`;
