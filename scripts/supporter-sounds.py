"""Render CC0 crowd recordings with local venue effects. Run from repo root."""
from pathlib import Path
import subprocess
import numpy as np

audio = Path('public/audio')
rate = 44100
from functools import lru_cache
# (sound, onset seconds, playback rate, level)
scenes = {
    'faultline': [('rock',0,.86,.86),('thud',.34,.86,.6),('thud',.54,.93,.52)],
    'ripples': [('dive.wav',0,1,1.1),('dive.wav',.33,1.15,.57)],
    'breaker': [('sizzle',0,.94,.8),('jolt',.16,1.16,.91),('jolt',.48,.84,.95)],
    'petals': [('leaves',0,.76,.96),('gust',.25,1.35,.47),('leaves',.49,1.19,.7)],
    'smoke': [('miss',0,.79,.75),('miss',.16,1.12,.74),('gust',.34,.79,.96)],
    'parallax': [('psyche',0,.85,.94),('psyche',.26,1.24,.66)],
    'caldera': [('blaze',0,.77,1),('sizzle',.4,.74,.72)],
    'bedrock': [('thud',0,.72,.87),('metal',.19,.62,.66),('rock',.34,1.1,.89)],
    'glacier': [('metal',0,1.7,.64),('gust',.09,.82,.8),('metal',.49,1.36,.53)],
    'iron': [('whap',0,1,.81),('whap',.17,.88,.72),('thud',.39,.74,1)],
    'willow': [('shadow',0,.72,.98),('shadow',.41,1.22,.66)],
    'wyrm': [('gust',0,.84,.75),('roar',.17,.91,1)],
    'laurel': [('thud',0,.83,.46),('thud',.28,.87,.38)],
}

# Foreground cheer, offset, speed, second group delay, applause level, room reflections.
crowds = {
    'faultline': ('736924.wav', .21, .87, .21, .94, .19),
    'ripples': ('859076.wav', .04, 1.01, .33, .53, .28),
    'breaker': ('736924.wav', .71, .97, .14, .78, .14),
    'petals': ('859076.wav', .18, .95, .25, .92, .08),
    'smoke': ('736924.wav', 1.17, .91, .29, .57, .12),
    'parallax': ('859076.wav', .09, .89, .36, .66, .31),
    'caldera': ('736924.wav', .08, 1.02, .22, .63, .18),
    'bedrock': ('736924.wav', .94, .84, .18, .98, .23),
    'glacier': ('859076.wav', .12, .98, .31, .65, .32),
    'iron': ('736924.wav', .43, .85, .34, .92, .11),
    'willow': ('736924.wav', 1.36, .87, .39, .58, .33),
    'wyrm': ('859076.wav', .05, .92, .16, .74, .23),
    'laurel': ('736924.wav', .27, .98, .12, 1.05, .26),
}

@lru_cache(None)
def read(name):
    path = Path(__file__).parent/'supporters'/name if '.' in name else audio/(name+'.mp3')
    raw = subprocess.check_output(['ffmpeg','-loglevel','error','-i',path,
        '-ar',str(rate),'-ac','1','-f','f32le','-'])
    x = np.frombuffer(raw,dtype='<f4')
    return x/np.sqrt(np.mean(x*x))

def render(theme, accents):
    lead, offset, speed, delay, claps, room = crowds[theme]
    t = np.arange(int(rate*1.88))/rate
    mix = np.zeros((len(t),2))
    def layer(name, start, pitch, gain, pan, skip=0, rise=.012):
        src = read(name)
        u = t-start
        wave = np.interp((skip+u*pitch)*rate,np.arange(len(src)),src,left=0,right=0)
        wave *= gain*np.clip(u/rise,0,1)
        mix[:] += wave[:,None]*np.sqrt([1-pan,1+pan])
    # Place two groups across the stands. Use independent stretches of
    # recorded applause so the room stays wide even with mono voices.
    idx = list(scenes).index(theme)
    side = .42 if idx%2 else -.42
    layer(lead,.025,speed,.86,side,offset,.13)
    second = '736924.wav' if lead=='859076.wav' else '859076.wav'
    layer(second,delay,1.03-speed*.11,.53,-side,.03,.16)
    for i,pan in enumerate([-.92,.92]):
        layer('hall.flac',i*.055,1,claps*.66,pan,(idx*.77+i*4.1)%10,.05)
    # Distinct dynamics for the stands, from hushed rooms to a stadium swell.
    if theme in ('smoke','willow','parallax'):
        mix *= (.32 + .68*np.exp(-((t-.71)/.38)**2))[:,None]
    elif theme in ('iron','bedrock','breaker'):
        mix *= (.36 + .64*np.maximum(0,np.cos((t-.12)*2*np.pi/.31)))[:,None]
    elif theme in ('laurel','wyrm','faultline'):
        mix *= np.clip(.38+t*.85,0,1)[:,None]
    if theme in ('petals','bedrock'):
        # A garden recital and a boardroom should have no stadium voices.
        mix.fill(0)
        layer('hall.flac',0,.94,.52,-.2,3,.08)
        if theme=='bedrock':
            mix *= np.maximum(0,np.cos(2*np.pi*(t-.13)/.61))[:,None]**5
    if theme=='breaker':
        # One short collective call, followed by the marching cadence.
        mix *= np.exp(-((t-.31)/.24)**2)[:,None]
    crowd = mix.copy()
    mix.fill(0)
    for i,(name,onset,pitch,gain) in enumerate(accents):
        layer(name,onset,pitch,gain,(-1)**i*.36)
    if theme=='parallax':
        # Whisper-like filtered air circling a rising glass resonance.
        rng = np.random.default_rng(137)
        mix *= .18
        for side in range(2):
            breath = np.convolve(rng.normal(size=len(t)),np.ones(10),mode='same')
            mix[:,side] += unit(breath)*np.exp(-((t-.35-side*.54)/.22)**2)*.35
            mix[:,side] += .4*np.sin(2*np.pi*((285+side*3)*t+63*t*t))*np.minimum(1,t*3)
    # Balance the two stems after room reflections and the end fade.
    # Keep voices and applause 6 dB below each venue effect, including
    # short impacts that would otherwise get buried under longer cheers.
    def room_mix(stem):
        wet = stem.copy()
        for seconds,level in [(.047,1),(.082,.72),(.133,.48),(.207,.29)]:
            n = int(seconds*rate)
            wet[n:] += stem[:-n,::-1]*room*level
        wet *= np.clip((1.88-t[:,None])/.58,0,1)**1.35
        return wet / np.sqrt(np.mean(wet**2))

    mix = room_mix(mix)
    if theme!='parallax':
        db = {'smoke':-12, 'willow':-14, 'petals':-10, 'bedrock':-9}.get(theme,-6)
        mix += 10**(db/20)*room_mix(crowd)
    mix = np.tanh(mix*.19)
    mix *= min(.87/np.max(abs(mix)),.14/np.sqrt(np.mean(mix**2)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2',
        '-i','-','-b:a','160k',audio/(theme+'-crowd.mp3')],input=mix.astype('<f4').tobytes(),check=True)


# Air turbulence bandwidth, room resonance, passing textures, arrival accents,
# and the supporters' response. Offsets in the last column start at the reveal.
venues = {
    'faultline': (130, 72, 'rock', 'rock thud rock', 'gear gear thud'),
    'ripples': (850, 215, 'dive.wav', 'splash bubbles splash', 'whistle dive.wav'),
    'breaker': (410, 60, 'sizzle', 'jolt whap jolt', 'relay relay gear'),
    'petals': (1900, 340, 'leaves', 'gust leaves leaves', 'glass leaves glass'),
    'smoke': (590, 143, 'gust', 'miss gust miss', 'wood wood miss'),
    'parallax': (240, 277, 'psyche', 'psyche shadow psyche', 'spoon spoon'),
    'caldera': (185, 53, 'blaze', 'gust blaze sizzle', 'buzzer relay sizzle'),
    'bedrock': (95, 89, 'rock', 'thud rock whap', 'boot boot bolt'),
    'glacier': (1350, 472, 'gust', 'gust splash glass', 'skate skate glass'),
    'iron': (330, 108, 'whap', 'whap thud whap', 'wood boot boot'),
    'willow': (360, 182, 'shadow', 'gust shadow shadow', 'chain bell'),
    'wyrm': (510, 83, 'gust', 'splash roar gust', 'shield shield roar'),
    'laurel': (630, 155, 'hall.flac', 'gust splash psyche', 'shutter shutter shutter'),
}

def unit(x):
    return x / max(1e-9, np.sqrt(np.mean(x*x)))

# Inharmonic impacts, air bursts and short mechanical double clicks.
def prop(name, rng):
    if name=='bird':
        t = np.arange(round(rate*.32))/rate
        return unit(np.sin(2*np.pi*(2100*t+1100*t*t)+5*np.sin(44*t))*
                    np.sin(np.pi*t/.32)**2)
    if name in ('boot','relay','bolt','skate','shutter','chain'):
        duration, width, spacing = {
            'boot': (.28,220,.036), 'relay': (.09,2900,.037),
            'bolt': (.34,920,.17), 'skate': (.48,4200,.21),
            'shutter': (.18,3300,.083), 'chain': (.27,6500,.075)
        }[name]
        t = np.arange(round(rate*duration))/rate
        x = np.zeros_like(t)
        for i in range(4 if name=='chain' else 2):
            u = np.maximum(0,t-spacing*i)
            noise = rng.normal(size=len(t))
            wave = np.convolve(noise,np.ones(int(rate/width)),mode='same')
            decay = duration/(3 if name=='skate' else 11)
            x += unit(wave)*np.exp(-u/decay)*np.minimum(u*1300,1)
        return unit(x*np.minimum(1,(duration-t)*100))
    freq, decay = {
        'gear': (1540,.09), 'wood': (455,.045), 'glass': (2114,.29),
        'spoon': (934,.41), 'bell': (540,.52), 'shield': (319,.17),
        'whistle': (1970,.12), 'buzzer': (390,.11)
    }[name]
    t = np.arange(int(6*decay*rate))/rate
    phase = 2*np.pi*freq*t
    if name=='whistle':
        x = np.sin(phase+2*np.sin(95*t)+13*np.sin(27*t))
    elif name=='buzzer':
        x = np.tanh(4*np.sin(phase))
    else:
        x = sum(np.sin(phase*r)*np.exp(-i*t/decay)/(i+1)
                for i,r in enumerate([1,1.53,2.71,4.18,5.31]))
    return unit(x*np.minimum(1,t*400)*np.exp(-t/decay))

def venue(theme, spec, seed):
    width, resonance, texture, entries, response = spec
    rng = np.random.default_rng(seed)
    t = np.arange(rate*10)/rate
    mix = np.zeros((len(t),2))
    for side in range(2):
        def air(hz):
            grid = np.arange(10*hz+1)/hz
            return unit(np.interp(t,grid,rng.normal(size=len(grid))))
        bed = air(width)*.68 + air(85)*.32
        bed += .28*np.sin(2*np.pi*resonance*t + .5*air(2))
        mix[:,side] = bed*(.24+.075*np.sin(2.4*t+side)+.035*air(3))

    def emit(sound, start, speed, volume, pan):
        src = read(sound) if sound in ('hall.flac','dive.wav') or (audio/(sound+'.mp3')).exists() else prop(sound,rng)
        start = round(start*rate)
        n = min(round(len(src)/speed),len(t)-start,int(rate*1.65))
        u = np.arange(n)/rate
        x = np.interp(np.arange(n)*speed,np.arange(len(src)),src)
        x *= np.clip(np.minimum(u/.006,(n/rate-u)/.09),0,1)
        mix[start:start+n] += x[:,None]*volume*np.sqrt([1-pan,1+pan])

    for i,start in enumerate([.18,1.24,3.12,4.85,6.24,8.52]):
        emit(texture,start,rng.uniform(.48,.87),.39 if i in (0,5) else .21,(-1)**i*.56)
    for i,sound in enumerate(entries.split()):
        start = 2 + i*1.6
        side = [-.5,.5,-.22][i]
        emit('miss',start, .8+i*.13,.35,side)
        emit(sound,start+.39,[.78,1.06,.94][i],.84,side)
    for i,sound in enumerate(response.split()):
        emit(sound,7.06+i*.31,1+i*.047,1.04,-.55+i*.32)
    extras = {
        'petals': [('bird',.45,1),('bird',.82,1.14),('bird',5.04,.84)],
        'breaker': [('boot',7.28,1),('boot',7.59,1),('boot',7.9,1)],
        'caldera': [('bubbles',.65,.52),('bubbles',4.9,.42)],
        'bedrock': [('gust',6.68,.65),('metal',7.73,.52)],
        'smoke': [('sizzle',7,.71),('whap',7.45,1.23),('sizzle',7.93,.85)],
        'faultline': [('boot',7.36,.91),('boot',7.66,.94)]
    }
    for sound,start,speed in extras.get(theme,[]):
        emit(sound,start,speed,.4 if sound=='bird' else .72,.24)
    dry = mix.copy()
    for lag,amount in [(.045,.23),(.121,.14),(.229,.085)]:
        n = int(rate*lag)
        mix[n:] += dry[:-n,::-1]*amount
    mix *= np.clip(np.minimum(t/.32,(9.85-t)/.72),0,1)[:,None]
    mix = .86*np.tanh(unit(mix)*.135)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2',
        '-i','-','-b:a','128k',audio/(theme+'-venue.mp3')],input=mix.astype('<f4').tobytes(),check=True)

if __name__ == '__main__':
    assert venues.keys() == scenes.keys() == crowds.keys()
    for i,(key, effects) in enumerate(scenes.items()):
        render(key,effects)
        venue(key,venues[key],i+100)
