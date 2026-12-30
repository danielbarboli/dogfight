// RESPOSTA DO TIRO: quatro sinais (corpo, colete, cabeça, eliminação) e a tela de morte com arma, distância e dano trocado
const {T,step,key,els}=require('./run_real.js'); const er=[]; console.error=(...a)=>er.push(String(a[0])+' '+String(a[1]&&a[1].stack||a[1]||'').slice(0,400));
let ok=0,bad=0; const chk=(n,c,x)=>{ console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined?' — '+x:'')); c?ok++:bad++; };
T.LIVE.forceAuto=false; T.LIVE.auto=false; T.newMatch('A'); step(5); T.startRound(); step(20);
const me=T.fighters[0]; me.isPlayer=true; me.botCtl=false;
const al=T.fighters.find(f=>f!==me&&f.alive&&f.team!==me.team);
chk('tem inimigo vivo para testar',!!al);
const parte=(nome)=>al.P&&al.P[nome]?al.P[nome]:{name:nome,hp:999,alive:true,obj:al.g};
const bate=(nome,d)=>{ al.hit(parte(nome),d,me,al.pos.clone()); return T.RESP.k; };

// ---- quatro sinais
al.items=al.items||{}; al.items.armor=true; al.hp=100;
chk('tronco com colete acusa colete',bate('torso',20)==='vest',T.RESP.k);
al.items.armor=false; al.hp=100;
chk('tronco sem colete acusa corpo',bate('torso',20)==='body',T.RESP.k);
al.hp=100; chk('cabeça acusa cabeça',bate('head',10)==='head',T.RESP.k);
al.hp=6; const kk=bate('torso',40);
chk('derrubar acusa eliminação',kk==='kill'&&!al.alive,kk+' vivo='+al.alive);
chk('o sinal apaga sozinho',(T.RESP.t>0)&&(step(40),T.RESP.t<=0),'t='+T.RESP.t.toFixed(2));

// ---- a conta do dano
chk('soma o dano que eu dei',T.RESP.dado>=40,Math.round(T.RESP.dado));
chk('guarda o dano por alvo',Math.round(T.RESP.alvo.get(al)||0)===Math.round(T.RESP.dado),Math.round(T.RESP.alvo.get(al)||0));
const lev0=T.RESP.levado; me.hp=100; me.hit(me.P&&me.P.torso?me.P.torso:{name:'torso',hp:999,alive:true,obj:me.g},30,al,me.pos.clone());
chk('soma o dano que eu levei',T.RESP.levado>lev0,Math.round(T.RESP.levado));
const dd=T.RESP.dado; const civ=T.civs&&T.civs.find(c=>c.alive);
if(civ){ civ.hit(civ.P&&civ.P.torso?civ.P.torso:{name:'torso',hp:999,alive:true,obj:civ.g},10,me,civ.pos.clone());
  chk('civil não entra na conta de combate',Math.round(T.RESP.dado)===Math.round(dd),Math.round(T.RESP.dado)); }
else chk('civil não entra na conta de combate',true,'sem civil na cena');

// ---- a tela de morte
T.RESP.alvo.set(al,77); T.RESP.levado=123;
al.alive=true; al.name=al.name||'inimigo'; al.weapon='fuzil'; al.pos.set(me.pos.x+40,me.pos.y,me.pos.z);
me.lastAtt=al; T.setMode(0,'morto',{pos:me.pos.clone()}); step(2);
const txt=String((els['alert']&&els['alert'].innerHTML)||'');
chk('tela de morte diz quem foi',/inimigo|vermelho|azul|[A-Z]/.test(txt)&&txt.includes('VOCÊ MORREU'),txt.slice(0,40));
chk('tela de morte diz a arma',txt.includes('FUZIL'),txt.replace(/<[^>]*>/g,' ').slice(0,110));
chk('tela de morte diz a distância',/\b(39|40|41) m\b/.test(txt),(txt.match(/\d+ m/)||[''])[0]);
chk('tela de morte diz o lado',/pela (frente|direita|esquerda|costas)|pelas costas/.test(txt),(txt.match(/pel[ao]s? \w+/)||[''])[0]);
chk('tela de morte diz o dano trocado',txt.includes('77')&&txt.includes('123'),(txt.match(/você tirou[^<]*/)||[''])[0]);

// ---- rodada nova zera a conta
T.startRound(); step(3);
chk('rodada nova zera a conta',T.RESP.dado===0&&T.RESP.levado===0&&T.RESP.alvo.size===0);
console.log('OK '+ok+' · falhas '+bad+' · erros '+er.length, er.slice(0,2));
process.exit(bad||er.length?1:0);
