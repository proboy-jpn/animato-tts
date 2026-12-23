# Silences the small hiss the voice sometimes leaves after a line has ended. Lengths stay the same.
import numpy as np,soundfile as sf
sr=24000;o=[np.zeros(int(.04*sr))];n=240
for l in open('lines.txt').read().strip().split('\n'):
    p=l.split('|');a=np.load(f'l2/{p[0]}.npy').astype(float);e=np.array([20*np.log10(np.sqrt(np.mean(a[k:k+n]**2))+1e-6) for k in range(0,len(a)-n,n)]);N=len(e)
    q=[k for k in range(max(0,N-32),N-4) if e[k:k+4].max()<e.max()-32]
    if p[0]=='siren' and q and e[q[0]:].max()>e.max()-40:
        c=(q[0]+1)*n;a[c:]=0;a[c-480:c]*=np.linspace(1,0,480);np.save(f'l2/{p[0]}.npy',a.astype('float32'));print(p[0],'cleaned last %d ms'%((len(a)-c)/24))
    f={'mirror2':.1,'plus':.2}.get(p[0])
    if f:m=int(f*sr);a[-m:]=0;a[-m-480:-m]*=np.linspace(1,0,480)
    o+=[a,np.zeros(int(float(p[5])*sr))]
x=np.concatenate(o+[np.zeros(4*sr)]);sf.write('vo_raw.wav',x/np.abs(x).max()*.95,sr);print(len(x)/sr)
