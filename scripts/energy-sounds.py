"""Generate short attachment cues with a shared paper snap. Requires NumPy and FFmpeg."""
from pathlib import Path
import subprocess
import numpy as np

rate = 44100
t = np.arange(round(.49*rate))/rate
rng = np.random.default_rng(8341)
noise = rng.normal(size=len(t))

def air(width):
    return np.convolve(noise, np.ones(width)/np.sqrt(width), 'same')

def strike(start, decay, rise=.002):
    u = np.maximum(0, t-start)
    return (1-np.exp(-u/rise))*np.exp(-u/decay)

def ring(hz):
    return np.sin(2*np.pi*np.cumsum(hz+0*t)/rate)

def drop(start, hz):
    return ring(hz*(1+.92*(1-np.exp(-np.maximum(t-start,0)*39))))*strike(start,.038)

snap = .24*air(4)*strike(0,.009) + .38*ring(176+410*np.exp(-t*104))*strike(.009,.023)
def write(name, sound):
    x = np.tanh(snap+sound)
    x[-1800:] *= np.linspace(1,0,1800)
    x *= min(.79/abs(x).max(), .108/np.sqrt(np.mean(x*x)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),
        '-ac','1','-i','-','-b:a','112k',Path('public/audio')/('energy-'+name+'.mp3')],
        input=x.astype('<f4').tobytes(),check=True)

# Foliage, ignition, and a pair of falling droplets.
write('grass',air(7)*sum(.21*strike(x,.032,.009) for x in [.02,.055,.12,.145,.2])
      +.13*ring(970+2300*t)*strike(.072,.064,.021))
write('fire',(.48*air(92)+.16*air(9))*strike(.01,.093,.028)
      +sum(.24*noise*strike(x,.004) for x in [.051,.104,.18,.24]))
write('water',.5*drop(.021,390)+.33*drop(.123,690)+.1*air(25)*strike(.01,.08))
write('lightning',sum((.36*noise+.28*np.sign(ring(180-370*t)))*strike(x,.012)
      for x in [.018,.042,.098,.119,.165])+.09*air(3)*strike(.01,.08))
write('fighting',(.85*ring(82+152*np.exp(-t*23))+.31*air(65))*strike(.022,.056)
      +.3*air(9)*strike(.076,.017))
write('psychic',sum(.17*ring(hz+235*np.sin(11*t))*strike(.025,.12,.024) for hz in [543,554,1086]))
write('darkness',(.45*air(185)+.32*ring(74+218*np.exp(-t*18)))*strike(.014,.12,.035)
      +.15*air(11)*strike(.124,.054))
write('metal',sum(.21*ring(f)*strike(.025,.12) for f in [867,2130,3472])
      +.28*air(3)*strike(.083,.009))
write('colorless',.31*air(12)*strike(.019,.056,.012)+.23*ring(1260)*strike(.048,.066))
write('multi',sum(.24*ring(f)*strike(i*.036+.02,.085) for i,f in enumerate([620,1433,2361,3370]))
      +.17*air(18)*strike(.013,.091,.019))
