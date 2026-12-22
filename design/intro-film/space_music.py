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
def gather(L,hand):
    """under the rising steam: the chord before home, held softly, a harp climbing through it. hand = when the tune takes over"""
    up=[45,52,57,61,64,69,73,76];k=hand/len(up)
    return play([(STRINGS,92,56,[(0,hand+.2,m,60) for m in(45,57,61,64)],[(0,0),(hand*.75,88),(hand,60),(L,0)]),(HARP,92,72,[(i*k,2.5,m,40+i*3) for i,m in enumerate(up)],None),(CHOIR,60,64,[(hand*.3,hand*.7+.2,m,50) for m in(64,69)],[(0,0),(hand*.8,80),(L,0)])],L)
