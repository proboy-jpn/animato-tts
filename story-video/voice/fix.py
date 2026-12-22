import numpy as np
from kokoro_onnx import Kokoro
k=Kokoro('k.onnx','v.bin')
for i,ps,g in [('grab',['He yelled, grab my hand!','Three!','Two!','One!'],.3),('happy',['I told Bob,',"I'm never going home!"],.16),('watch',['He looked at his watch,','and said,','nobody told you?'],.18),('midnight',['Up here,','it turns off at midnight.'],.2)]:
    o=[]
    for p in ps:
        a,_=k.create(p,voice='am_puck',speed=1.0,lang='en-us');e=np.where(np.abs(a)>.012)[0];o+=[a[max(0,e[0]-200):e[-1]+500],np.zeros(int(g*24000))]
    np.save('l/'+i+'.npy',np.concatenate(o[:-1]).astype('float32'))
