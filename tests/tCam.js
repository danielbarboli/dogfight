// CÂMERA: troca de ombro, níveis de tremor, abertura de visão e aviso de cano bloqueado
const {T,step,key}=require('./run_real.js'); const er=[]; console.error=(...a)=>er.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,400));
let ok=0,bad=0; const chk=(n,c,x)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined?' — '+x:'')); c?ok++:bad++; };
T.LIVE.start='solo'; T.newMatch('A','chao'); step(20); T.startRound(); step(20);
const f=T.fighters[0]; f.isPlayer=true; f.botCtl=false;
const V=T.THREE.Vector3;

// ---- ombro
chk('começa no ombro direito',T.CAM2.lado===1&&Math.abs(T.CAM2.k-1)<.05,T.CAM2.lado);
key('KeyX'); const kMeio=T.CAM2.k; step(2);
chk('X troca de ombro',T.CAM2.lado===-1,T.CAM2.lado);
chk('a troca é um movimento, não um salto',Math.abs(kMeio-(-1))>.5,'k logo após = '+kMeio.toFixed(2));
step(40); chk('chega no ombro esquerdo',Math.abs(T.CAM2.k+1)<.08,T.CAM2.k.toFixed(2));
key('KeyX'); step(40); chk('X volta para o direito',T.CAM2.lado===1&&Math.abs(T.CAM2.k-1)<.08,T.CAM2.k.toFixed(2));

// ---- tremor em quatro níveis
const nv=T.CAM2.TR;
chk('tremor tem quatro níveis',nv.length===4&&nv[0]===0&&nv[2]===1,nv.join('/'));
T.CAM2.trem=0; T.CAM2.trK=nv[0]; chk('desligado não treme',T.CAM2.trK===0);
T.CAM2.trem=3; T.CAM2.trK=nv[3]; chk('forte treme mais que o normal',T.CAM2.trK>1,T.CAM2.trK);
T.CAM2.trem=2; T.CAM2.trK=nv[2];

// ---- abertura de visão
chk('visão na corrida tem três ajustes',T.CAM2.FV.length===3&&T.CAM2.FV[0]===0);

// ---- cano bloqueado
f.yaw=0; T.TPC.yaw=0; T.TPC.p=0; step(4);
const e=new V(); f.eye(e); const d=new V(); globalThis.__cam.getWorldDirection(d);
chk('em campo aberto não avisa nada',!T.CAM2.bloq);
const parede={x:e.x+d.x,z:e.z+d.z,hx:.6,hz:.6,y0:e.y-2,y1:e.y+2,solid:true};
T.COL.push(parede); step(3);
chk('parede colada no cano acusa bloqueio',T.CAM2.bloq===true);
T.COL.pop(); step(3);
chk('tirando a parede o aviso some',T.CAM2.bloq===false);
// fora da partida não acusa
const fase=T.R.phase; T.R.phase='buy'; T.COL.push(parede); step(3);
chk('fora do jogo não avisa cano',T.CAM2.bloq===false);
T.COL.pop(); T.R.phase=fase; step(2);
console.log('OK '+ok+' · falhas '+bad+' · erros '+er.length, er.slice(0,2));
process.exit(bad||er.length?1:0);
