# Aligns the script to the recorded lines with speech recognition; writes vo.wav and tl.json.
import re,sys,json,difflib,numpy as np,soundfile as sf,sherpa_onnx as so
from scipy.signal import resample_poly
P=sys.argv[1];r=so.OfflineRecognizer.from_transducer(encoder=P+'/encoder.int8.onnx',decoder=P+'/decoder.int8.onnx',joiner=P+'/joiner.int8.onnx',tokens=P+'/tokens.txt',num_threads=4,model_type='nemo_transducer')
src=open('voice.py').read();L=[l.split('|') for l in re.search(r'L="""(.*?)"""',src,re.S)[1].split('\n')];sr=24000
n=lambda w:re.sub(r'[^a-z0-9]','',w.lower());t=.05;out=[np.zeros(int(.05*sr))];tl=[];cost=0
for i,s in L:
    a=np.load(f'l2/{i}.npy');d=len(a)/sr;x=np.concatenate([np.zeros(4800),resample_poly(a,2,3),np.zeros(8000)]).astype('float32')
    q=r.create_stream();q.accept_waveform(16000,x);r.decode_stream(q);A=[]
    for tok,ts in zip(q.result.tokens,q.result.timestamps):
        if tok.startswith(' ') or tok.startswith('▁') or not A:A.append([tok.strip(' ▁'),ts-.3])
        else:A[-1][0]+=tok
    A=[w for w in A if n(w[0])];ws=s.split();st=[None]*len(ws)
    for op in difflib.SequenceMatcher(None,[n(w) for w in ws],[n(w[0]) for w in A]).get_matching_blocks():
        for j in range(op.size):st[op.a+j]=max(0,A[op.b+j][1])
    miss=[ws[j] for j in range(len(ws)) if st[j] is None];st[0]=0.
    for j in range(len(ws)):
        if st[j] is None:
            e=next((m for m in range(j,len(ws)) if st[m] is not None),None);hi=st[e] if e else d;st[j]=st[j-1]+(hi-st[j-1])/((e or len(ws))-j+1)
    for j in range(1,len(ws)):st[j]=max(st[j],st[j-1]+.06)
    e=st[1:]+[d];gap={'end':0,'pizza':.22,'panic':.14,'grab':.3,'happy':.25,'stop':.4,'watch':.3,'night':.15,'midnight':.45}.get(i,.14)
    tl.append(dict(id=i,start=round(t,3),end=round(t+d,3),words=[[re.sub(r'[,.!]','',w),round(t+b,3),round(t+c,3)] for w,b,c in zip(ws,st,e)]))
    print(i,round(d,2),'heard:',q.result.text,'| missed:',miss);out+=[a,np.zeros(int(gap*sr))];t+=d+gap
T=t+3.4
for a,b in zip(tl,tl[1:]):a['cut']=round(b['start']-.04,3)
tl[-1]['cut']=round(T,3);x=np.concatenate(out+[np.zeros(int(3.4*sr))]);sf.write('vo_raw.wav',x/np.abs(x).max()*.95,sr);json.dump(dict(total=T,shots=tl),open('tl.json','w'));print(T)
