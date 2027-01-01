"""python3 potong.py <nama> <hasil.json>: unduh rekaman, cocokkan dengan naskah (pengenalan suara lokal), potong per kalimat di jeda, rapikan, gabung jadi satu mp3 + indeks."""
import sys,json,re,subprocess,os,numpy as np
import kata
k,f=sys.argv[1:3];W='/home/claude/suara/';D=json.load(open(W+'daftar.json'))['B'][k]
mp=W+k+'_asli.mp3'
if f!='-':subprocess.run(['curl','-s','-L','-f','-o',mp,json.load(open(f))['media'][0]['url']],check=True)
SR=24000;x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',mp,'-af','loudnorm=I=-16:TP=-1.5:LRA=7','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
R=kata.kalimat(mp,D);h=240
E=np.array([np.sqrt((x[j:j+h]**2).mean()) for j in range(0,len(x)-h+1,h)]);sil=E<.012
run=[];i=0
while i<len(sil):
    if sil[i]:
        j=i
        while j<len(sil) and sil[j]:j+=1
        run.append((i*h/SR,j*h/SR));i=j
    else:i+=1
# batas antarkalimat = jeda terpanjang di sekitar pergantian kalimat
B=[0]
for (s0,e0,_,_),(s1,e1,_,_) in zip(R,R[1:]):
    lo,hi=min(e0,s1)-.45,max(e0,s1)+.45;c=[(min(q,hi)-max(p,lo),(p+q)/2) for p,q in run if min(q,hi)-max(p,lo)>.08]
    assert c,('tak ada jeda',e0,s1);B.append(max(c)[1])
B.append(len(x)/SR);seg=[];out=[np.zeros(int(.1*SR),np.float32)];pos=.1;idx=[]
for (tampil,ucap),A,Z,r in zip(D,B,B[1:],R):
    y=x[int(A*SR):int(Z*SR)].copy();env=np.convolve(np.abs(y),np.ones(240)/240,'same');on=np.where(env>.012)[0]
    y=y[max(0,on[0]-int(.05*SR)):on[-1]+int(.11*SR)];fd=int(.012*SR);y[:fd]*=np.linspace(0,1,fd);y[-fd*3:]*=np.linspace(1,0,fd*3)
    d=len(y)/SR;idx.append([tampil,round(pos,3),round(d,3)]);out+=[y,np.zeros(int(.25*SR),np.float32)];pos+=d+int(.25*SR)/SR;seg.append((d,len(ucap)/d,tampil[:46]))
z=np.concatenate(out);os.makedirs('/home/claude/iqpark/suara',exist_ok=True);o=f'/home/claude/iqpark/suara/{k}.mp3'
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-metadata','comment=Suara: elevenlabs.io',o],input=z.tobytes(),check=True)
json.dump(idx,open(W+k+'_idx.json','w'),ensure_ascii=False)
for d,c,t in seg:print(f'{d:5.2f}s {c:4.1f} huruf/s {t}',' <<<' if not 8<c<22 else '')
print(len(seg),'kalimat',round(len(z)/SR,1),'detik',os.path.getsize(o)//1024,'KB')

# periksa ulang: tiap kalimat harus terdengar utuh di dalam potongannya sendiri
for (a,p,d),(s,e,m,h) in zip(idx,kata.kalimat(o,D)):
    if s<p-.2 or e>p+d+.2 or m<.9:print('CEK',round(m,2),round(s-p,2),round(e-p-d,2),h[:90])
