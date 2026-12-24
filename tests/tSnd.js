// SOM: com um áudio de mentira, confere que os caminhos novos rodam sem erro e criam os nós certos
const made={}; const par=()=>({value:0,setValueAtTime(){},setTargetAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}});
const node=k=>{ made[k]=(made[k]||0)+1; return {connect(){},disconnect(){},start(){},stop(){},gain:par(),frequency:par(),Q:par(),pan:par(),delayTime:par(),playbackRate:par(),detune:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par(),type:'',buffer:null,loop:false}; };
global.AudioContext=class{ constructor(){ this.sampleRate=8000; this.currentTime=0; this.destination={}; } resume(){} createGain(){return node('gain');} createOscillator(){return node('osc');} createBiquadFilter(){return node('filt');} createBufferSource(){return node('src');} createBuffer(c,l){ const d=new Float32Array(l); return {getChannelData:()=>d}; } createDynamicsCompressor(){return node('comp');} createConvolver(){return node('conv');} createStereoPanner(){return node('pan');} createDelay(){return node('delay');} createWaveShaper(){return node('ws');} };
process.env.APG='1'; const {T,step}=require('./run_real.js'); const errs=[]; console.error=(...a)=>errs.push(String(a[0]));
let ok=0,bad=0; const chk=(n,c,e)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(e!==undefined?' — '+e:'')); c?ok++:bad++; };
T.newMatch('A'); step(5); T.startRound(); step(5); T.LIVE.auto=false; T.setMode(0,'chao',{pos:new T.THREE.Vector3(520,14.3,500)}); step(90);
chk('compressor e eco ligados',made.comp===1&&made.conv===1,JSON.stringify(made));
const F=T.fighters[0]; const n0=made.pan||0; T.sfx.boom(F.pos.clone().add(new T.THREE.Vector3(200,0,120)),1); chk('explosão longe ganha lado, atraso e eco',(made.pan||0)>n0&&made.delay>0);
T.LIVE.auto=true; step(60*25); chk('partida de bots com som não dá erro',errs.length===0,errs[0]);
console.log('OK',ok,'· falhas',bad,'· erros',errs.length);
