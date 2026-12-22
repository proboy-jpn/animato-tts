import os,json,re,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
L="""town|In my town, gravity turns off every single day at noon.
float|For exactly sixty seconds, everything floats.
siren|So when the siren rings, everybody grabs onto something.
balloon|Moms walk their kids like balloons.
pizza|And the pizza guy delivers straight to your window.
sad|But yesterday, I made the biggest mistake of my life.
bill|I was counting my last five dollars, when the siren rang.
letgo|My money flew away, so I let go of the pole to catch it.
rise|And I went up. Past the roofs. Past the birds.
panic|I only had ten seconds before gravity came back.
reveal|But then I saw it. A secret town, hiding on top of the clouds.
wave|And it was full of everyone who ever let go.
bob|Even my neighbor Bob, who went missing three years ago.
grab|He yelled, grab my hand! Three. Two. One.
safe|Gravity came back, and I was safe.
free|Up here, nobody works, and nobody pays rent.
food|Every day at noon, free pizza floats right up to you.
happy|I told Bob, I'm never going home!
stop|But Bob stopped smiling.
watch|He looked at his watch, and said, nobody told you?
night|Down there, gravity turns off at noon.
midnight|Up here, it turns off at midnight.
end|And it was eleven fifty nine."""
k=Kokoro('k.onnx','v.bin');out=[];t=.05;tl=[];sr=24000
for ln in L.split('\n'):
    i,s=ln.split('|');a,sr=(np.load('l/'+i+'.npy'),24000) if os.path.exists('l/'+i+'.npy') else k.create(s,voice='am_puck',speed=1.0,lang='en-us');np.save('l/'+i+'.npy',a)
    e=np.where(np.abs(a)>.012)[0];a=a[max(0,e[0]-300):e[-1]+900]
    ws=s.split();raw=[]
    for w in ws:
        p=k.tokenizer.phonemize(re.sub(r"[^\w']",'',w),'en-us');raw.append(max(1.6,len(p.replace('ˈ','').replace('ˌ','')))+.5)
    # snap sentence/comma pauses: measure silences and give them to punctuated words
    d=len(a)/sr;hop=240;env=np.array([np.abs(a[j:j+hop]).max() for j in range(0,len(a)-hop,hop)]);q=env<.03;sil=[];st=None
    for j,b in enumerate(q):
        if b and st is None:st=j
        if not b and st is not None:
            if j-st>=4:sil.append((st*.01,j*.01))
            st=None
    pun=[n for n,w in enumerate(ws[:-1]) if w[-1] in ',.!?']
    anchors=[(0,0.,0.)]
    if len(sil)<len(pun):pun=[n for n in pun if ws[n][-1]!=',']
    if len(sil)>len(pun):sil=sorted(sorted(sil,key=lambda x:x[0]-x[1])[:len(pun)])
    if len(sil)==len(pun):anchors+=[(n+1,x,y) for n,(x,y) in zip(pun,sil)]
    anchors.append((len(ws),d,d));wt=[]
    for (n0,_,b0),(n1,e1,_) in zip(anchors,anchors[1:]):
        tot=sum(raw[n0:n1]);c=b0
        for n in range(n0,n1):
            z=c+(e1-b0)*raw[n]/tot;wt.append([re.sub(r'[,.]','',ws[n]),round(t+c,3),round(t+z,3)]);c=z
    gap={'end':0,'pizza':.18,'panic':.12,'grab':.3,'happy':.25,'stop':.35,'watch':.3,'night':.15,'midnight':.45}.get(i,.16)
    print(i,len(pun),[(round(x,2),round(y,2)) for x,y in sil],round(d,2)) if len(sil)!=len(pun) else 0;tl.append(dict(id=i,start=round(t,3),end=round(t+d,3),anch=len(sil)==len(pun),words=wt));out+=[a,np.zeros(int(gap*sr))];t+=d+gap
tail=3.4;T=t+tail
x=np.concatenate([np.zeros(int(.05*sr))]+out+[np.zeros(int(tail*sr))]);sf.write('vo.wav',x/np.abs(x).max()*.9,sr)
for a,b in zip(tl,tl[1:]):a['cut']=round(b['start']-.04,3)
tl[-1]['cut']=round(T,3);json.dump(dict(total=T,shots=tl),open('tl.json','w'))
print(T,[(s['id'],s['start'],s['anch']) for s in tl])
