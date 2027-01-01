"""Tulis src/24-suara.js dari indeks rekaman yang sudah ada."""
import json,os
W='/home/claude/suara/';D=json.load(open(W+'daftar.json'));F=[k for k in D['B'] if os.path.exists(W+k+'_idx.json') and os.path.exists(f'/home/claude/iqpark/suara/{k}.mp3')]
L=[];ada=set()
for k in F:
    for t,p,d in json.load(open(W+k+'_idx.json')):L.append([k,t,p,d]);ada.add(t)
js="/* =====================================================================\n   SUARA PEMANDU — indeks rekaman (dibuat otomatis oleh alat/pasang.py, jangan diubah tangan)\n   berkas: [[kalimat, mulai detik, lama detik], …]. Berkas mp3 ada di folder suara/. Suara: elevenlabs.io\n   ===================================================================== */\nconst SUARA={\n"
for k in F:js+=f" {k}:[\n"+',\n'.join('  '+json.dumps([t,p,d],ensure_ascii=False,separators=(',',':')) for q,t,p,d in L if q==k)+'],\n'
js+="};\nconst SUM="+json.dumps({k:v for k,v in D['UM'].items()},ensure_ascii=False,separators=(',',':'))+",SLF="+json.dumps(D['LF'],ensure_ascii=False,separators=(',',':'))+";\n"
open('/home/claude/iqpark/src/24-suara.js','w').write(js);print(F,len(L),'kalimat')
