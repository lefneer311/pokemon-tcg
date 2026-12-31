"""Original impact effects. Run from repository root with numpy and ffmpeg."""
import subprocess
import numpy as np

rate = 44100
rng = np.random.default_rng(115)
t = np.arange(round(.95*rate))/rate
noise = rng.standard_normal(t.size)
def low(width):
    return np.convolve(noise, np.ones(width)/np.sqrt(width), 'same')
def tone(hz):
    return np.sin(2*np.pi*np.cumsum(hz+0*t)/rate)
def burst(at, decay):
    u = np.maximum(0,t-at)
    return np.minimum(1,u*900)*np.exp(-decay*u)
def write(name, wave, duration):
    wave = np.tanh(wave[:round(duration*rate)])
    wave *= np.minimum(1,t[:len(wave)]*900)
    wave[-1100:] *= np.linspace(1,0,1100)
    wave *= min(.84/np.max(abs(wave)),.135/np.sqrt(np.mean(wave**2)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1',
                    '-i','-','-b:a','96k','public/audio/'+name+'.mp3'],input=wave.astype('<f4').tobytes(),check=True)

air, sand, rumble = low(12), low(4), low(155)
punch = tone(65+180*np.exp(-40*t))*burst(0,14)
crack = sand*burst(0,44)
write('thud', punch+.45*crack+.42*rumble*burst(.03,11),.38)
write('whap', .72*punch+crack+air*burst(.043,32),.29)
write('miss', air*burst(.01,10)*np.sin(14*t),.33)
write('guard', .32*punch+.6*crack+sum(tone(f) for f in [410,611,980])*burst(.01,15)*.24,.38)
for name, speed in [('jolt',29),('sizzle',15)]:
    gate = (tone(speed+7*air)>.15)*.74+.26
    sparks = sum(burst(u,100) for u in rng.uniform(0,.44,19))
    buzz = tone(115+38*noise+950*np.exp(-14*t))
    write(name, .6*punch+gate*(buzz+.48*noise)*burst(0,5)+sparks*noise*.18,.56)
stones = sum((tone(f)+air)*burst(u,47) for u,f in zip(rng.uniform(.03,.54,28),rng.uniform(120,860,28)))
write('rock', (.9*rumble+tone(45+88*np.exp(-15*t)))*burst(0,4)+stones*.32+crack,.89)
drops = sum(tone(f*(1+np.clip((t-u)*16,0,1)))*burst(u,38) for f,u in zip(rng.uniform(280,1300,30),rng.uniform(.04,.54,30)))
write('splash', .5*punch+.6*air*burst(.02,6)+.3*sand*burst(.09,8)+.35*drops,.69)
write('blaze', (rumble+.45*air)*burst(0,4)+.7*punch+.3*noise*burst(.15,8),.74)
write('leaves', sum((sand+.45*air)*burst(i,26) for i in [0,.05,.13,.24,.29])+.42*punch,.46)
write('psyche', .3*crack+sum(tone(f+1350*np.exp(-10*t))*burst(u,6) for f,u in [(393,0),(587,.06),(785,.12)])*.45,.71)
write('metal', crack+.4*punch+sum(tone(f)*burst(.005,8)*.26 for f in [625,952,1607,2236]),.58)
write('shadow', (.6*rumble+tone(42+360*np.exp(-12*t)))*burst(.01,5),.68)
write('roar', (tone(87+34*tone(23))+.64*rumble+.22*air)*burst(0,4)+punch,.85)
write('gust', .55*punch+air*(burst(.02,11)+burst(.13,10)),.48)
write('bubbles', drops*.45+.32*rumble*burst(0,9),.68)

# Short arena swell with a low drum transient, dispersed voices and applause.
crowd = np.zeros_like(t)
for i in range(80):
    pitch = rng.uniform(176,430)*(1+.15*t+.04*np.sin(t*16+i))
    crowd += (tone(pitch)+.33*tone(2*pitch))*np.sin(t*rng.uniform(3,13)+i)
crowd = (crowd*.05+air*.42+sand*.12)*np.sin(np.pi*t/.95)**1.4
write('arena', .72*punch+crowd,.95)
