"""Garden Breeze: original 16-bar 84 BPM composition approved for Cozy Room.
Rendering uses TimGM6mb (GPL-2), a locally installed instrument soundfont; no soundfont or private assets are included.
"""
import ctypes as C, ctypes.util, math, random, wave
import numpy as np
from pathlib import Path
import argparse
random.seed(26)
SR=44100; bpm=84; beat=60/bpm; length=16*4*beat; events=[]
def note(ch,key,start,duration,vel):
    at=max(0,start*beat + random.uniform(-.009,.009))
    events.extend([(int(at*SR),1,ch,key,vel),(int((at+duration*beat)*SR),0,ch,key,0)])
# Close-spaced voicings, open fifth bass, tiny variations in touch and timing.
chords=[
 (41,48,[57,60,64]),(40,48,[55,60,64]),(38,45,[57,60,65]),(43,50,[58,62,65]),
 (46,53,[57,62,65]),(45,52,[57,60,64]),(43,50,[55,58,62]),(48,55,[58,62,64]),
 (41,48,[57,60,65]),(45,52,[57,60,64]),(46,53,[57,62,65]),(43,50,[58,62,65]),
 (38,45,[57,60,65]),(46,53,[58,62,65]),(48,55,[58,62,64]),(41,48,[57,60,65])]
melody=[
 [(0,69,1.22),(1.5,72,.67),(2.5,74,.64),(3.25,72,.57)],
 [(0,67,1.3),(2,69,.8),(3,65,.73)],
 [(0,69,.83),(1,72,.82),(2,77,1.36)],
 [(0,74,.8),(1,72,.7),(2,67,1.5)],
 [(0,70,1.25),(1.5,72,.67),(2.5,74,1.25)],
 [(0,72,.82),(1,69,1.67),(3,67,.74)],
 [(0,65,1.05),(1.5,67,.73),(2.5,69,1.25)],
 [(0,67,1.2),(1.5,65,1.65)],
 [(0,72,1.17),(1.5,74,.63),(2.5,77,.92)],
 [(0,76,1.1),(1.5,72,.8),(3,69,.72)],
 [(0,74,.7),(1,77,1.2),(2.5,79,1.2)],
 [(0,74,.85),(1,72,.7),(2,70,1.55)],
 [(0,69,1.2),(1.5,72,.67),(2.5,77,.82)],
 [(0,74,.78),(1,72,.8),(2,70,1.55)],
 [(0,67,.83),(1,69,.73),(2,72,.86),(3,67,.75)],
 [(0,65,2.25),(2.75,69,.67),(3.5,67,.34)],
]
for i,(bass, fifth, v) in enumerate(chords):
    t=i*4
    note(0,bass,t,.98,44+(i%3))
    note(0,fifth,t+1.5,.82,37)
    note(0,v[0],t+.52,.83,35)
    note(0,v[1],t+1.02,.91,38)
    note(0,v[2],t+2.05,.78,39)
    note(0,v[1],t+2.97,.76,35)
    if i in (3,7,11,15):
        note(0,v[0],t+3.45,.44,31)
    for j,(st,k,dur) in enumerate(melody[i]):
        note(0,k,t+st,dur,54+int(4*math.sin(i*.6+j*.65))+(3 if st==0 else 0))
    # Barely audible nylon plucks accent the empty space, rather than doubling every melody note.
    if i%2==0:
        note(1,v[0],t+.05,1.7,29)
        note(1,v[2],t+2.0,1.45,27)
    if i in (3,7,11,15):
        note(2, v[2]+12,t+2.01,.4,25)
# Render actual sample-based soft piano, nylon guitar and one delicate bell with FluidSynth.
lib=C.CDLL(ctypes.util.find_library('fluidsynth'))
def fn(name,rest,args):
    f=getattr(lib,name); f.restype=rest; f.argtypes=args; return f
ptr=C.c_void_p; ii=C.c_int; dbl=C.c_double; st=C.c_char_p
settings=fn('new_fluid_settings',ptr,[])()
fn('fluid_settings_setnum',ii,[ptr,st,dbl])(settings,b'synth.sample-rate',SR)
fn('fluid_settings_setnum',ii,[ptr,st,dbl])(settings,b'synth.gain',0.75)
synth=fn('new_fluid_synth',ptr,[ptr])(settings)
sid=fn('fluid_synth_sfload',ii,[ptr,st,ii])(synth,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)
assert sid>=0
program=fn('fluid_synth_program_select',ii,[ptr,ii,ii,ii,ii])
cc=fn('fluid_synth_cc',ii,[ptr,ii,ii,ii])
for ch,prog,volume,pan in [(0,0,101,62),(1,24,73,48),(2,8,61,78)]:
    assert program(synth,ch,sid,0,prog)==0
    for controller,value in [(7,volume),(10,pan),(91,23),(93,9)]:cc(synth,ch,controller,value)
on=fn('fluid_synth_noteon',ii,[ptr,ii,ii,ii]);off=fn('fluid_synth_noteoff',ii,[ptr,ii,ii])
render=fn('fluid_synth_write_float',ii,[ptr,ii,ptr,ii,ii,ptr,ii,ii])
cycle=round(length*SR); samples=cycle*4; audio=np.zeros((samples,2),dtype=np.float32); pos=0
def draw(end):
    global pos
    if end>pos:
        a=audio[pos:end];assert render(synth,end-pos,a.ctypes.data,0,2,a.ctypes.data,1,2)==0;pos=end
for sample,kind,ch,k,v in sorted((at+cycle*rep,kind,ch,k,v) for rep in range(4) for at,kind,ch,k,v in events):
    draw(sample)
    on(synth,ch,k,v) if kind else off(synth,ch,k)
draw(samples)
fn('delete_fluid_synth',None,[ptr])(synth);fn('delete_fluid_settings',None,[ptr])(settings)
# Capture one exact middle cycle with all previous notes' decay present.
# The next cycle is an actual continuous synthesis, not an artificial fade.
# Blend its first 45 ms into the first 45 ms of the middle cycle, ensuring
# the end-to-start transition preserves the original next-sample continuity.
loop=audio[cycle*2:cycle*3].copy()
n=round(.045*SR)
w=(.5-.5*np.cos(np.pi*np.arange(n,dtype=np.float64)/(n-1)))[:,None]
loop[:n]=audio[cycle*3:cycle*3+n]*(1-w)+loop[:n]*w
loop*=.78/max(float(np.max(np.abs(loop))),.0001)
parser=argparse.ArgumentParser()
parser.add_argument('--output',type=Path,default=Path('garden-breeze-render'))
args=parser.parse_args();args.output.mkdir(parents=True,exist_ok=True)
for gain in [1,.12,.24,.50,.75]:
 suffix='' if gain==1 else '-'+str(round(gain*100))
 pcm=(loop*gain*32767).astype('<i2')
 with wave.open(str(args.output/('garden-breeze-loop'+suffix+'.wav')),'wb') as w:
  w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(pcm.tobytes())
print('loop samples',cycle,'seconds',cycle/SR,'peak',float(np.max(np.abs(loop))), 'boundary step',float(np.max(np.abs(loop[0]-loop[-1]))))
