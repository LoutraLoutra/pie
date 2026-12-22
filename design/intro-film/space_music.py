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
    """0 to 25 s. Dust and near silence; the family tune, very slow, as the ringed world passes; two notes left hanging in the empty dark; the tune again, answered, past the moon; then the sun. It thins out as the clouds close"""
    chords=[(3.6,5.2,[38,50,57]),(8.8,4.2,[35,47,54,62]),(13,4.6,[45,52,57,61]),(17.8,2.8,[43,55,59,62,67]),(20.4,3.6,[38,50,57,62,66,69])]
    pad=[(t,d+.6,m,70) for t,d,c in chords for m in c]
    swell=[(0,0),(3.6,6),(6.4,44),(8.8,36),(10.6,30),(13,52),(16,66),(18.3,118),(20.2,112),(22,62),(23.6,16),(25,0)]
    tune=[(5.0,2.4,78,64),(6.7,1.8,81,60),(7.7,2,83,60),(8.8,3.4,81,58),(12.6,1.6,78,52),(13.7,1.6,81,54),(14.7,1.6,86,58),(15.7,2.6,85,56)]
    return play([(STRINGS,100,56,pad,swell),(CHOIR,88,72,[(t,d,m+12 if m<55 else m,64) for t,d,m,_ in pad if t>8],swell),(CELESTA,104,70,tune,None),(HARP,100,44,[(t,3,m-12,58) for t,_,m,_ in tune]+[(16.5,2,69,48),(17.1,2,74,54)]+[(17.9+i*.08,3,m,60+i*3) for i,m in enumerate([43,50,55,59,62,67,71,74,79])],None),
      (HORN,84,50,[(18,1.2,62,86),(19.2,1.15,67,92),(20.4,2.8,69,84)],[(0,90),(20.4,100),(21.9,60),(23.4,0)]),(BASS,96,64,[(8.8,4,35,50),(13,4.5,33,60),(17.8,2.6,31,84),(20.4,2.8,38,70)],swell),(TIMP,92,64,[(16.8+i*.08,.12,43,20+i*5) for i in range(13)]+[(17.9,2,43,96)],None)],25)
def gather(L,hand):
    """under the rising steam: the chord before home, held softly, a harp climbing through it. hand = when the tune takes over"""
    up=[45,52,57,61,64,69,73,76];k=hand/len(up)
    return play([(STRINGS,92,56,[(0,hand+.2,m,60) for m in(45,57,61,64)],[(0,0),(hand*.75,88),(hand,60),(L,0)]),(HARP,92,72,[(i*k,2.5,m,40+i*3) for i,m in enumerate(up)],None),(CHOIR,60,64,[(hand*.3,hand*.7+.2,m,50) for m in(64,69)],[(0,0),(hand*.8,80),(L,0)])],L)
