// SENSAÇÃO: histórico de velocidade a pé e resposta da mira a evento grande de mouse (medidas 2 e 3 do plano)
process.env.APG='1'; const {T,step,key}=require('./run_real.js'); const V=T.THREE.Vector3;
let ok=0,bad=0; const chk=(n,c,e)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(e!==undefined?' — '+e:'')); c?ok++:bad++; };
T.newMatch('A'); step(5); T.startRound(); step(10); T.planes.forEach((p,i)=>{ if(i) T.LIVE.bd[i]=1e9; });
const F=T.fighters[0]; const quiet=()=>T.fighters.forEach((f,i)=>{ if(i){ f.hp=100; if(T.LIVE.mode[i]==='chao') f.pos.set(2600,14,-240); } });
T.setMode(0,'chao',{pos:new V(560,14.3,480)}); F.pos.set(560,14.3,480); for(let i=0;i<10;i++){ quiet(); step(1); }

// --- medida 2: histórico de velocidade num arranque reto
const yaw=0; T.TPC.yaw=yaw; F.yaw=yaw; F.vel.set(0,0,0); let prev=F.pos.clone(); const S=[];
key('KeyW'); for(let i=0;i<70;i++){ quiet(); T.TPC.yaw=yaw; step(1); S.push(Math.hypot(F.pos.x-prev.x,F.pos.z-prev.z)*60); prev=F.pos.clone(); }
const vmax=Math.max(...S), est=S.slice(25), vmed=est.reduce((a,b)=>a+b,0)/est.length;
let rampa=S.findIndex(v=>v>=vmax*.9); let quedas=0; for(let i=26;i<S.length;i++) if(S[i]<S[i-1]*.7) quedas++;
console.log('VEL maxima '+vmax.toFixed(2)+' m/s | media depois do arranque '+vmed.toFixed(2)+' | rampa ate 90% '+rampa+' quadros | quedas bruscas depois do arranque '+quedas);
chk('arranque curto (até 20 quadros para 90%)', rampa>=0&&rampa<=20, rampa+' quadros');
chk('velocidade estável depois do arranque', quedas===0, quedas+' quedas acima de 30%');

// --- medida 3: a mira responde igual a muitos eventos pequenos e a um evento grande?
T.mouse.locked=true; T.mouse.aimMode=true;
const MM=(T.listeners&&T.listeners.mousemove)||[];
const send=(dx,n)=>{ for(let i=0;i<n;i++) for(const f of MM) f({movementX:dx,movementY:0,clientX:0,clientY:0,preventDefault(){}}); };
function flick(total,ev,ler){ const a0=ler(); send(total/ev,ev); return Math.abs(ler()-a0); };
const pe=()=>T.TPC.yaw;
console.log('MIRA ouvintes de mousemove: '+MM.length);
const g8=flick(400,8,pe), g1=flick(400,1,pe), g2=flick(800,1,pe);
console.log('MIRA a pé — 400 contagens em 8 eventos: '+g8.toFixed(4)+' rad | em 1 evento: '+g1.toFixed(4)+' | 800 em 1 evento: '+g2.toFixed(4));
chk('a pé: giro igual em 8 eventos pequenos e em 1 grande', g8>0&&Math.abs(g8-g1)<g8*.05, 'diferença '+((1-g1/Math.max(g8,1e-9))*100).toFixed(0)+'%');
chk('a pé: movimento grande não é descartado', g2>g8*1.9, g2.toFixed(4)+' contra '+g8.toFixed(4));

// o mesmo no avião, que é o caminho com o corte de 300 contagens
T.setMode(0,'plane'); for(let i=0;i<30;i++){ quiet(); step(1); }
const E=new T.THREE.Euler(), pa=()=>{ E.setFromQuaternion(T.aimQ,'YXZ'); return E.y; };
const p8=flick(400,8,pa), p1=flick(400,1,pa);
console.log('MIRA avião — 400 em 8 eventos: '+p8.toFixed(4)+' rad | 400 em 1 evento: '+p1.toFixed(4)+' (modo '+T.pMode&&T.pMode()+')');
chk('avião: evento grande não é descartado', p8>0?p1>p8*.9:true, p8>0?'perdeu '+((1-p1/p8)*100).toFixed(0)+'%':'caminho não exercitado');
console.log('OK '+ok+' · falhas '+bad);
