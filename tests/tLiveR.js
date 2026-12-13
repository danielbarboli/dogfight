const __E=[]; console.error=(...a)=>__E.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]).split('\n').slice(0,3).join(' | ')); process.on('exit',()=>{ console.log('console.error:',__E.length,__E.slice(0,3)); });
const {T,key,click,step}=require('./run_real.js');
const N=+(process.argv[2]||12);
T.LIVE.forceAuto=true;
click('goA');
let rounds=0, frames=0, bad=[], reasons={}, modesSeen={}, maxT=0, t0=0, planted=0, jumps=0, heli=0, lastPhase='';
const P=T.planes, F=T.fighters, H=T.helis;
function inv(){
  for(let i=0;i<P.length;i++){
    let n=0; if(P[i].alive&&!P[i].unmanned) n++; if(F[i].alive&&F[i].spawned) n++; if(H[i].alive) n++;
    const m=T.LIVE.mode[i]; if(n>1) bad.push('2 corpos '+P[i].name+' '+m);
    if(m==='aviao'&&!(P[i].alive)) bad.push('aviao sem corpo '+P[i].name);
    if((m==='chao'||m==='navio'||m==='saltando')&&!F[i].alive) bad.push('chao sem corpo '+P[i].name+' '+m);
    if(m==='heli'&&!H[i].alive) bad.push('heli sem corpo '+P[i].name);
    for(const b of [P[i],F[i],H[i]]) if(b.alive&&b.pos&&!(isFinite(b.pos.x)&&isFinite(b.pos.y)&&isFinite(b.pos.z))) bad.push('NaN '+P[i].name);
    modesSeen[m]=(modesSeen[m]||0)+1;
  }
  const B=T.BOMB; const okS=['carried','dropped','armed','none'];
  if(T.R.phase==='play'){ if(!okS.includes(B.state)) bad.push('bomba estado '+B.state);
    if(B.state==='carried'&&(B.holder<0||!T.personAlive(B.holder))) bad.push('bomba com morto '+B.holder);
    if(B.state==='armed'&&!(T.C4.on||T.C4.state==='exploded'||T.C4.state==='defused')) bad.push('bomba armada sem c4'); }
}
let guard=0;
while(rounds<N&&guard<60*60*400){
  if(T.R.phase==='buy') key('Enter');
  step(1); frames++; guard++;
  if(T.R.phase==='play'){ if(lastPhase!=='play'){ t0=T.time; } inv(); if(T.BOMB.state==='armed') planted=Math.max(planted,1);
    for(let i=0;i<P.length;i++){ if(T.LIVE.mode[i]==='saltando') jumps|=1<<i; if(T.LIVE.mode[i]==='heli') heli|=1<<i; } }
  if(T.R.phase==='end'&&lastPhase==='play'){ rounds++; const d=T.time-t0; maxT=Math.max(maxT,d); reasons[T.R.reason]=(reasons[T.R.reason]||0)+1;
    console.log('round',rounds,'|',T.R.lastWin,T.R.reason,'|',d.toFixed(0),'s | modos:',T.LIVE.mode.join(','),'| log:',T.LIVE.log.slice(-4).join(' ; ')); }
  if(T.R.phase==='over'){ console.log('fim de jogo'); break; }
  lastPhase=T.R.phase; if(bad.length>20) break;
}
console.log('rounds',rounds,'maxT',maxT.toFixed(0),'reasons',JSON.stringify(reasons));
console.log('saltaram (bits)',jumps.toString(2),'heli (bits)',heli.toString(2),'modos vistos',JSON.stringify(modesSeen));
console.log('problemas',bad.length,[...new Set(bad)].slice(0,15));
console.log('frame errors?',globalThis.__ERR||0);
