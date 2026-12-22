import numpy as np,subprocess,base64,wave
import sys
MUSIC=sys.argv[1] if len(sys.argv)>1 else '/mnt/project-files/art-direction/music/storybook-life.mp3'   # the stand-in music; the real one comes from the composer
R=44100;T=38;N=R*T
def load(ss,d):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',MUSIC,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).copy()
mix=np.zeros((N,2));rng=np.random.default_rng(3)
def env(n,pts):
    return np.interp(np.arange(n)/R,[p[0] for p in pts],[p[1] for p in pts])
def add(x,t,g=1,pan=0):
    i=int(t*R);x=x[:N-i];l=np.cos((pan+1)*np.pi/4)*1.414;r=np.sin((pan+1)*np.pi/4)*1.414
    mix[i:i+len(x)]+=np.stack([x*l,x*r],1)*g
def band(n,lo,hi):
    f=np.fft.rfft(rng.standard_normal(n));q=np.fft.rfftfreq(n,1/R);f*=np.exp(-((np.log(np.maximum(q,1))-np.log((lo*hi)**.5))/np.log(hi/lo)*2)**2);x=np.fft.irfft(f,n);return x/np.abs(x).max()
# music part 1: quiet over the island, full in the kitchen, thinner at the pie, cut dead by Billy
m=load(0,23.3);n=len(m);m*=env(n,[(0,.0),(1.5,.45),(7,.7),(11.6,.75),(12.6,1.15),(17.5,1.1),(19,.6),(22.98,.6),(23.08,0),(24,0)])[:,None];mix[:n]+=m
# music part 2: the closing bars, timed so the tune comes home as the start screen lands
m=load(33.91,14);i=int(27*R);m=m[:N-i];n=len(m);m*=env(n,[(0,0),(.05,1.2),(7,1.15),(11,.8)])[:,None];mix[i:i+n]+=m
# dawn wind, town hum, room tone
add(band(R*8,250,900)*env(R*8,[(0,.0),(1,.7),(3,.35),(8,0)]),0,.10)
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
add(band(R*3,2500,8000)*env(R*3,[(0,0),(1,.5),(2.2,.35),(3,0)]),26.6,.05)  # steam
for j,f in enumerate((1568,1976,2349)):add(tone(f,1.6,3),28.15+j*.33,.045,(-.3,0,.3)[j])  # each letter sets
for j in range(5):add(tone(620+j*90,.12,30),33.3+j*.2,.10,-.6+j*.3)     # sill things land
# the table: she chats high, he answers low, then both laugh
for a,b,f in((12.6,13.5,415),(13.7,14.75,220),(15.15,15.85,415)):
 for q in np.arange(a,b,.15): add(tone(f*2**(int(rng.integers(-3,4))/12),.13,24),q,.045,.15)
for q in range(6): add(tone(520-q*18,.1,30),16.0+q*.14,.045,.1); add(tone(262-q*9,.12,26),16.07+q*.15,.055,.25)
for q in range(3): add(tone(990+q*170,.5,9),34+q*.16,.03,.25)   # three candles light
mix*=env(N,[(0,1),(36.6,1),(37.9,0)])[:,None];mix=np.tanh(mix*1.15);print('peak',np.abs(mix).max())
with wave.open('st.wav','wb') as o:o.setnchannels(2);o.setsampwidth(2);o.setframerate(R);o.writeframes((mix*32000).astype('<i2').tobytes())
subprocess.run('ffmpeg -y -v error -i st.wav -b:a 112k st.mp3',shell=True,check=True)
open('site/soundtrack.js','w').write('/* Soundtrack: Storybook sketch as stand-in music, plus effects, MP3 as base64 */\nconst SOUNDTRACK="'+base64.b64encode(open('st.mp3','rb').read()).decode()+'";\n')
