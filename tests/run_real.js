const fs=require('fs');
const els={}; const listeners={};
function mkEl(tag){ const e={tag,style:{setProperty(){}},dataset:{},children:[],_l:{},textContent:'',innerHTML:'',className:'',width:300,height:150,
  classList:{_s:new Set(),add(...c){c.forEach(x=>this._s.add(x));},remove(...c){c.forEach(x=>this._s.delete(x));},toggle(c,f){ if(f===undefined) f=!this._s.has(c); f?this._s.add(c):this._s.delete(c); return f;},contains(c){return this._s.has(c);}},
  appendChild(c){this.children.push(c);return c;}, insertAdjacentHTML(){}, addEventListener(t,f){(this._l[t]=this._l[t]||[]).push(f);}, querySelector(){return mkEl('q');}, querySelectorAll(){return [];},
  closest(){return null;}, remove(){}, setAttribute(){}, getContext(){ const P=new Proxy(function(){},{get:(t,k)=>k==='canvas'?e:(k==='width'?10:(typeof k==='string'?(()=>P):undefined)),set:()=>true}); return P; } }; return e; }
global.document={documentElement:mkEl("html"),getElementById:id=>els[id]||(els[id]=mkEl(id)),createElement:mkEl,head:mkEl('head'),body:mkEl('body'),addEventListener(t,f){(listeners['doc:'+t]=listeners['doc:'+t]||[]).push(f);}};
global.window=global; global.innerWidth=1280; global.innerHeight=720; global.devicePixelRatio=1;
global.addEventListener=(t,f)=>{(listeners[t]=listeners[t]||[]).push(f);};
let rafQ=[]; global.requestAnimationFrame=cb=>{rafQ.push(cb);};
let NOW=0; global.performance={now:()=>NOW};
const R3=require('three/build/three.js'); class StubR{ constructor(){ this.domElement=mkEl('canvas'); this.capabilities={getMaxAnisotropy:()=>8,isWebGL2:true}; this.shadowMap={}; } setPixelRatio(){} setSize(){} render(){} getPixelRatio(){return 1;} } class StubPM{ constructor(){} compileEquirectangularShader(){} fromScene(){ return {texture:new R3.Texture()}; } fromEquirectangular(){ return {texture:new R3.Texture()}; } dispose(){} } global.THREE=Object.assign({},R3,{WebGLRenderer:StubR,PMREMGenerator:StubPM});
let src=fs.readFileSync(require('path').join(__dirname,'game.js'),'utf8');
src=src.replace("function feed(txt,cls){","function feed(txt,cls){ (globalThis.__LOG||(globalThis.__LOG=[])).push((globalThis.__T?globalThis.__T.R.round:0)+' '+txt);");
src=src.replace('function shoot(pl,w){','function shoot(pl,w){ if(!pl.isPlayer) globalThis.__S=(globalThis.__S||0)+1;'); src=src.replace('  hit(part,dmg,by,pt){','  hit(part,dmg,by,pt){ if(by&&!by.isPlayer) globalThis.__H=(globalThis.__H||0)+1;');
const k=src.lastIndexOf('})();');
src=src.slice(0,k)+"globalThis.__cam=camera; globalThis.__T={HYD,hydBurst,RKT,SITEC,cTower,bury,rktFire,siteBoom,MWEAP,TNT,PILE,DOOM,CRK,SMOKES,pileAt,chgPlace,chgFire,wreckInt,get boxAt(){return boxAt;},FR,HFR,CRT,SHD,WIND,get fireAdd(){return fireAdd;},carIn,carOut:(...a)=>carOut(...a),HOOK,hookKey,hookTick,emergStop,rideFind,drumBoom,drumLight,blastHurt,CTN,SBG,carryPick:(...a)=>carryPick(...a),carryFind,carryThrow:f=>carryThrow(f),carryDrop:f=>carryDrop(f),stag,surfAt,rbKick:(...a)=>rbKick(...a),LAD,ZIP,AWN,RFG,roofAt,ladOn,zipOn,knock,wreckTopple:(...a)=>wreckTopple(...a),HSP,PSP,sphWorld,sphBox,obsMan,obsTick,OBS,get OBN(){return OBN;},debrisBody,updateDebris:d=>updateDebris(d),freeExit,heliSupport,bodyR:BODY_R,physTick:d=>physTick(d),spawnGround:(...a)=>spawnGround(...a),rayBox,WLS,wallHit,wallShot,solVV,solidTick,solVeh,solMan,treeFell,FELL,DRP,wOpen,startJump,ALLU,openChute,RND,NIGHT,MWEAP,mvPush,mvBoxT:mvBox,mvNear,TPC,BODY_R,WRK,WB,wreckHit,wreckBuild,wreckFall,rbNew,rbStep,DYN,FL,physBlast,dynShot,boxPts,planeBump,pGround,TREEP,treesNear,boxAt,shipBox,collapseHouse,FALLS,keys,podiumHtml,HNG,hangarOpen,hgPick,hgStep,hgNext,equipTick,civs,armIK,THREE,C4,navPath,SITES,NAV,PLAT,RAMPS,COL,mGroundY,meleeAI,sfx,fighters,helis,gore,syncAim,scene,city,BASES,mouse,missiles,mines,useUtil,useAbility,deckLocal,_dl,player,planes,bots,allies,enemies,R,city,BASES,bombs,terrainH,startRound,CITY,debris,bullets,hpFrac,fireRay,hitHouseWall,rayWorld,LIVE,BOMB,PADS,setMode,personAlive,liveMode,bodyOf,newMatch,scene,nearSiteOK,deckLocalXZ,termNear,losClear,canSee,GUARDS,liveGoal,explode,damageHousesAt,nearestEnemy,get time(){return time;}};\n"+src.slice(k);
try{ eval(src); }catch(e){ console.log('LOAD ERROR',e.stack); process.exit(1); }
const T=globalThis.__T; T.LIVE.noHangar=true;
function key(code,down=true){ (listeners[down?'keydown':'keyup']||[]).forEach(f=>f({code,repeat:false,preventDefault(){}})); }
function click(id,ev){ (els[id]._l.click||[]).forEach(f=>f(ev||{target:{closest:()=>null}})); }
let MWN=0; // sem desenhar a tela, as esferas de acerto ficavam na posição antiga e nenhum tiro pegava
function step(n){ for(let i=0;i<n;i++){ NOW+=16.7; const q=rafQ; rafQ=[]; for(const cb of q) cb(NOW); if(++MWN&1) for(const L of [T.fighters,T.civs,T.GUARDS]) for(const f of L) if(f.alive&&f.g) f.g.updateMatrixWorld(true); } }
function bad(){ for(const p of T.planes){ if(!isFinite(p.pos.x)||!isFinite(p.pos.y)||!isFinite(p.q.w)) return p.name; } return null; }
module.exports={T,key,click,step,bad,els,listeners};
