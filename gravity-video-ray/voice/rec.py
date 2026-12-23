# Voice 3, expressive version: whole sentences, up when happy, low and slow when sad or scary.
import sys,numpy as np,parselmouth as pm
from parselmouth.praat import call
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
k=Kokoro('f.onnx','v.bin');g=k.get_voice_style;v=.4*g('am_puck')+.3*g('am_fenrir')+.3*g('am_eric');sr=24000
hi=.25*g('am_puck')+.3*g('am_fenrir')+.45*g('am_eric')   # male voices only; livelier mix for happy lines
BASE=146;n,m=int(sys.argv[1]),int(sys.argv[2])
for l in open('lines.txt').read().split('\n')[n::m]:
    if not l:continue
    i,t,st,sp,db,gap,rg=l.split('|');happy=float(st)>=2.5
    if len(sys.argv)>3 and not happy:continue
    bits=[]
    for q in t.split('~'):   # ~ marks a held pause, e.g. a countdown
        y,_=k.create(q.strip(),voice=hi if happy else v,speed=float(sp)/1.02,lang='en-us');e=np.where(np.abs(y)>.012)[0];bits+=[y[max(0,e[0]-200):e[-1]+700],np.zeros(int(sr*.24))]
    a=np.concatenate(bits[:-1])
    a=resample_poly(a.astype(float),100,102)          # clean lift of pitch and brightness together, no artefacts
    s=pm.Sound(a,sr);p=s.to_pitch(None,75,450).selected_array['frequency'];f=np.median(p[p>0]);want=BASE*2**(float(st)/12);d=12*np.log2(want/f)
    want=f*2**(np.clip(d,-2,5)/12);a=call(s,'Change gender',75,450,1.0,want,float(rg),1.0).values[0]
    e=np.where(np.abs(a)>.012)[0];a=a[max(0,e[0]-200):e[-1]+900];a[:150]*=np.linspace(0,1,150);a[-600:]*=np.linspace(1,0,600)
    np.save(f'l2/{i}.npy',(a/np.sqrt(np.mean(a**2))*.09*10**(float(db)/20)).astype('float32'));print(i,'own %d -> %d (asked %.1f st)'%(f,want,d),flush=True)
