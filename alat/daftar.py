"""Susun daftar kalimat pemandu yang direkam. Jalankan: python3 daftar.py -> daftar.json + teks tiap rekaman."""
import re,json,os
S='/home/claude/iqpark/src/'
rd=lambda f:open(S+f+'.js').read()
def sw(f):
    t=rd(f);return [m[2] for m in re.finditer(r"\b(say|win)\s*:\s*'((?:[^'\\]|\\.)*)'",t)]
UM={'halo':'Halo! Selamat datang di IQ Robotik Park. Ayo pilih gedungnya!','lagi':'Halo lagi! Ayo lanjut bermain.','nama':'Siapa namamu? Tulis di sini, ya.','sert':'Selamat! Kamu mendapat sertifikat!','nyala':'Suara pemandu menyala.',
 'h1':'Hebat! Benar sekali!','h2':'Tepat! Ayo lanjutkan.','h3':'Yes, betul!','h4':'Bagus sekali!','h5':'Wah, pintar!',
 'w1':'Belum tepat. Ayo coba lagi!','w2':'Hampir benar. Baca petunjuknya, ya.','w3':'Ups! Coba sekali lagi.','w4':'Tidak apa-apa. Kamu pasti bisa!','w5':'Coba perhatikan lagi baik-baik.',
 'p1':'Hmm, coba kita lihat.','t1':'Coba jawab pertanyaan ini.'}
LF={'build':'Rakit robotmu dulu. Pasang semua bagiannya di tempat yang tepat.','cal':'Sekarang kalibrasi. Geser robot melewati garis dan lantai, supaya sensornya bisa membedakan.','prog':'Isi aturan setiap sensor, lalu jalankan robotmu.'}
L12=sw('71-kota')+['Pilih dulu baloknya di bawah, lalu ketuk bayangannya.','Balok di bawahnya belum ada. Pasang dari bawah dulu supaya tidak jatuh.','Bagus! Sekarang susun kartu untuk mengantar robot ke rumah.']+sw('40-lab')+['Korsleting! Arus mengalir lewat kabel saja tanpa melewati lampu atau resistor. Baterai jadi panas. Lepas kabel pintasnya.','LED-nya tidak menyala. LED hanya mau dilewati arus satu arah: kaki panjang (+) menghadap ke + baterai. Ketuk LED, lalu Balik.']
T=open('/home/claude/suara/tambahan.txt').read().strip().split('\n')
L6=[x for x in re.findall(r"say:'([^']*)'",rd('73a-cerdas').split('const R6')[0]) if x not in LF.values()]+['Semua materi Level 6 selesai. Hebat!']
B={'umum':list(UM.values())+list(LF.values()),'lv12':L12,'lv3':sw('73-lampu'),'lv4':sw('50-logic'),'lv5':sw('72-drone'),'lanjut':T,'lv6':L6}
def ucap(s):
    s=s.replace('HIGH menyala, LOW padam','high menyala, low padam')
    s=s.replace('−.','minus.').replace('+ baterai','kutub plus baterai').replace('(+) ','').replace('ke −','ke minus').replace(':',',').replace('mA','miliampere').replace('polaM','pola m').replace('polaT','pola t').replace('lamaH','lama h').replace('mBlock','em blok').replace('…','.').replace('NodeMCU','Node M C U').replace('Running','ranning').replace('pingmu','ping-mu').replace('HP','ha pe').replace('OFF','off').replace('pinMode','pin mode')
    s=s.replace('ke + ','ke ').replace('dari kutub','dari kutub')
    return re.sub(r'\b([A-Z]{4,})\b',lambda m:m[1].lower() if m[1] not in('DPDT',) else m[1],s)
if __name__=='__main__':
    O={};n=0
    for k,a in B.items():
        u=[];[u.append(x) for x in a if x not in u];O[k]=[[x,ucap(x)] for x in u];t='[cheerful] '+'\n\n'.join(y for _,y in O[k]);open(f'/home/claude/suara/{k}.txt','w').write(t);n+=len(t);print(k,len(u),len(t))
    json.dump({'B':O,'UM':UM,'LF':LF},open('/home/claude/suara/daftar.json','w'),ensure_ascii=False,indent=0);print('JUMLAH',n)
