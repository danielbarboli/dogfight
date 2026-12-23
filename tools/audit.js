// auditoria: compara o que se vê com o que colide (raios horizontais na altura do corpo)
const {T,step}=require('../tests/run_real.js'); console.error=()=>{}; const TH=T.THREE,V=TH.Vector3,C=T.CITY;
T.LIVE.start='solo'; T.newMatch('A','chao'); step(30); const G=T.city.g, objs=[]; const greens=new Set(T.city.greens||[]);
T.scene.updateMatrixWorld(true);
const add=(root)=>root.traverseVisible(o=>{ if(o.isMesh&&!o.isSkinnedMesh&&!greens.has(o)&&!(o.material&&o.material.transparent)) objs.push(o); }); add(G); T.scene.children.forEach(c=>{ if(c!==G&&(c.isGroup)&&!T.fighters.some(f=>f.g===c)&&!T.civs.some(f=>f.g===c)&&!T.GUARDS.some(f=>f.g===c)&&!T.planes.some(f=>f.root===c)&&!T.helis.some(f=>f.root===c)&&!Object.values(T.BASES).some(b=>b.g===c)&&Math.abs(c.position.x)<4000) add(c); });
objs.forEach(o=>{ o.geometry.computeBoundingSphere(); });
const rc=new TH.Raycaster(); let miss=new Map(), ghost=new Map(), n=0; let s=7; const R=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
const N=+process.argv[2]||1500; for(let i=0;i<N;i++){ const x=C.x+(R()-.5)*440, z=C.z+(R()-.5)*440; if(T.COL.some(o=>Math.abs(x-o.x)<o.hx+1&&Math.abs(z-o.z)<o.hz+1)) continue; const gy=T.mGroundY(x,z,C.y+2); if(gy>C.y+3) continue; const o=new V(x,gy+[1.6,3.2,4.6][i%3],z), a=R()*6.283, d=new V(Math.cos(a),0,Math.sin(a)); n++; rc.set(o,d); rc.far=40; const h=rc.intersectObjects(objs,false)[0], w=T.rayWorld(o,d,40); const tv=h?h.distance:40, tw=w.hit&&w.hit!=='ground'?w.t:40;
  if(tv<tw-1.2){ // há rampa ali?
    const p=h.point; const k=(h.object.name||h.object.material.type+'#'+h.object.material.color.getHexString())+' @'+Math.round((p.x-C.x)/10)*10+','+Math.round((p.z-C.z)/10)*10; const g=T.mGroundY(p.x+d.x*.3,p.z+d.z*.3,p.y+.5); if(g>gy+.5) continue; const e=miss.get(k)||miss.set(k,[0,p.clone().sub(C),o.y-gy]).get(k); e[0]++; }
  else if(tw<tv-1.2){ const b=w.hit, k=Math.round(b.x-C.x)+','+Math.round(b.z-C.z)+' '+(b.house?'casa':b.dyn?'dyn':b.r?'tronco':'caixa')+' h'+(b.y1-C.y).toFixed(1)+' hx'+b.hx.toFixed(1)+' hz'+b.hz.toFixed(1); const e=ghost.get(k)||ghost.set(k,[0,0]).get(k); e[0]++; e[1]=Math.max(e[1],tv-tw); } }
const show=(m,t)=>{ const L=[...m].sort((a,b)=>b[1][0]-a[1][0]); console.log(t,L.length,'grupos,',L.reduce((q,e)=>q+e[1][0],0),'de',n,'raios'); L.slice(0,28).forEach(e=>console.log('  ',e[1][0],e[0],e[1][1].toFixed?e[1][1].toFixed(1):JSON.stringify(e[1][1].toArray().map(v=>+v.toFixed(1))))); };
show(miss,'ATRAVESSA'); show(ghost,'PAREDE INVISÍVEL'); process.exit(0);
