import sys;sys.path.insert(0,'/tmp/music')
exec(open('/tmp/music/lib.py').read())
import random,subprocess
random.seed(11)
def drum(s,note,beat,vel,dur=.3):s.n(9,note,beat,dur,vel,.01)
# 1. Hearthmere island folk: fiddle, accordion, steel guitar, harp, hand drum
def island():
    s=Song(84);s.p(0,25,88,46,50);s.p(1,110,92,80,65);s.p(2,21,62,60,55);s.p(3,46,80,30,60);s.p(4,32,85,64,30);s.p(9,0,60,64,40)
    def strum(c,t,d):
        for k in range(int(d)):
            for j,m in enumerate(c[1:]+[c[3]+12]):s.n(0,m,t+k+j*.025,.9,60 if k%2 else 72)
    def acc(c,t,d):
        for m in c[1:]:s.n(2,m+12,t,d,52)
    def harp(c,t,d):
        for k,m in enumerate([c[0]+12,c[2]+12,c[3]+12,c[2]+12]):s.n(3,m,t+k*(d/4),1.5,55)
    chords(s,range(0,16),strum)
    chords(s,range(0,8),harp)
    chords(s,range(8,16),acc,32)
    for i in range(4,16):
        t=i*4
        for (c,d) in CH[i]:s.n(4,c[0],t,d*.45,80);s.n(4,c[0]+7,t+d/2,d*.45,70);t+=d
    for b in range(16,64):
        drum(s,41,b,70 if b%4==0 else 45);
        if b%2: drum(s,41,b+.5,35)
    melody(s,1,range(0,16),80)
    return s
# 2. Storybook toy orchestra: pizzicato, clarinet, bassoon, celesta, glockenspiel
def storybook():
    s=Song(92);s.p(0,45,96,64,55);s.p(1,71,90,74,60);s.p(2,70,88,44,55);s.p(3,8,70,84,65);s.p(4,9,55,90,70)
    def pizz(c,t,d):
        for k in range(int(d)):
            s.n(0,c[0] if k%2==0 else c[1],t+k,.4,78);s.n(0,c[2],t+k+.5,.3,55);s.n(0,c[3],t+k+.5,.3,50)
    chords(s,range(0,16),pizz)
    def bsn(c,t,d):
        for k in range(int(d)//2):s.n(2,c[0]+12 if k%2 else c[0]+7,t+k*2,1.6,64)
    chords(s,range(4,16),bsn,16)
    melody(s,1,range(0,8),82);melody(s,3,range(8,12),70,32,12);melody(s,1,range(12,16),84,48)
    melody(s,4,range(12,16),50,48,24)
    return s
# 3. Kitchen jazz trio: vibraphone, Rhodes, upright bass, brushes (swing)
J={0:[50,54,57,61,64],1:[47,57,62,66,69],2:[43,59,62,66,69],3:[45,55,59,61,64]}
def jazz():
    s=Song(96);s.p(0,4,82,50,45);s.p(1,11,92,80,60);s.p(2,32,96,64,25);s.p(9,40,70,64,35)
    sw=lambda x:x+(0.16 if (x*2)%2==1 else 0)
    rich={id(D):[54,57,61,64],id(Bm):[50,54,57,61],id(G):[47,54,57,62],id(A):[49,55,59,62],id(Asus):[50,55,59,64],id(Em):[50,54,55,59],id(DF):[52,57,61,66]}
    for i in range(16):
        t=i*4
        for (c,d) in CH[i]:
            v=rich.get(id(c),c[1:])
            for k in range(0,int(d),2):
                for j,m in enumerate(v):s.n(0,m,t+k+(0 if k==0 else .66)+j*.01,1.2,50)
            walk=[c[0],c[0]+4 if c is not Bm and c is not Em else c[0]+3,c[0]+7,c[0]+9]
            for k in range(int(d)):s.n(2,walk[k%4]-12+12,t+k,.9,82 if k==0 else 70)
            t+=d
    for b in range(64):
        drum(s,51,b,50);drum(s,51,sw(b+.5),35);
        if b%2==1:drum(s,42,b,55)
        drum(s,38,sw(b+.5),22,.2)
    def mel(bars,start,vel,oct=0):
        b=start
        for i in bars:
            t=b
            for (m,d) in MEL[i]:s.n(1,m+oct,sw(t),d*.9,vel);t+=d
            b+=4
    mel(range(0,16),0,80,12)
    return s
# 4. Alternative tune (Theme B, D dorian, more mysterious) in the Keepsake sound
MELB=[[(62,1.5),(64,.5),(65,2)],[(69,2),(67,1),(65,1)],[(64,3),(60,1)],[(62,4)],
      [(65,1.5),(67,.5),(69,2)],[(72,2),(71,1),(69,1)],[(67,1),(69,1),(65,1),(64,1)],[(69,4)],
      [(74,1.5),(72,.5),(69,2)],[(71,2),(67,2)],[(69,1),(67,1),(65,1),(64,1)],[(62,4)],
      [(65,1.5),(67,.5),(69,1),(74,1)],[(72,2),(71,1),(67,1)],[(69,1),(65,1),(64,1),(60,1)],[(62,4)]]
Dm=[50,57,62,65];C=[48,55,60,64];F=[41,57,60,65];Gm=[43,55,58,62];Am=[45,57,60,64];Bb=[46,58,62,65]
CHB=[[(Dm,4)],[(F,4)],[(C,4)],[(Dm,4)],[(Bb,4)],[(F,4)],[(Gm,2),(C,2)],[(A,4)],[(Bb,4)],[(G,4)],[(Gm,2),(C,2)],[(Dm,4)],[(Bb,4)],[(F,2),(G,2)],[(Gm,2),(C,2)],[(Dm,4)]]
def themeb():
    s=Song(66);s.p(0,46,100,48,60);s.p(1,68,92,74,75);s.p(2,48,62,64,80);s.p(3,9,55,84,80);s.p(4,71,70,40,75)
    for i in range(16):
        t=i*4
        for (c,d) in CHB[i]:
            for k,m in enumerate([c[0],c[1],c[2],c[3],c[2]+12,c[3]+12]):
                if k*.5<d:s.n(0,m,t+k*.5,2,60 if k else 70)
            if i>=4:
                for m in c[1:]:s.n(2,m,t,d,48)
            t+=d
    def mel(ch,bars,start,vel,oct=0):
        b=start
        for i in bars:
            t=b
            for (m,d) in MELB[i]:s.n(ch,m+oct,t,d,vel);t+=d
            b+=4
    mel(1,range(0,8),0,80);mel(4,range(8,12),32,72);mel(1,range(12,16),48,82);mel(3,range(12,16),48,48,12)
    return s
SF='/usr/share/sounds/sf2/MuseScore_General_Full.sf2';out='/tmp/music/out'
for name,fn in [('island',island),('storybook',storybook),('jazz',jazz),('themeb',themeb)]:
    base=f'{out}/{name}-life';fn().save(base+'.mid')
    subprocess.run(['fluidsynth','-ni','-q','-g','0.6','-r','44100','-o','synth.reverb.room-size=0.7','-o','synth.reverb.level=0.7','-F',base+'.wav',SF,base+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',base+'.wav'],capture_output=True,text=True).stdout)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',base+'.wav','-af',f'silenceremove=start_periods=1:start_threshold=-60dB,loudnorm=I=-18:TP=-1.5:LRA=11,afade=t=out:st={max(0,d-3.5)}:d=3.5','-b:a','128k',base+'.mp3'],check=True)
    print(name,round(d,1),subprocess.run(f"ffmpeg -hide_banner -i {base}.mp3 -af volumedetect -f null - 2>&1 | grep -oE 'mean_volume: [-0-9.]+'",shell=True,capture_output=True,text=True).stdout.strip())
