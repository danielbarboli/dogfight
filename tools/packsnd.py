# empacota assets/snd/*.mp3 em src/src_smpd.js (base64) — rode depois de trocar algum som
import base64,glob,json,os
D=os.path.dirname(os.path.abspath(__file__))+'/../'
d={os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(D+'assets/snd/*.mp3'))}
L=json.load(open(D+'assets/snd/loops.json'))
open(D+'src/src_smpd.js','w').write('/* sons gravados (gerados no ElevenLabs), em base64 — arquivo gerado por tools/packsnd.py */\nconst SMPL='+json.dumps(L)+';\nconst SMPD='+json.dumps(d,separators=(',',':'))+';\n')
print(len(d),sum(len(v) for v in d.values()))
