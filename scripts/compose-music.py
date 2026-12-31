"""Render the original seamless themes. Run from root with numpy and ffmpeg."""
from encounters import charts, score as encounter_score
from pathlib import Path
import subprocess
import numpy as np

rate = 44100
tau = 2*np.pi
# Each chord gives a bass MIDI note and upper intervals. Each two-bar phrase
# gives lead pitches in MIDI with rests (-). Rhythms are in sixteenths.
scores = {
    'fern': (96, 'keys', 'Fmaj Am7 Dm9 G7 Em7 A7 Dm9 G7 Fmaj G7 Am7 Em7 Dm9 Cmaj Fmaj G7',
             [3,1,4,2,2,4, 3,3,2,6,2], [
             '76 79 81 - 79 76 72 74 76 79 -','77 76 72 69 - 72 71 74 77 76 74',
             '- 71 76 79 83 81 79 76 73 76 -','74 76 77 81 - 84 83 79 77 74 -',
             '81 84 88 - 84 81 83 81 79 74 76','84 83 81 76 72 - 71 74 76 79 71',
             '69 72 76 77 81 - 79 76 72 74 -','76 77 81 84 - 79 77 74 71 74 79']),
    'ferry': (112, 'mallet', 'Dmaj Bm7 Em7 A7 Fsm Bm7 Gmaj A7 Bm7 Fsm Gmaj Dmaj Em7 Gmaj A7 A7',
              [2,2,3,1,4,4, 2,2,2,2,3,1,4], [
              '78 - 81 83 85 81 78 74 - 78 76 74 71','76 79 83 - 81 79 76 73 76 79 - 76 69',
              '73 - 78 81 85 83 81 78 74 - 76 78 83','83 81 79 78 74 - 73 76 81 85 83 81 76',
              '86 85 81 78 83 - 85 81 78 73 - 76 78','79 83 86 88 86 79 78 81 74 78 76 74 -',
              '71 74 79 81 83 79 86 - 83 81 79 78 74','76 81 85 - 88 85 81 79 76 73 74 76 81']),
    'starlit': (90, 'flute', 'Bbmaj Fmaj Gm7 Dm7 Ebmaj Bbmaj Cm7 F7 Gm7 Dm7 Ebmaj F7 Bbmaj Gm7 Cm7 F7 Bbmaj Fmaj Gm7 Dm7 Ebmaj Cm7 F7 F7',
                [5,1,2,4, 3,1,6,2], [
                '74 77 81 82 81 77 72 -','79 81 82 77 76 74 69 -','70 74 75 79 77 74 70 69',
                '67 70 74 75 72 69 65 -','82 81 79 86 84 81 77 74','75 79 82 86 87 84 81 -',
                '86 84 82 77 79 81 82 74','75 74 72 67 69 72 77 81','82 81 77 74 72 74 77 -',
                '79 81 82 86 81 77 74 72','70 74 75 82 79 75 72 -','69 72 77 81 79 77 72 -']),
    'voltage': (150, 'pulse', 'Em C D B7 Em G Am B7 C D Em G C Am B7 B7',
                [1,1,2,2,2,3,1,4, 2,2,3,1,2,2,4], [
                '76 79 83 - 76 86 83 79 84 83 79 76 72 - 76','78 81 86 81 78 88 86 81 83 78 75 71 - 75 78',
                '76 79 83 88 86 83 79 76 79 83 86 83 81 79 -','81 84 88 - 84 81 76 72 75 78 83 87 86 83 78',
                '84 83 79 76 79 84 88 91 90 86 81 78 81 86 -','88 86 83 79 76 83 86 88 86 83 79 74 - 79 83',
                '84 88 91 - 88 84 83 79 81 84 88 84 81 79 76','75 78 83 87 90 87 83 78 75 71 - 75 78 83 87']),
    'sparring': (128, 'brass', 'Dm Bb C A7 Dm F C A7 Gm Bb Dm C Bb Gm A7 A7',
                 [3,1,2,2,4,2,2, 3,1,2,2,4,4], [
                 '74 - 77 81 80 77 74 70 - 74 77 82 81','79 76 72 76 79 - 84 85 81 76 73 69 -',
                 '69 - 74 77 81 77 74 72 77 81 84 81 -','84 83 79 76 72 - 67 69 73 76 79 81 85',
                 '86 82 79 77 74 77 79 82 - 77 74 70 72','74 - 81 86 89 86 81 84 - 79 76 72 67',
                 '70 74 77 82 81 77 74 79 77 74 70 67 -','69 - 73 76 79 76 73 81 - 85 88 85 81']),
    'pursuit': (160, 'glass', 'Fsm D E C#7 Fsm A Bm C#7 D A E Bm D E C#7 C#7',
                [2,1,1,2,2,4,2,2, 4,2,2,2,2,2,2], [
                '78 81 85 88 85 81 - 78 74 81 85 86 85 - 81','80 83 88 86 83 80 76 - 77 80 85 89 92 89 85',
                '90 88 85 81 78 73 78 81 85 88 85 81 - 76 81','83 81 78 74 - 83 86 90 89 85 80 77 73 - 77',
                '78 81 86 90 93 90 86 81 88 85 81 76 73 76 -','76 80 83 88 92 88 - 83 86 83 78 74 71 74 78',
                '81 78 74 69 74 81 86 90 92 88 83 80 76 80 83','85 89 92 89 85 80 77 73 80 85 89 92 89 85 -'])
}
roots = dict(C=36,D=38,E=40,F=41,G=31,A=33,B=35,Bb=34,Eb=39,Fs=30)
roots['C#']=37
voicings = {'':[4,7,12], 'm':[3,7,12], 'maj':[4,7,11,14], 'm7':[3,7,10,14],
            'm9':[3,7,10,14], '7':[4,7,10]}
# Tonic, number of beats, and a two-beat call answered by a rising cadence.
calls = {
    'faultline': (38,7,[0,0,7,3, 7,10,12,15]),
    'ripples': (43,9,[4,7,14,12, 7,9,14,16]),
    'breaker': (40,10,[0,12,3,7, 0,7,15,19]),
    'petals': (41,8,[7,9,4,7, 12,16,14,19]),
    'smoke': (45,10,[12,3,7,0, 10,7,12,15]),
    'parallax': (37,8,[7,15,14,3, 7,12,19,15]),
    'caldera': (43,11,[0,3,7,12, 10,7,15,19]),
    'bedrock': (36,7,[0,7,3,0, 7,12,10,15]),
}

def render(name, score, intro=False):
    bpm, voice, sequence, rhythm, phrases = score
    beats=sum(rhythm)//8
    chords=sequence.split()
    assert len(chords)==2*len(phrases) and sum(rhythm)==beats*8
    tick=15/bpm
    length=round(rate*len(chords)*beats*4*tick)
    if intro: length=round(rate*4.2)
    bus=np.zeros((2,length))
    rng=np.random.default_rng(sum(map(ord,name)))
    fight=name in charts or voice in ('brass','pulse','glass')
    def play(step, key, duration, kind, vol, pan=0):
        if key=='-': return
        d=duration*tick
        release={'pad':.38,'keys':.27,'mallet':.32,'bass':.035}.get(kind,.085)
        t=np.arange(round((d+release)*rate))/rate
        f=440*2**((int(key)-69)/12)
        x=tau*f*t
        env=np.minimum(1,t/.007)*np.clip((d+release-t)/release,0,1)**2
        if kind=='pad':
            y=(np.sin(x)+np.sin(x*1.004)+.25*np.sin(2*x))/2
            env*=np.minimum(1,t/.15)
        elif kind=='bass':
            y=np.sin(x)+.36*np.sin(2*x)+.14*np.sin(3*x)
            env*=np.exp(-t*1.7)
        elif kind in ('keys','mallet','glass'):
            a={'keys':.9,'mallet':1.65,'glass':1.2}[kind]
            y=np.sin(x+a*np.exp(-12*t)*np.sin(x*(3.01 if kind=='mallet' else 2)))+.22*np.sin(2*x)
            env*=np.exp(-t*(7 if kind=='mallet' else 3))
        elif kind in ("reed","strings","spark","bell","void"):
            v=x+.22*np.sin(tau*5*t)
            if kind=="reed": y=np.sin(v)+.38*np.sin(3*v)+.14*np.sin(5*v)
            if kind=="strings":
                y=sum((np.sin(v*n)+np.sin(v*n*1.005))/(2*n) for n in range(1,7))
                env*=np.minimum(1,t/.06)
            if kind=="spark": y=np.sin(x+1.7*np.exp(-9*t)*np.sin(3*x))+.25*np.sin(2*x)
            if kind=="bell":
                y=np.sin(x)+.38*np.sin(2.01*x)+.15*np.sin(4.17*x)
                env*=np.exp(-2*t)
            if kind=="void": y=np.sin(v+1.2*np.sin(x*.5)*np.exp(-4*t))
        elif kind=='flute':
            y=np.sin(x+.14*np.sin(tau*5*t))+.21*np.sin(2*x)+.06*np.sin(3*x)
            env*=np.minimum(1,t/.045)
        elif kind in ('pulse','brass'):
            y=sum(np.sin(x*n)*np.exp(-n*t*1.7)/n for n in ([1,3,5,7] if kind=='pulse' else [1,2,3,4,5]))
            if kind=='brass': env*=np.minimum(1,t/.024)
        else:
            noise=rng.standard_normal(len(x))
            if kind=='kick': y=np.sin(tau*(49*t+2.1*(1-np.exp(-40*t))))*np.exp(-17*t)
            if kind=='hat': y=np.diff(noise,prepend=0)*np.exp(-65*t)
            if kind=='snare': y=(.48*noise+np.sin(185*tau*t))*np.exp(-22*t)
        idx=(round(step*tick*rate)+np.arange(len(t)))%length
        if intro:
            count=min(len(t), length-round(step*tick*rate))
            idx,y,env=idx[:count],y[:count],env[:count]
        bus[:,idx]+=np.array([[1-pan],[1+pan]])*y*env*vol
    if intro:
        root, count, call = calls[name]
        start=4.2/tick-count*4
        play(0,0,2,'kick',.7)
        play(0,root,4,'bass',.38)
        play(0,root+19,3,'bell',.21)
        for i in range(count):
            at=start+4*i
            last=count-i
            play(at,root if last>2 else root-5,3,'bass',.34)
            play(at,0,2,'kick',.49)
            play(at+2,0,1,'hat',.09,.25)
            if last>2:
                for j in range(2):
                    n=call[(2*i+j)%8]
                    play(at+2*j,root+24+n,1.7,voice,.34,(-1)**j*.15)
                    play(at+2*j,root+12+n,1.4,'strings',.13)
        for i,n in enumerate([7,11,14,17,19,23,26,23]):
            play(start+count*4-8+i,root+24+n,.93,voice,.31)
            play(start+count*4-8+i,0,.8,'snare',.09+i*.032)
        name+='-intro'
    for bar,ch in enumerate([] if intro else chords):
        root=next(k for k in sorted(roots,key=len,reverse=True) if ch.startswith(k))
        bass=roots[root]
        notes=[bass+12+n for n in voicings[ch[len(root):]]]
        start=bar*beats*4
        for i,k in enumerate(notes):
            play(start+i*.04,k,beats*4-.3,'pad',.075 if fight else .11,(i-1.5)*.27)
        for i in range(beats*2):
            pos=start+i*2+(.21 if i%2 and voice in ('keys','brass') else 0)
            k=notes[([0,2,1,2,0,1,2,1][i]+bar//4)%len(notes)]
            if not fight or bar%8<6: play(pos,k+12,1.5,'mallet' if fight else 'keys',.105,(-1)**i*.33)
            if voice!='flute': play(pos,0,.7,'hat',.066 if fight else .032,.24)
        for i in range(beats):
            pos=start+i*4
            if fight or i in (0,2):
                play(pos,bass+(7 if i==2 else 0),2.7 if fight else 5,'bass',.32)
            if fight: play(pos+2,bass+12,1.2,'bass',.16)
            if name not in charts and (i==0 or (fight and (i==2 or voice=="pulse"))): play(pos,0,2,'kick',.54 if fight else .25)
            if i%2 and voice!='flute': play(pos,0,1.6,'snare',.25 if fight else .09,-.13)
        if name in charts:
            if name in ("glacier","iron","willow","wyrm","laurel"):
                # A second voice answers the lead, opening into harmony at the midpoint.
                for j in range(4):
                    if bar%2 or bar>=8:
                        play(start+j*4+2,notes[(bar+j)%3]+12,2.9,"flute" if bar<8 else "strings",.125,.35)
                if bar%8==7:
                    for j in range(4): play(start+12+j,notes[j%3]+12,1,"spark",.16,-.3)
            for hit in charts[name][3]:
                play(start+hit,0,2,"kick",.52)
            if name in ("whiteout","singularity","sunfall","thunderhead"):
                play(start,bass+12,15,"strings",.17,-.3)
                play(start+8,notes[1]+12,7,"bell",.16,.42)
        if bar%4==3 and fight:
            for j in (12,14,15): play(start+j,0,.7,'snare',.17)
        if bar%2==0:
            melody=phrases[bar//2].split()
            assert len(melody)==len(rhythm)
            for dur,n in zip(rhythm,melody):
                play(start,n,dur*.87,voice,.36 if fight else .3)
                if n!='-' and bar in (8,10,14): play(start,int(n)-12,dur*.8,'keys',.14,-.24)
                start+=dur
    # Circular stereo reflections carry note releases across bar one.
    mix=bus.copy()
    for delay,weight in [(.27,.09),(.53,.06),(3,.15),(6,.06)]:
        shift=round(rate*tick*delay)
        echo=np.roll(bus[::-1],shift,axis=1)
        if intro: echo[:,:shift]=0
        mix+=weight*echo
    if intro: mix[:,-882:]*=np.linspace(1,0,882)
    mix=np.tanh(mix*.95)
    mix*=min(.88/np.max(abs(mix)),.070/np.sqrt(np.mean(mix**2)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-',
                    '-b:a','128k',str(Path('public/audio')/(name+'.mp3'))],input=mix.T.astype('<f4').tobytes(),check=True)

if __name__=='__main__':
    for track,score in scores.items(): render(track,score)
    for track in charts: render(track,encounter_score(track, roots))
    for track in calls: render(track,encounter_score(track, roots),intro=True)
