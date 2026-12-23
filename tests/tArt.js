// ARTILHEIRO: todo biplace tem um bot artilheiro que embarca com animação, o avião espera por ele e ele atira do banco de trás
const {T,step,click,key}=require('./run_real.js'); const errs=[]; console.error=(...a)=>errs.push(String(a[1]&&a[1].stack||a[0]).slice(0,300)); let ok=0,bad=0; const chk=(n,c,e)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(e!==undefined?' — '+e:'')); c?ok++:bad++; };
const L=T.LIVE; L.wantRole='biplace'; click('goD'); step(5);
const bi=L.role.map((r,i)=>r==='biplace'?i:-1).filter(i=>i>=0), cr=j=>L.host.map((h,i)=>h===j&&L.veh[i]==='gun'?i:-1).filter(i=>i>=0);
chk('4 biplaces, um artilheiro para cada',bi.length===4&&bi.every(j=>cr(j).length===1),JSON.stringify(bi.map(j=>[j,cr(j)])));
chk('continuam 10 por time',['A','D'].every(t=>T.planes.filter(p=>p.team===t).length===10));
const g=cr(0)[0]; if(T.R.phase!=='play'){ T.startRound(); } step(5); let saw=false; for(let i=0;i<60*14&&L.mode[g]!=='passageiro';i++){ step(1); if(L.brd&&L.brd[g]) saw=true; }
chk('seu artilheiro correu, subiu e sentou',saw&&L.mode[g]==='passageiro',L.mode[g]);
let n=0,early=0; const o={}; for(let i=0;i<60*70;i++){ step(1); for(const j of bi.slice(1)){ const p=T.planes[j]; if(L.mode[j]==='aviao'&&p.landState===null&&!o[j]){ o[j]=1; if(L.mode[cr(j)[0]]==='passageiro') n++; else early++; } } }
chk('os biplaces dos bots decolam com o artilheiro dentro',n>=2&&early===0,'com '+n+' sem '+early);
chk('sem erro',errs.length===0,errs[0]); console.log('OK '+ok+' · falhas '+bad); process.exit(bad?1:0);
