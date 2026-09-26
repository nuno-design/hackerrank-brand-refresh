"""Original procedural sound for Chakra's 5.1-second entrance, with a soft tail."""
import math, random, wave, struct
from pathlib import Path
SR, DURATION = 48000, 6.8
N = int(SR * DURATION)
l, r = [0.0] * N, [0.0] * N
rng = random.Random(42)
def add(i, v, pan=0):
    l[i] += v * math.sqrt((1-pan)/2)
    r[i] += v * math.sqrt((1+pan)/2)
def tone(start, duration, freq, gain, pan=0, attack=.025):
    for j in range(int(duration*SR)):
        i = int(start*SR)+j
        if i >= N: break
        t=j/SR
        env=(1-math.exp(-t/attack))*math.exp(-t/(duration*.24))
        env *= min(1, (duration-t)/.15)
        # Slightly inharmonic upper partials suggest resonant glass.
        v=math.sin(2*math.pi*freq*t)+.16*math.sin(2*math.pi*freq*2.003*t)*math.exp(-t*3)+.045*math.sin(2*math.pi*freq*4.17*t)*math.exp(-t*6)
        add(i, gain*env*v, pan)
# A warm, tactile beginning, without a hard transient.
tone(.02, 1.8, 220, .17, attack=.045)
tone(.06, 1.8, 440, .06, .1, .06)
# Accelerating light glints follow the solid-to-outline reveal.
for start, freq, pan in [(.30,880,-.35),(.64,1100,.25),(.90,1320,-.2),(1.10,1760,.35),(1.25,2200,0)]:
    tone(start, 1.7, freq, .035, pan, .018)
# Air movement expands, then gently pans right as the sculpture docks.
low=slow=phase=0.0
for i in range(N):
    t=i/SR
    noise=rng.uniform(-1,1)
    low += .10*(noise-low)
    slow += .015*(noise-slow)
    swell=math.exp(-((t-2.10)/.85)**2)*.09
    dock=math.exp(-((t-4.35)/.42)**2)*.045
    phase += 2*math.pi*(240+160*math.exp(-((t-1.7)/.8)**2))/SR
    airy=(low-slow)*(swell+dock)
    body=math.sin(phase)*math.exp(-((t-2.0)/.75)**2)*.018
    pan=.35*math.tanh((t-3.95)*2)
    add(i,airy+body,pan)
# An open fifth and ninth resolve the full glass form; a quiet landing.
for f,g,p in [(440,.065,-.2),(660,.045,.2),(990,.022,0)]:
    tone(2.75,3.6,f,g,p,.12)
tone(4.85,1.85,660,.035,.25,.055)
# Diffuse stereo reflections; no obvious repeating echo.
dry_l,dry_r=l[:],r[:]
for delay,gain in [(.071,.14),(.113,.11),(.179,.085),(.263,.065),(.397,.045),(.541,.03)]:
    offset=int(delay*SR)
    for i in range(offset,N):
        l[i]+=dry_r[i-offset]*gain
        r[i]+=dry_l[max(0,i-offset-137)]*gain
peak=max(max(map(abs,l)),max(map(abs,r)))
scale=.50/peak
pcm=bytearray()
energy=0
for i in range(N):
    fade=min(1,i/(SR*.012),(N-1-i)/(SR*.5))
    for channel in (l,r):
        v=channel[i]*scale*fade
        energy+=v*v
        pcm.extend(struct.pack('<h',round(v*32767)))
output=Path(__file__).resolve().parents[1]/'public/audio/chakra-opening.wav'
with wave.open(str(output),'wb') as out:
    out.setnchannels(2);out.setsampwidth(2);out.setframerate(SR);out.writeframes(pcm)
print(f'{output}\n{DURATION}s stereo, 48 kHz, peak -6.0 dBFS, RMS {20*math.log10(math.sqrt(energy/(N*2))):.1f} dBFS')
