import mido,random,subprocess,os,sys
random.seed(7)
TPB=480
# theme: 16 bars of 4/4 in D
MEL=[[(66,2),(69,1),(71,1)],[(69,3),(66,1)],[(64,1),(66,1),(62,1),(59,1)],[(57,4)],
     [(66,1),(69,1),(74,1),(73,1)],[(71,3),(69,1)],[(67,1),(66,1),(64,1),(67,1)],[(66,4)],
     [(71,2),(69,1),(66,1)],[(67,4)],[(69,2),(66,1),(62,1)],[(64,4)],
     [(66,1),(69,1),(74,1),(76,1)],[(78,2),(76,1),(74,1)],[(71,1),(69,1),(67,1),(64,1)],[(62,4)]]
D=[50,57,62,66];Bm=[47,54,59,62];G=[43,55,59,62];A=[45,57,61,64];Em=[40,55,59,64];DF=[42,57,62,66];Asus=[45,57,62,64]
CH=[[(D,4)],[(Bm,4)],[(G,4)],[(Asus,2),(A,2)],
    [(D,4)],[(G,4)],[(Em,2),(A,2)],[(D,4)],
    [(G,4)],[(Em,4)],[(DF,4)],[(A,4)],
    [(D,4)],[(Bm,4)],[(G,2),(A,2)],[(D,4)]]
class Song:
    def __init__(s,bpm):s.ev=[];s.bpm=bpm;s.prog={}
    def p(s,ch,prog,vol=100,pan=64,rev=60):s.prog[ch]=(prog,vol,pan,rev)
    def n(s,ch,m,beat,dur,vel,hum=.02):
        t=beat+random.uniform(-hum,hum) if beat>0 else beat
        v=max(1,min(127,int(vel+random.uniform(-6,6))))
        s.ev.append((t,1,ch,m,v));s.ev.append((t+dur*.97,0,ch,m,0))
    def save(s,fn):
        mf=mido.MidiFile(ticks_per_beat=TPB);tr=mido.MidiTrack();mf.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(s.bpm)))
        for ch,(pg,vol,pan,rev) in s.prog.items():
            tr+= [mido.Message('program_change',channel=ch,program=pg),mido.Message('control_change',channel=ch,control=7,value=vol),mido.Message('control_change',channel=ch,control=10,value=pan),mido.Message('control_change',channel=ch,control=91,value=rev),mido.Message('control_change',channel=ch,control=93,value=20)]
        last=0
        for t,on,ch,m,v in sorted(s.ev,key=lambda e:(e[0],e[1])):
            tk=max(0,int(round(t*TPB)));tr.append(mido.Message('note_on' if on else 'note_off',channel=ch,note=m,velocity=v,time=tk-last));last=tk
        tr.append(mido.MetaMessage('end_of_track',time=TPB*6))
        mf.save(fn)
def melody(s,ch,bars,vel=80,start=0,oct=0,leg=1.0,skip=None):
    b=start
    for i in bars:
        t=b
        for j,(m,d) in enumerate(MEL[i]):
            if not(skip and skip(i,j,d)):s.n(ch,m+oct,t,d*leg,vel)
            t+=d
        b+=4
def chords(s,bars,fn,start=0):
    b=start
    for i in bars:
        t=b
        for (c,d) in CH[i]:fn(c,t,d);t+=d
        b+=4
ALL=list(range(16))
def folk(fun=False):
    s=Song(64 if fun else 78);s.p(0,24,105,50,50);s.p(1,73 if fun else 78,92,74,70);s.p(2,32,90,64,30);s.p(3,105,60,90,50)
    bars=[0,1,2,3,12,13,14,15] if fun else ALL
    def gtr(c,t,d):
        pat=[c[0],c[2],c[3],c[2]+12,c[3],c[2],c[3]+12,c[2]] if not fun else [c[0],c[2],c[3],c[2]+12]
        step=d/ len(pat) if fun else .5
        k=0;x=t
        while x<t+d-1e-6:
            s.n(0,pat[k%len(pat)],x,step*2.5 if fun else 1.2,62 if k%4 else 74);k+=1;x+=(4/len(pat)*(d/4)*2 if fun else .5)
    if fun:
        # instruments join one by one
        for bi,i in enumerate(bars):
            st=bi*4
            if bi>=2: chords(s,[i],gtr,st)
            if bi>=4: s.n(2,CH[i][0][0][0]-12+12,st,3.8,80)
        melody(s,1,bars,76)
        melody(s,3,bars[6:],50,24,12)
    else:
        chords(s,ALL,gtr)
        for i in range(4,16):
            for (c,d) in CH[i]: pass
        b=16
        for i in range(4,16):
            t=i*4
            for (c,d) in CH[i]:s.n(2,c[0]-12+12,t,d*.9,78);t+=d
        melody(s,1,range(0,8),78);melody(s,1,range(8,16),82,32)
    return s
def chamber(fun=False):
    s=Song(56 if fun else 66);s.p(0,0,100,58,55);s.p(1,42,100,44,70);s.p(2,40,96,84,70);s.p(3,41,70,64,70)
    def lh(c,t,d):
        x=t
        while x<t+d-1e-6:
            for k,m in enumerate([c[0],c[1],c[2],c[1]]):s.n(0,m,x+k*.5,1.5,58 if k else 68)
            x+=2
    if fun:
        bars=[0,1,2,3,12,13,14,15]
        melody(s,1,bars[:4],84,0,-12)                    # cello alone, then
        chords(s,bars[2:],lh,8)                           # piano joins
        def sus(c,t,d):s.n(3,c[2],t,d,55)
        chords(s,bars[4:],sus,16)                         # viola joins
        melody(s,2,bars[4:],80,16)                        # violin takes the tune
        melody(s,1,bars[4:],60,16,-12)
    else:
        chords(s,ALL,lh)
        melody(s,1,range(0,8),86,0,-12)
        def sus(c,t,d):s.n(3,c[2],t,d,48)
        chords(s,range(8,16),sus,32)
        melody(s,2,range(8,16),80,32)
    return s
def memory(fun=False):
    s=Song(54 if fun else 70);s.p(0,46,100,48,60);s.p(1,68,92,74,75);s.p(2,48,64,64,80);s.p(3,9,58,84,80);s.p(4,71,70,40,75)
    def harp(c,t,d):
        notes=[c[0],c[1],c[2],c[3],c[2]+12,c[3]+12]
        for k,m in enumerate(notes):
            if k*.5<d:s.n(0,m,t+k*.5,2,60 if k else 70)
    def pad(c,t,d):
        for m in c[1:]:s.n(2,m,t,d,50)
    if fun:
        bars=[0,1,2,3,12,13,14,15]
        melody(s,0,bars[:2],70,0,0)                        # lone harp tune
        chords(s,bars[2:],harp,8)
        melody(s,1,bars[2:],78,8)                          # oboe
        chords(s,bars[4:],pad,16)
        melody(s,4,bars[4:],56,16,-12)                     # clarinet below
        melody(s,3,bars[6:],60,24,12)                      # glockenspiel last
    else:
        chords(s,ALL,harp);chords(s,range(4,16),pad,16)
        melody(s,1,range(0,8),80);melody(s,4,range(8,12),72,32);melody(s,1,range(12,16),82,48)
        melody(s,3,range(12,16),50,48,12)
    return s
def ambient(fun=False):
    s=Song(48 if fun else 54);s.p(0,0,90,64,95);s.p(1,89,70,64,90);s.p(2,52,52,64,95)
    def pad(c,t,d):
        for m in c[1:]:s.n(1,m,t,d+.5,45)
    def low(c,t,d):s.n(0,c[0],t,d*1.5,40)
    skip=lambda i,j,d:d==1 and j%2==1
    if fun:
        bars=[0,1,2,3,12,13,14,15]
        melody(s,0,bars,52,0,0,1.6,skip)
        chords(s,bars[2:],pad,8);chords(s,bars[4:],lambda c,t,d:s.n(2,c[2]+12,t,d,48),16)
    else:
        chords(s,ALL,pad);chords(s,ALL,low)
        melody(s,0,[0,1,2,3],48,0,12,1.8,skip);melody(s,0,[12,13,14,15],46,48,12,1.8,skip)
        chords(s,[8,9,10,11],lambda c,t,d:s.n(2,c[3]+12,t,d,40),32)
    return s
SF='/usr/share/sounds/sf2/MuseScore_General_Full.sf2'
out='/tmp/music/out';os.makedirs(out,exist_ok=True)
for name,fn in [('folk',folk),('chamber',chamber),('memory',memory),('ambient',ambient)]:
    for kind,fun in [('life',False),('funeral',True)]:
        base=f'{out}/{name}-{kind}';fn(fun).save(base+'.mid')
        subprocess.run(['fluidsynth','-ni','-q','-g','0.6','-r','44100','-o','synth.reverb.room-size=0.75','-o','synth.reverb.level=0.8','-o','synth.reverb.width=0.9','-F',base+'.wav',SF,base+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',base+'.wav','-af','silenceremove=start_periods=1:start_threshold=-60dB,loudnorm=I=-20:TP=-2,afade=t=out:st=0:d=0','-ar','44100','-b:a','128k',base+'.mp3'],check=True)
        print(name,kind,subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',base+'.mp3'],capture_output=True,text=True).stdout.strip())
