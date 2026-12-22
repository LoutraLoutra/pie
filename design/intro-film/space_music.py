# The music and sounds of space, for sound.py. The tune is PIE's own family theme (art-direction/music/make-music.py), slowed right down.
# Needs fluidsynth and a General MIDI sound font (apt install fluidsynth musescore-general-soundfont), and mido.
import mido,subprocess,tempfile,os,glob
import numpy as np
R=44100
FONT=(glob.glob('/usr/share/sounds/sf3/MuseScore_General_Full.sf3')+glob.glob('/usr/share/sounds/sf2/*.sf2'))[0]
CELESTA,HARP,STRINGS,CHOIR,HORN,TIMP,BASS=8,46,48,52,60,47,43
def play(parts,length,room=.95,level=.95):
    """parts: (instrument, volume, pan, [(second, long, note, strength)], [(second, loudness 0-127)])"""
    ev=[]
    for ch,(prog,vol,pan,notes,swell) in enumerate(parts):
        ch=ch if ch<9 else ch+1
        ev+= [(0,0,mido.Message('program_change',channel=ch,program=prog)),(0,0,mido.Message('control_change',channel=ch,control=7,value=vol)),(0,0,mido.Message('control_change',channel=ch,control=10,value=pan)),(0,0,mido.Message('control_change',channel=ch,control=91,value=110))]
        for t in np.arange(0,length,.05):
            if swell: ev.append((t,1,mido.Message('control_change',channel=ch,control=11,value=int(np.interp(t,*zip(*swell))))))
        for t,d,m,v in notes: ev+= [(t,3,mido.Message('note_on',channel=ch,note=m,velocity=v)),(t+d,2,mido.Message('note_off',channel=ch,note=m))]
    mf=mido.MidiFile(ticks_per_beat=1000);tr=mido.MidiTrack();mf.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=1000000));last=0
    for t,_,m in sorted(ev,key=lambda e:e[:2]): k=int(round(t*1000));tr.append(m.copy(time=k-last));last=k
    tr.append(mido.MetaMessage('end_of_track',time=4000));d=tempfile.mkdtemp();mf.save(d+'/a.mid')
    subprocess.run(['fluidsynth','-ni','-q','-g','0.7','-r',str(R),'-o',f'synth.reverb.room-size={room}','-o',f'synth.reverb.level={level}','-o','synth.reverb.damp=0.2','-F',d+'/a.wav',FONT,d+'/a.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    x=subprocess.run(['ffmpeg','-v','error','-i',d+'/a.wav','-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True).stdout
    x=np.frombuffer(x,np.float32).reshape(-1,2).copy();n=int(length*R);return np.pad(x,((0,max(0,n-len(x))),(0,0)))[:n]
def opening():
    """0 to 17 s. Dust and near silence; four slow notes of the family tune as the ringed world passes; the moon; then the sun. It thins out as the clouds close"""
    chords=[(3.4,4,[38,50,57]),(7.2,4.1,[35,47,54,62]),(11.1,2.2,[43,55,59,62,67]),(13.1,3.4,[38,50,57,62,66,69])]
    pad=[(t,d+.5,m,70) for t,d,c in chords for m in c]
    swell=[(0,0),(3.4,6),(5.6,40),(7.4,46),(9.8,62),(11.4,118),(13,112),(14.4,58),(16,14),(17,0)]
    tune=[(4.6,2.2,78,64),(6.0,1.6,81,60),(6.8,1.8,83,60),(7.7,3,81,58)]
    return play([(STRINGS,100,56,pad,swell),(CHOIR,88,72,[(t,d,m+12 if m<55 else m,64) for t,d,m,_ in pad if t>7],swell),(CELESTA,104,70,tune,None),(HARP,100,44,[(t,3,m-12,58) for t,_,m,_ in tune]+[(9.2,3,66,46),(9.9,3,69,48),(10.5,2,74,52)]+[(11.15+i*.075,3,m,60+i*3) for i,m in enumerate([43,50,55,59,62,67,71,74,79])],None),
      (HORN,84,50,[(11.2,1,62,86),(12.2,.95,67,92),(13.1,2.4,69,84)],[(0,90),(13.1,100),(14.3,60),(15.8,0)]),(BASS,96,64,[(7.2,3.9,35,58),(11.1,2.1,31,84),(13.1,2.6,38,70)],swell),(TIMP,92,64,[(10.25+i*.07,.12,43,22+i*6) for i in range(12)]+[(11.12,2,43,96)],None)],17)
def closing(L,end):
    """L seconds, from the window to the candle; end = when the candle is lit. The tune opens out over the island, then loses its players one by one until one is left"""
    # last four bars of the theme, slow: G over the island, then home to D at the candle
    ch=[(0,2.3,[38,50,57,62,66]),(2.3,2.3,[35,47,54,59,62,66]),(4.6,2.4,[43,55,59,62,67]),(7,3.6,[45,57,61,64])]
    pad=[(t,d+.4,m,72) for t,d,c in ch for m in c];sw=[(0,30),(1.5,95),(3.2,118),(4.8,96),(7,52),(9,20),(10.6,0)]
    top=[(.0,.6,66),(.58,.6,69),(1.15,.6,74),(1.72,.6,76),(2.3,1.2,78),(3.45,.6,76),(4.02,.6,74)];thin=[(4.6,.9,83,56),(5.4,.9,81,52),(6.2,.9,79,48),(7.1,2.6,76,44)]
    home=[(end,2.6,74,64)];roll=[(end+i*.09,2.8,m,50) for i,m in enumerate([38,50,57,62,66,69])]
    return play([(STRINGS,100,52,pad+[(t,d+.1,m+12,80) for t,d,m in top],sw),(CHOIR,84,76,[(t,d,m+12 if m<52 else m,60) for t,d,m,_ in pad],sw),(HORN,80,46,[(t,d+.1,m,84) for t,d,m in top],sw),(CELESTA,104,70,thin+home,None),(HARP,98,44,[(t+i*.3,2,m,56) for t,d,c in ch[:3] for i,m in enumerate(c)]+roll,None),(TIMP,80,64,[(.05,1.5,38,80)],None),(STRINGS,70,60,[(end,2.8,m,48) for m in(50,57,62)],[(0,0),(end-.2,0),(end+1,70),(L,40)])],L)
def gather(L,hand):
    """under the rising steam: the chord before home, held softly, a harp climbing through it. hand = when the tune takes over"""
    up=[45,52,57,61,64,69,73,76];k=hand/len(up)
    return play([(STRINGS,92,56,[(0,hand+.2,m,60) for m in(45,57,61,64)],[(0,0),(hand*.75,88),(hand,60),(L,0)]),(HARP,92,72,[(i*k,2.5,m,40+i*3) for i,m in enumerate(up)],None),(CHOIR,60,64,[(hand*.3,hand*.7+.2,m,50) for m in(64,69)],[(0,0),(hand*.8,80),(L,0)])],L)
def cadence(L=4):
    return play([(CELESTA,104,70,[(0,2.6,74,64)],None),(HARP,98,44,[(i*.09,2.8,m,52) for i,m in enumerate([38,50,57,62,66,69])],None)],L)
