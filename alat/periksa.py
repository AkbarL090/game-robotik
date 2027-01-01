"""dengarkan tiap potongan satu per satu"""
import json,sys,subprocess,numpy as np,difflib
import kata
D=json.load(open('daftar.json'))['B']
kata.M=kata.WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
for k in sys.argv[1:]:
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'../iqpark/suara/{k}.mp3','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    for (a,u),(t,p,d) in zip(D[k],json.load(open(k+'_idx.json'))):
        s,_=kata.M.transcribe(y[int((p-.03)*16000):int((p+d+.03)*16000)],language='id',beam_size=3);h=' '.join(q.text.strip() for q in s)
        r=difflib.SequenceMatcher(None,kata.n(u),kata.n(h),autojunk=False).ratio()
        if r<.94:print(k,round(r,2),'\n  N:',u,'\n  D:',h)
print('beres')
