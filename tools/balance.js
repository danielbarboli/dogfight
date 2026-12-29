/* equilíbrio: N rounds só de bots na Operação Apagão. node tools/balance.js N  -> vitórias por lado, motivo, duração, mortes por arma/modo */
process.chdir(__dirname+'/..'); process.env.APG='1'; const {T,step}=require('../tests/run_real.js'); console.error=()=>{}; const N=+(process.argv[2]||4); const t00=Date.now();
T.LIVE.forceAuto=true; T.newMatch('A'); step(5); const seg=[]; const W={A:0,D:0,'?':0}, Rz={}, L=[]; let n=0, PL=0;
for(let r=0;r<N&&Date.now()-t00<+(process.env.MAXMS||540000);r++){ T.newMatch(r%2?'D':'A'); step(5); T.startRound(); let f=0, al=[0,0]; let pl=0; while(T.R.phase==='play'&&f<60*620){ step(30); f+=30; if(T.armedS&&T.armedS().length) pl=1; } PL+=pl;
  const al2=t=>T.planes.filter((p,i)=>p.team===t&&T.personAlive(i)).length; const w=T.R.phase==='play'?'?':T.R.lastWin; W[w]=(W[w]||0)+1; const k=T.R.reason||'?'; Rz[k]=(Rz[k]||0)+1; L.push([w,Math.round(f/60),al2('A'),al2('D'),T.LIVE.boom.length].join('/')); n++; T.R.phase='menu'; }
console.log('BAL',JSON.stringify({n,W,plantou:PL,Rz,L})); process.exit();
