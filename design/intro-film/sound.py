# Mixes the sound. python3 sound.py [hush|crackle|swell] [circle|window] out.mp3
# Everything after the clouds is timed in story time and put in place by CLOCK, read from site/film.js, so picture and sound can't drift apart.
import numpy as np,subprocess,wave,re,json,sys
import space_music as SP
MUSIC='/mnt/project-files/art-direction/music/storybook-life.mp3'   # the stand-in music; the real one comes from the composer
WIDE,END,OUT=(sys.argv[1:]+['swell','circle','st.mp3'][len(sys.argv)-1:])[:3]
FJ=open('site/film.js').read();CLOCK=json.loads(re.search(r'const CLOCK = (\[\[.*?\]\]);',FJ)[1]);ENDS={k:float(re.search(k+r': \{[^}]*len: ([\d.]+)',FJ)[1]) for k in('circle','window')};LEN=ENDS[END]
if END=='window': CLOCK.append([LEN,36])
def at(t): return float(np.interp(t,[c[1] for c in CLOCK],[c[0] for c in CLOCK]))   # story time to film time
R=44100;T=LEN+2;N=int(R*T)
def load(ss,d):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',MUSIC,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).copy()
mix=np.zeros((N,2));rng=np.random.default_rng(3)
def env(n,pts): return np.interp(np.arange(n)/R,[p[0] for p in pts],[p[1] for p in pts])
def put(x,t,g=1,pan=0):   # t in film time
    i=int(t*R);x=x[:max(0,N-i)]
    if x.ndim==2: mix[i:i+len(x)]+=x*g;return
    l=np.cos((pan+1)*np.pi/4)*1.414;r=np.sin((pan+1)*np.pi/4)*1.414;mix[i:i+len(x)]+=np.stack([x*l,x*r],1)*g
def add(x,t,g=1,pan=0): put(x,at(t),g,pan)   # t in story time
def band(n,lo,hi):
    f=np.fft.rfft(rng.standard_normal(n));q=np.fft.rfftfreq(n,1/R);f*=np.exp(-((np.log(np.maximum(q,1))-np.log((lo*hi)**.5))/np.log(hi/lo)*2)**2);x=np.fft.irfft(f,n);return x/np.abs(x).max()
# ---- the homely tune: first heard faintly through the clouds, at home in the kitchen, cut dead by Billy
IN=14.6;CUT=at(23.06);m=load(0,CUT-IN+.1);n=len(m);k=lambda t:at(t)-IN;m*=env(n,[(0,0),(1.2,.12),(3.5,.5),(k(7),.7),(k(11.6),.75),(k(12.6),1.15),(k(17.5),1.1),(k(19),.6),(k(22.98),.6),(k(23.08),0)])[:,None];put(m,IN)
# the closing bars, while the steam becomes PIE
B=(at(26.2) if END=='circle' else LEN-9.3);m=load(33.91,14);n=len(m);m*=env(n,[(0,0),(.05,1.05),(7,1.05),(9,.5),(10.2,0)] if END=='circle' else [(0,0),(.05,1.2),(7,1.15),(11,.8)])[:,None];put(m,B)
g0=at(23.75);put(SP.gather(B-g0+1.2,B-g0),g0,.9)   # a soft held chord grows with the steam and hands over to the tune
# ---- space
def crackle(t0,t1,loud,seed):   # old radio, dust and distance: sparse pops over a breath of static
    n=int((t1-t0)*R);x=band(n,900,5200)*.10*(1+.6*np.sin(np.arange(n)/R*1.7)*np.sin(np.arange(n)/R*.63));g=np.random.default_rng(seed)
    for _ in range(int((t1-t0)*13)):
        i=int(g.random()*n);d=int(R*(.002+.012*g.random()**3));j=min(n-i,d*4);x[i:i+j]+=g.standard_normal(j)*np.exp(-np.arange(j)/d)*(.12+.75*g.random()**4)
    x=np.convolve(x,np.ones(5)/5,'same');out=np.stack([x,np.roll(x,int(R*.011))*.85],1)
    return out*loud
def whistler(d,f0,f1): n=int(R*d);u=np.arange(n)/n;return np.sin(2*np.pi*np.cumsum(f1*(f0/f1)**((1-u)**2))/R)*np.sin(np.pi*u)**2
def hum(d): n=int(R*d);t=np.arange(n)/R;return (np.sin(2*np.pi*36.7*t)+.6*np.sin(2*np.pi*55*t+np.sin(t*.7))+.25*np.sin(2*np.pi*73.4*t))*(.8+.2*np.sin(t*.9))
CR={'hush':0,'crackle':1,'swell':.42}[WIDE]
x=hum(16);put(x*env(len(x),[(0,0),(2,.5),(10,1),(14,.6),(16,0)]),0,.05 if WIDE!='hush' else .035)
if CR:
    x=crackle(0,15.5,.34*CR,5);put(x*env(len(x),[(0,.0),(1,1),(3.6,1),(6,.75),(11,.5),(15.4,0)])[:,None],0)
    for t,d,a,b,p in((1.9,1.4,2600,500,-.5),(5.2,1.7,1900,320,.6),(8.6,1.2,3000,700,-.2)): put(whistler(d,a,b),t,.022*CR,p)
if WIDE=='swell': put(SP.opening(),0,1.0)
w=int(R*4.4);put(band(w,160,1100)*env(w,[(0,0),(1.5,.8),(2.1,1),(3,.5),(4.4,0)]),12.4,.20)   # wind, as the clouds rush by
# ---- the street, the kitchen and the pie
# dawn wind, town hum, room tone

add(band(R*5,300,1400)*env(R*5,[(0,0),(1.6,.8),(3,.9),(4.6,0)])*(1+.5*np.sin(np.arange(R*5)/R*2*np.pi*7)),3,.09)
def tone(f,d,dec,k=1):
    t=np.arange(int(R*d))/R;return sum(np.sin(2*np.pi*f*h*t)/h**k*np.exp(-t*dec*(1+h*.4)) for h in(1,2,3))
add(tone(1318,2.5,1.6),.5,.05,.4)                                  # far-off bakery bell
def click(lo,hi,d,dec): n=int(R*d); return band(n,lo,hi)*np.exp(-np.arange(n)/R*dec)
def thump(f0,f1,d=.22,dec=18): t=np.arange(int(R*d))/R; f=(f0-f1)*np.exp(-t*30)+f1; return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*dec)
add(tone(1760,1.2,4),6.7,.03,.5); add(tone(1760,1.2,4),6.86,.03,.5)          # a bicycle bell in the street
w=int(R*1.6); add(band(w,90,420)*env(w,[(0,0),(.7,1),(1.6,0)]),7.0,.10,-.5); add(band(w,90,420)*env(w,[(0,0),(.7,1),(1.6,0)]),7.9,.09,.5)   # cars go by
c=click(1500,6000,.05,90); add(c,8.98,.35); add(c*.6,9.08,.3)               # the hook lifts
n=int(R*1.5); tt=np.arange(n)/R; f=170+60*np.sin(tt*2.1)+25*np.sin(tt*31); cr=np.sign(np.sin(2*np.pi*np.cumsum(f)/R))*env(n,[(0,0),(.2,.6),(.9,1),(1.5,0)]); F=np.fft.rfft(cr);q=np.fft.rfftfreq(n,1/R);F*=np.exp(-((np.log(np.maximum(q,1))-np.log(900))/.6)**2);cr=np.fft.irfft(F,n);cr/=np.abs(cr).max(); add(cr,9.3,.035,-.4)   # hinges creak
add(band(int(R*1.7),200,900)*env(int(R*1.7),[(0,0),(.8,1),(1.7,0)]),9.25,.07)   # the front swings
add(thump(140,70),10.98,.30,-.5)                                          # and comes to rest
for q in range(60):                                                         # the fire crackles
    a=11.6+rng.random()*6.2; add(click(1200,7000,.02,300),a,(.02+.07*rng.random())*np.interp(a,[11.6,12.4,15,17.8],[.3,1,.8,.2]),-.1)
for q in range(6): add(thump(110,65,.16,26),12.08+q*.604,.16-.018*q,-.5)     # two pairs of dancing feet
for q in range(18): add(click(3000,9000,.015,400),13.6+q*.2856,.06*np.interp(q,[0,3,13,17],[.3,1,1,.2]),.1)   # knitting needles
for a,g in ((14.15,.11),(14.23,.05),(14.29,.025)):                          # the coin drops in
    for f in (3136,4710,6890): add(tone(f,.7,8,2),a,g*.6,0)
s=thump(320,120,.2,20); s=np.tanh(3*s)+.35*click(300,1500,.2,24)[:len(s)]; add(s,17.36,.20,.4)   # wuff
for q in range(9): add(click(900,4500,.03,140),17.45+q*.115+rng.random()*.03,.16-.012*q,.3+q*.07)     # claws on the boards
for q in range(16): add(click(1800,7000,.04,130),22.02+rng.random()*.55,.08+.14*rng.random(),-.15)     # crust crunch
w=int(R*1.25); add(band(w,250,2000)*env(w,[(0,0),(.6,1),(1.25,0)]),22.45,.36,.2)   # whoosh
add(click(700,3500,.09,45),23.05,.75,-.2); add(thump(240,110,.14,24),23.05,.5,-.2)      # chomp
n=int(R*.16); add(np.sin(2*np.pi*np.cumsum(np.linspace(500,1250,n))/R)*env(n,[(0,0),(.02,1),(.16,0)]),23.12,.045,-.4)   # the empty hand
for a in(0,.13,.27,.42,.6): add(click(200,900,.05,80),23.98+a,.22-.22*a,-.8)    # paws away
for j,f in enumerate((1568,1976,2349)):add(tone(f,1.6,3),27.9+j*.45,.035,(-.3,0,.3)[j])  # each letter sets
if END=='window':
 for j in range(5):add(tone(620+j*90,.12,30),33.3+j*.2,.10,-.6+j*.3)     # sill things land
# the table: she chats high, he answers low, then both laugh
for a,b,f in((12.6,13.5,415),(13.7,14.75,220),(15.15,15.85,415)):
 for q in np.arange(a,b,.15): add(tone(f*2**(int(rng.integers(-3,4))/12),.13,24),q,.045,.15)
for q in range(6): add(tone(520-q*18,.1,30),16.0+q*.14,.045,.1); add(tone(262-q*9,.12,26),16.07+q*.15,.055,.25)
if END=='window':
 for q in range(3): add(tone(990+q*170,.5,9),34+q*.16,.03,.25)   # three candles light
if END=='circle':
    U,D=[float(re.search(r'circle: \{[^}]*'+k+r': ([\d.]+)',FJ)[1]) for k in('up','dot')]
    w=int(R*6);put(band(w,160,1100)*env(w,[(0,0),(1.6,.35),(3.2,.9),(3.9,1),(6,0)]),U-.4,.17)
    x=hum(LEN-U);put(x*env(len(x),[(0,0),(4,.0),(6,1),(D-U-1,.7),(D-U+1,0)]),U,.045 if WIDE!='hush' else .03)
    if CR: x=crackle(U+4,D+1,.30*CR,9);put(x*env(len(x),[(0,0),(1.6,1),(D-U-4,.7),(D-U-3,0)])[:,None],U+4)
    if WIDE=='swell': put(SP.closing(LEN+1.8-U+.9,D-U+1.2),U-.9,.95)
    else: put(SP.cadence(),D+.6,1.0)
    put(band(int(R*.5),900,5000)*env(int(R*.5),[(0,0),(.04,1),(.5,0)]),D-.05,.05,.3)   # the wick catches
    for q in range(26): put(click(1500,7000,.02,300),D+.2+rng.random()*3.4,.02+.05*rng.random(),.3)
mix*=env(N,[(0,1),(LEN+.6,1),(LEN+1.9,0)])[:,None];mix=np.tanh(mix*1.15);print(WIDE,END,'peak',round(float(np.abs(mix).max()),2),'loudness by 3 s:',[round(float(20*np.log10(np.sqrt((mix[i:i+3*R]**2).mean())+1e-6))) for i in range(0,N-3*R,3*R)])
w=OUT.replace('.mp3','.wav')
with wave.open(w,'wb') as o:o.setnchannels(2);o.setsampwidth(2);o.setframerate(R);o.writeframes((mix*32000).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-y','-v','error','-i',w,'-b:a','112k',OUT],check=True)
