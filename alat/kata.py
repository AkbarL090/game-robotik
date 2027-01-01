"""Cocokkan naskah dengan pengenalan suara: waktu tiap kalimat + kemiripan ucapan."""
import numpy as np,re,subprocess,difflib
from faster_whisper import WhisperModel
M=None
n=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
def kalimat(mp,D):
    """-> [(mulai,akhir,kemiripan,terdengar)] per kalimat"""
    global M
    if M is None:M=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',mp,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
    s,_=M.transcribe(y,language='id',word_timestamps=True,condition_on_previous_text=False,beam_size=5,initial_prompt='Robot, Arduino, LED, breadboard, drone, propeller, saklar DPDT, sensor ping, driver motor, resistor.')
    W=[w for q in s for w in q.words if n(w.word)]
    H='';ow=[]
    for i,w in enumerate(W):
        t=n(w.word);H+=t;ow+=[i]*len(t)
    T='';ot=[]
    for k,(a,u) in enumerate(D):t=n(u);T+=t;ot+=[k]*len(t)
    hit=[{} for _ in D];cnt=[0]*len(D)
    for a,b,l in difflib.SequenceMatcher(None,T,H,autojunk=False).get_matching_blocks():
        for j in range(l):
            k=ot[a+j];i=ow[b+j];hit[k][i]=hit[k].get(i,0)+1;cnt[k]+=1
    R=[]
    for k,(a,u) in enumerate(D):
        g=[i for i,c in hit[k].items() if c>=min(2,len(n(W[i].word)))]
        R.append((W[min(g)].start,W[max(g)].end,cnt[k]/len(n(u)),' '.join(W[i].word.strip() for i in range(min(g),max(g)+1))))
    return R
