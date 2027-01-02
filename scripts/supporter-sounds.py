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
    crowd = mix.copy()
    mix.fill(0)
    for i,(name,onset,pitch,gain) in enumerate(accents):
        layer(name,onset,pitch,gain,(-1)**i*.36)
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

    mix = room_mix(mix) + 10**(-6/20)*room_mix(crowd)
    mix = np.tanh(mix*.19)
    mix *= min(.87/np.max(abs(mix)),.14/np.sqrt(np.mean(mix**2)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','2',
        '-i','-','-b:a','160k',audio/(theme+'-crowd.mp3')],input=mix.astype('<f4').tobytes(),check=True)

for key, effects in scenes.items():
    render(key,effects)
