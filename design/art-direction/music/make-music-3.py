import sys;exec(open('/tmp/music/lib.py').read())
import random,subprocess
random.seed(23)
sw=lambda x:x+(0.17 if abs((x*2)%2-1)<1e-6 else 0)
def drum(s,n,b,v,d=.25):s.n(9,n,b,d,v,.008)
def band(toast=False):
    s=Song(104);s.p(0,105,80,40,40);s.p(1,110,92,78,55);s.p(2,57,96,52,55);s.p(3,0,72,70,45);s.p(4,32,100,64,25);s.p(9,40,72,64,35);s.p(5,21,60,88,50)
    bars=range(16)
    for i in bars:
        t=i*4
        for (c,d) in CH[i]:
            for k in range(int(d)):
                b=t+k
                s.n(4,c[0] if k%2==0 else c[0]+7,b,.9,90 if k%2==0 else 72)          # two-feel bass
                if k%2==1:
                    for j,m in enumerate(c[1:]):s.n(3,m+12,b+j*.01,.4,58)           # piano off-beat chords
                    s.n(0,c[2]+12,sw(b+.5),.3,48)
                s.n(0,c[1]+12 if k%2==0 else c[3]+12,b,.35,62)                      # banjo chop
                s.n(0,c[2]+12,sw(b+.5),.3,45)
            if i>=8:
                for m in c[1:]:s.n(5,m,t,d,40)                                       # accordion pad, 2nd half
            t+=d
    for b in range(64):
        drum(s,51 if b>=32 else 42,b,48);drum(s,42 if b<32 else 51,sw(b+.5),32)
        if b%2==1:drum(s,38,b,45)
        if b%4==0:drum(s,36,b,55)
    def mel(ch,idx,start,vel,oct=0):
        b=start
        for i in idx:
            t=b
            for (m,d) in MEL[i]:s.n(ch,m+oct,sw(t),d*.92,vel);t+=d
            b+=4
    # call and response: fiddle calls, trombone answers
    mel(1,[0,1],0,84);mel(2,[2,3],8,86,-12)
    mel(1,[4,5],16,86);mel(2,[6,7],24,88,-12)
    mel(2,[8,9,10,11],32,84,-12)                    # trombone takes the bridge
    mel(1,[12,13,14,15],48,90);mel(2,[12,13,14,15],48,70,-12)   # everyone together
    # final toast hit
    e=64
    for m in [50,57,62,66,69,74]:s.n(3,m,e,3,85)
    for ch,m in [(1,78),(2,62),(4,38),(5,66)]:s.n(ch,m,e,3,90)
    drum(s,49,e,90,2);drum(s,36,e,90)
    return s
def toast():
    s=Song(104);s.p(1,110,92,78,55);s.p(2,57,96,52,55);s.p(3,0,80,70,45);s.p(4,32,100,64,25);s.p(9,40,72,64,35);s.p(0,105,80,40,40)
    # pickup: drum roll, rising band line, then a big D chord "raise your cups"
    for k in range(8):drum(s,38,k*.25,40+k*6,.2)
    for k,m in enumerate([57,59,61]):s.n(2,m,1+k*.33,.3,85);s.n(1,m+12,1+k*.33,.3,80)
    e=2
    for m in [50,57,62,66,69,74]:s.n(3,m,e,3,90)
    for ch,m in [(1,78),(2,62),(4,38),(0,66)]:s.n(ch,m,e,3,95)
    drum(s,49,e,100,2);drum(s,36,e,95)
    for k,m in enumerate([74,78,81,86]):s.n(1,m,e+3.2+k*.35,.6 if k<3 else 2.5,80)   # a quick fiddle flourish
    return s
SF='/usr/share/sounds/sf2/MuseScore_General_Full.sf2';out='/tmp/music/out'
for name,fn in [('folkjazz-life',band),('folkjazz-toast',toast)]:
    base=f'{out}/{name}';fn().save(base+'.mid')
    subprocess.run(['fluidsynth','-ni','-q','-g','0.6','-r','44100','-o','synth.reverb.room-size=0.55','-o','synth.reverb.level=0.6','-F',base+'.wav',SF,base+'.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',base+'.wav'],capture_output=True,text=True).stdout)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',base+'.wav','-af',f'silenceremove=start_periods=1:start_threshold=-60dB,loudnorm=I=-18:TP=-1.5:LRA=11,afade=t=out:st={max(0,d-2.5)}:d=2.5','-b:a','128k',base+'.mp3'],check=True)
    print(name,round(d,1),subprocess.run(f"ffmpeg -hide_banner -i {base}.mp3 -af volumedetect -f null - 2>&1 | grep -oE 'mean_volume: [-0-9.]+'",shell=True,capture_output=True,text=True).stdout.strip())
