"""Three original sound studies; preserves chakra-opening.wav unchanged."""
import math, random, wave, struct
from pathlib import Path
SR, DURATION = 48000, 6.8
N = int(SR * DURATION)
ROOT = Path(__file__).resolve().parents[1]

def render(name, notes, air_gain, shimmer=False):
    left, right = [0.] * N, [0.] * N
    def add(i, value, pan=0):
        left[i] += value * math.sqrt((1-pan)/2)
        right[i] += value * math.sqrt((1+pan)/2)
    for start, duration, freq, gain, pan, attack in notes:
        for j in range(min(int(duration*SR), N-int(start*SR))):
            t = j / SR
            env = (1-math.exp(-t/attack))*math.exp(-t/(duration*.29))*min(1,(duration-t)/.3)
            partial = .19 if shimmer else .07
            value = math.sin(2*math.pi*freq*t) + partial*math.sin(2*math.pi*freq*2.009*t)*math.exp(-t*2)
            add(int(start*SR)+j, gain*env*value, pan)
    rng=random.Random(73)
    low=slow=0.
    for i in range(N):
        t=i/SR
        noise=rng.uniform(-1,1)
        low += .045*(noise-low); slow += .008*(noise-slow)
        swell=math.exp(-((t-2.25)/.85)**2)+.4*math.exp(-((t-4.4)/.45)**2)
        add(i,(low-slow)*air_gain*swell,.2*math.sin(t))
    dl,dr=left[:],right[:]
    for delay,gain in [(.083,.16),(.139,.12),(.227,.08),(.359,.05),(.487,.035)]:
        offset=int(delay*SR)
        for i in range(offset,N):
            left[i]+=dr[i-offset]*gain;right[i]+=dl[i-offset]*gain
    peak=max(max(map(abs,left)),max(map(abs,right)))
    # Match perceived energy across the choices, with a conservative peak cap.
    rms=math.sqrt(sum(a*a+b*b for a,b in zip(left,right))/(N*2))
    scale=min(.5/peak,.035/rms)
    pcm=bytearray(); energy=0
    for i in range(N):
        fade=min(1,i/(SR*.02),(N-1-i)/(SR*.65))
        for channel in (left,right):
            value=channel[i]*scale*fade;energy+=value*value
            pcm.extend(struct.pack('<h',round(value*32767)))
    path=ROOT/'public/audio'/f'chakra-opening-{name}.wav'
    with wave.open(str(path),'wb') as out:
        out.setnchannels(2);out.setsampwidth(2);out.setframerate(SR);out.writeframes(pcm)
    print(name, 'peak',round(20*math.log10(peak*scale),1),'RMS',round(20*math.log10(math.sqrt(energy/(N*2))),1))

# Spacious, low-register warmth with one restrained glass accent.
render('warm-bloom',[(0,2.8,196,.14,0,.12),(.2,2.9,294,.07,-.2,.22),(.65,2.5,392,.055,.2,.19),(1.2,2.3,784,.022,0,.06),(2.7,3.7,392,.075,-.15,.3),(2.8,3.7,588,.04,.15,.3),(4.65,2.0,784,.025,.1,.12)],.07)
# Delicate ascending droplets tracing the eight panes, resolving as they rise.
render('glass-ripple',[(0,2.0,261.63,.1,0,.045)]+[(.15+i*.135,2.0,f,.038,(-1 if i%2 else 1)*.3,.025) for i,f in enumerate([523.25,659.25,783.99,1046.5,1174.66,1318.51,1567.98,2093])]+[(2.75,3.5,523.25,.05,-.15,.12),(2.8,3.4,783.99,.035,.15,.12),(4.8,1.9,1046.5,.018,0,.09)],.04,True)
# Minimal breath and a slow two-note signature, deliberately less musical motion.
render('quiet-orbit',[(0,2.1,329.63,.1,-.1,.16),(.55,2.3,493.88,.045,.1,.2),(1.15,2.0,987.77,.02,.25,.13),(2.6,3.8,329.63,.055,-.2,.4),(2.75,3.7,659.25,.04,.2,.35),(4.7,2,493.88,.035,0,.14)],.14)
