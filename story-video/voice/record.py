# Records every line: bright, youthful, expressive narrator (blend of two stock Kokoro voices + pitch lift).
import re,os,sys,numpy as np,parselmouth as pm
from parselmouth.praat import call
from kokoro_onnx import Kokoro
k=Kokoro('f.onnx','v.bin');V=.5*k.get_voice_style('am_fenrir')+.5*k.get_voice_style('am_adam');sr=24000
src=open('voice.py').read();L=dict(l.split('|') for l in re.search(r'L="""(.*?)"""',src,re.S)[1].split('\n'))
MED=float(os.environ.get('MED',185));calm={'sad':(170,1.2),'stop':(165,1.15),'watch':(172,1.25),'night':(168,1.15),'midnight':(172,1.25),'end':(168,1.2)}
parts={'grab':(['He yelled, grab my hand!','Three!','Two!','One!'],.26),'happy':(['I told Bob,',"I'm never going home!"],.12),'watch':(['He looked at his watch, and said,','Nobody told you?'],.2),'midnight':(['Up here,','it turns off at midnight!'],.2)}
excite={'town','float','siren','balloon','pizza','bill','letgo','rise','panic','reveal','wave','bob','safe','free','food'}
only=sys.argv[1:]
for i,t in L.items():
    if only and i not in only or(not only and os.path.exists(f'l2/{i}.npy')):continue
    ps,g=parts.get(i,([t[:-1]+'!' if i in excite else t],0));o=[];med,rg=calm.get(i,(MED,1.35))
    for p in ps:
        a,_=k.create(p,voice=V,speed=1.1,lang='en-us');s=pm.Sound(a.astype(float),sr);f=s.to_pitch(None,70,400).selected_array['frequency']
        a=call(s,'Change gender',70,400,1.09,med,rg,1.0).values[0];e=np.where(np.abs(a)>.012)[0];a=a[max(0,e[0]-200):e[-1]+700]
        a=a/np.sqrt(np.mean(a**2))*.11;o+=[a,np.zeros(int(g*sr))]
    np.save(f'l2/{i}.npy',np.concatenate(o[:-1]).astype('float32'));print(i,flush=True)
