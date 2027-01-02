"""Render original crowd stingers with local combat effects. Run from repo root."""
from pathlib import Path
import subprocess
import numpy as np

audio = Path('public/audio')
rate = 44100
# (sound, onset seconds, playback rate, level)
scenes = {
    'faultline': [('rock',0,.86,.86),('thud',.34,.86,.6),('thud',.54,.93,.52)],
    'ripples': [('splash',0,.85,1),('splash',.29,1.12,.86),('bubbles',.55,.91,.8)],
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
    'laurel': [('arena',0,1.07,.87),('arena',.3,.91,.75),('whap',.49,1.31,.44)],
}

def render(theme, accents):
    rng = np.random.default_rng(sum(map(ord,theme)))
    t = np.arange(int(rate*1.68))/rate
    mix = np.zeros_like(t)
    for name, delay, speed, level in accents:
        raw = subprocess.check_output(['ffmpeg','-loglevel','error','-i',audio/(name+'.mp3'),
                                       '-ar',str(rate),'-ac','1','-f','f32le','-'])
        sample = np.frombuffer(raw,dtype='<f4')
        mix += level*np.interp((t-delay)*rate*speed,np.arange(len(sample)),sample,left=0,right=0)
    # Several staggered rising and falling whoops over a wash of applause.
    crowd = np.zeros_like(t)
    for i in range(28):
        u = np.clip((t-rng.uniform(0,.49))/rng.uniform(.55,1.18),0,1)
        pitch = rng.uniform(155,410)*(1+.5*np.sin(np.pi*u)+.017*np.sin(44*t+i))
        phase = 2*np.pi*np.cumsum(pitch)/rate
        crowd += np.sin(np.pi*u)**2*(np.sin(phase)+.42*np.sin(2*phase)+.14*np.sin(3*phase))
    noise = rng.normal(size=t.size)
    air = np.convolve(noise,np.ones(12)/12,'same')
    mix += .027*crowd + .30*air*np.sin(np.pi*t/1.68)**1.5
    for start in rng.uniform(.04,1.37,62):
        mix += (.19*noise+.34*air)*np.exp(-90*np.abs(t-start))
    mix = np.tanh(mix)
    mix *= np.clip(t*200,0,1)*np.clip((1.68-t)*4,0,1)
    mix *= min(.86/np.max(abs(mix)), .137/np.sqrt(np.mean(mix**2)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1',
        '-i','-','-b:a','96k',audio/(theme+'-crowd.mp3')],input=mix.astype('<f4').tobytes(),check=True)

for key, effects in scenes.items():
    render(key,effects)
