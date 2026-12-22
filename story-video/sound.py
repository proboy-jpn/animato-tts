import json,numpy as np,soundfile as sf
from numpy import pi
sr=44100;TL=json.load(open('voice/tl.json'));N=int(TL['total']*sr)+1;rng=np.random.default_rng(3)
S={s['id']:s for s in TL['shots']};cut=[0]+[s['cut'] for s in TL['shots']];st={s['id']:cut[i] for i,s in enumerate(TL['shots'])}
w=lambda i,n:S[i]['words'][n][1]
fx=np.zeros((N,2));mu=np.zeros((N,2))
def add(b,x,t,g=1,p=0):
    i=int(t*sr)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*(1-max(0,p));b[i:i+len(x),1]+=x*g*(1+min(0,p))
T=lambda d:np.arange(int(d*sr))/sr
def lp(x,f):  # fft filter
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(X/(1+(q/f)**4),len(x))
def bp(x,a,b):return lp(x,b)-lp(x,a)
noise=lambda d:rng.standard_normal(int(d*sr))
def pluck(f,d=.5):t=T(d);return (np.sin(2*pi*f*t)+.45*np.sin(2*pi*2*f*t)*np.exp(-t*9)+.25*np.sin(2*pi*4*f*t)*np.exp(-t*22))*np.exp(-t*7)*np.minimum(1,t*400)
def bass(f,d=.35):t=T(d);return np.tanh(1.6*np.sin(2*pi*f*t))*np.exp(-t*5)*np.minimum(1,t*200)
def pad(fs,d,br=1200):
    t=T(d);x=sum(np.sin(2*pi*f*(1+q)*t+rng.random()*6)+.4*np.sin(4*pi*f*(1+q)*t) for f in fs for q in(-.003,0,.0035));return lp(x,br)/len(fs)/3*np.minimum(1,t/.35)*np.minimum(1,(d-t)/.45)
def whoosh(d=.4,a=300,b=5000):t=T(d);return bp(noise(d),a,b)*np.sin(pi*t/d)**2.2
def kick():t=T(.28);return np.sin(2*pi*(48*t+9*(1-np.exp(-t*28))))*np.exp(-t*13)
hat=lambda:(lambda t:(lambda n:n-lp(n,6500))(noise(.06))*np.exp(-t*75))(T(.06))
def snap():t=T(.15);return bp(noise(.15),900,4200)*np.exp(-t*32)
def boom(d=2.2):t=T(d);return np.sin(2*pi*(34*t+14*(1-np.exp(-t*7))))*np.exp(-t*2.2)+lp(noise(d),260)*np.exp(-t*4)*1.5
def pop():t=T(.09);return np.sin(2*pi*(380*t+3800*t*t))*np.exp(-t*30)
m=lambda n:440*2**((n-69)/12)
def alarm(d):t=T(d);f=690+230*np.sin(2*pi*1.5*t-pi/2);return np.tanh(2*np.sin(2*pi*np.cumsum(f)/sr))*np.minimum(1,t*12)*np.minimum(1,(d-t)*8)
# music: section(start,end,chords,mode)
bpm=112;b=60/bpm
def groove(a,e,ch,drum=True,g=1):
    t=a;k=0
    while t<e-.05:
        c=ch[(k//8)%len(ch)];z=k%8
        if z in(0,3,6):add(mu,bass(m(c[0]-24)),t,.34*g)
        n=c[[0,2,1,2,0,2,1,2][z]]+(12 if z in(3,7) else 0);add(mu,pluck(m(n+12)),t,.17*g,.35*(-1)**k)
        if drum:
            if z in(0,4):add(mu,kick(),t,.5*g)
            if z in(2,6):add(mu,snap(),t,.5*g)
            add(mu,hat(),t,.1*g*(1.6 if z%2 else 1))
        t+=b/2;k+=1
def pads(a,e,ch,step,g=.3,br=1200):
    t=a;k=0
    while t<e-.05:d=min(step,e-t)+.4;add(mu,pad([m(n) for n in ch[k%len(ch)]],d,br),t,g);t+=step;k+=1
happy=[(60,64,67),(57,60,64),(65,69,72),(67,71,74)];tense=[(57,60,64),(53,57,60),(50,53,57),(52,56,59)];dream=[(65,69,76),(67,71,74),(64,67,74),(69,72,76)]
groove(0,st['sad'],happy);pads(0,st['sad'],happy,b*4,.16)
pads(st['sad'],st['bill'],[(57,60,64)],4,.34,900);groove(st['bill'],w('bill',8),happy,False,.7)
groove(w('bill',8),st['reveal'],tense);pads(w('bill',8),st['reveal'],tense,b*4,.26,1500)
for i in range(60):
    t=w('bill',8)+i*b/2
    if t<st['reveal']-.1:add(mu,pluck(m(81 if i%2 else 80),.2),t,.06)
pads(st['reveal'],st['grab'],dream,2.2,.42,2200);groove(st['reveal']+1.2,st['grab'],dream,False,.55)
pads(st['grab'],st['safe'],[(57,60,64,68)],4,.3,1500)
for i in range(int((st['safe']-st['grab'])/(b/2))):add(mu,kick(),st['grab']+i*b/2,.4)
groove(st['safe'],w('happy',6)+.5,happy);pads(st['safe'],w('happy',6)+.5,happy,b*4,.2)
# after "stopped smiling": music gone, drone + clock
a=st['stop'];pads(a,N/sr,[(33,40,45)],N/sr-a,.5,500);pads(st['night'],N/sr,[(56,57,63)],N/sr-st['night'],.13,1800)
z=st['end'];Z=w('end',4)+.95;t=a+.3;k=0
while t<Z-.1:
    x=T(.05);add(fx,np.sin(2*pi*(2100 if k%2 else 1700)*x)*np.exp(-x*110),t,.3,.2*(-1)**k);t+=.5;k+=1
# fx
for i,c in enumerate(cut[1:-1]):add(fx,whoosh(.32),c-.17,.32,.4*(-1)**i)
add(fx,boom(1.2),st['stop']+.02,.55)
g0=w('town',3);t=T(1.3);add(fx,np.sin(2*pi*(180*t+260*t*t))*np.sin(pi*t/1.3)**2,g0-.1,.2);add(fx,whoosh(1.3,200,1800),g0,.5)
for i in range(5):add(fx,pop(),st['float']+.3+i*.4,.22,.5*(-1)**i)
add(fx,alarm(2.6),st['siren']+.15,.075,-.3);x=w('bill',8);add(fx,alarm(st['rise']-x),x,.07,-.3)
for i in range(3):add(fx,pop(),st['balloon']+.25+i*.45,.25)
x=T(.7);add(fx,sum(np.sin(2*pi*f*x) for f in(1318,1760,2637))*np.exp(-x*6),st['pizza']+.55,.09)
for i in range(6):add(fx,whoosh(.09,2500,9000),st['letgo']+.05+i*.13,.3)
d=st['reveal']-w('letgo',7);x=T(d);add(fx,bp(noise(d),250,1500)*np.minimum(1,x/1.2)*np.minimum(1,(d-x)*4)*(1+.3*np.sin(x*5)),w('letgo',7),.5)
d=st['reveal']-st['panic']
for i in range(5):x=T(.12);add(fx,np.sin(2*pi*(900+i*70)*x)*np.exp(-x*22),st['panic']+i*d/5,.3)
x=w('reveal',5)
for i,n in enumerate((72,76,79,84,88,91)):add(fx,pluck(m(n+12),1.2),x+i*.07,.13,.3*(-1)**i)
for n in(5,6,7):x=T(.2);add(fx,np.sin(2*pi*(880 if n<7 else 1320)*x)*np.exp(-x*14),w('grab',n),.3)
add(fx,boom(.9),w('grab',7)+.15,.8);add(fx,snap(),w('grab',7)+.15,1)
for i in range(9):add(fx,snap(),st['safe']+.2+i*.17,.28,.3)
for i in range(6):add(fx,pop(),st['food']+.3+i*.4,.22,.4*(-1)**i)
x=T(Z-z+.0);add(fx,bp(noise(len(x)/sr),300,3500)[:len(x)]*(x/x[-1])**3,z,.7)
for i in range(3):x=T(.16);add(fx,np.sin(2*pi*1760*x)*np.exp(-x*14),Z-.42+i*.14,.3)
add(fx,boom(2.6),Z,1.1);d=N/sr-Z;x=T(d);add(fx,bp(noise(d),200,1300)*np.minimum(1,x*3),Z,.55);add(fx,np.sin(2*pi*(110*x+60*x*x)),Z,.1)
v,vs=sf.read('voice/vo.wav');v=np.interp(np.arange(N)/sr,np.arange(len(v))/vs,v);
env=np.convolve(np.abs(v)[::100],np.ones(90)/90,'same');env=np.interp(np.arange(N),np.arange(len(env))*100,env);duck=1-.5*np.clip(env/.06,0,1)
mix=mu*duck[:,None]*.24+fx*(1-.35*np.clip(env/.06,0,1))[:,None]*.34
fade=np.minimum(1,(N-np.arange(N))/sr/.25);mix=(mix+np.stack([v,v],1)*1.0)*fade[:,None];mix=np.tanh(mix*1.05);sf.write('mix.wav',mix,sr)
r=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);print('voice',r(v),'bed',r(mix-np.stack([v,v],1)),'peak',abs(mix).max())
