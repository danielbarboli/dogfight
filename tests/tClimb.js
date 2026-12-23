// logo após a decolagem os bots têm de subir nivelados e sem bater
const {T,click,step}=require('./run_real.js'); T.LIVE.forceAuto=true; click('goA');
const S=new Map(), up=new T.THREE.Vector3(); let deaths=0, seen=new Set(), log=[];
for(let i=0;i<60*75;i++){ step(1); for(const p of T.planes){ if(!p.alive||p.landState||p.liftT===undefined) { if(p.liftT!==undefined&&!p.alive&&!seen.has(p.name)&&T.time-p.liftT<25&&S.has(p.name)){ seen.add(p.name); deaths++; log.push(p.name+' morreu '+(T.time-p.liftT).toFixed(1)+'s após decolar y='+p.pos.y.toFixed(0)); } continue; }
  const a=T.time-p.liftT; if(a>14) continue; up.set(0,1,0).applyQuaternion(p.q); let s=S.get(p.name); if(!s) S.set(p.name,s={n:0,inv:0,min:1,ymax:0,f:null}); s.n++; if(up.y<0){ s.inv++; if(s.f===null) s.f=+a.toFixed(1); } s.min=Math.min(s.min,up.y); s.ymax=Math.max(s.ymax,p.pos.y); } }
let inv=0,n=0; S.forEach((s,k)=>{ inv+=s.inv; n+=s.n; console.log(k,'invertido',(s.inv/s.n*100).toFixed(0)+'%','1ª vez',s.f,'ymax',s.ymax.toFixed(0)); });
console.log(log.join('\n')); console.log((inv/n<.05&&deaths<=1?'OK':'FALHOU')+' tClimb: '+(inv/n*100).toFixed(1)+'% invertido, mortes cedo '+deaths); process.exit(0);
