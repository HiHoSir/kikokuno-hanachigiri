import numpy as np, re, pathlib, sys, subprocess, warnings, json, math
from scipy.io import wavfile
from scipy import signal, ndimage
from functools import lru_cache
from main_theme_score import bpm,theme,harmony
warnings.filterwarnings('ignore',category=wavfile.WavFileWarning)
S=44100
D={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(s):
 m=re.fullmatch(r'([A-G])([#b]?)([0-9])',s)
 return (int(m[3])+1)*12+D[m[1]]+(1 if m[2]=='#' else -1 if m[2]=='b' else 0)
# time, comparative arrangement, mix. The upper line is the familiar theme;
# individual section parts have their own rests, entries, envelopes and articulation.
tempo_plan={
 'menu':(73, ['oboe','violin','violin','oboe'],.095,.31,.86),
 'opening':(88,['violin','violin'],.102,.33,.85),
 'home':(78,['clar','oboe','violin','clar'],.084,.26,.68),
 'field':(88,['oboe','horn','violin','oboe'],.059,.28,.77),
 'lake':(93,['oboe','clar','violin','oboe'],.092,.28,.72),
 'battle':(126,['horn','violin','horn','violin'],.119,.27,.98),
}
# Filled thirds and moving suspensions beneath the pentatonic line.
voicing={
 'Dm':'A3 D4 F4 A4','Bb':'Bb3 D4 F4 A4','A5':'A3 C#4 E4 Bb4',
 'F':'A3 C4 F4 G4','Gm':'Bb3 D4 G4 A4','G':'G3 B3 D4 A4',
 'C':'G3 C4 E4 G4','D5':'A3 D4 E4 A4','Em':'G3 B3 E4 F#4',
 'D':'A3 D4 F#4 A4','Bm':'F#3 B3 D4 F#4','G5':'G3 B3 D4 A4',
 'Am':'A3 C4 E4 G4','B5':'F#3 B3 F#4 C5',
}
voice={k:tuple(map(midi,p.split())) for k,p in voicing.items()}
# pan, overall RMS trim, release(s), nominal attack(s), stereo width, late send
config={
 'violin':(-.34,.111,.155,.024,.30,.25), 'viola':(.27,.082,.163,.033,.27,.29),
 'cello':(.43,.122,.166,.042,.32,.29), 'spic':(.32,.105,.095,.008,.32,.22),
 'pizz':(.45,.075,.133,.004,.28,.22), 'oboe':(-.08,.106,.076,.022,.22,.22),
 'clar':(.08,.110,.096,.029,.22,.24), 'bassoon':(.12,.090,.119,.029,.25,.30),
 'flute':(-.11,.076,.070,.021,.25,.21), 'harp':(.55,.076,.290,.004,.36,.25),
 'horn':(-.44,.111,.177,.032,.32,.34), 'horns':(-.42,.097,.093,.012,.32,.30),
 'trom':(.32,.071,.148,.046,.25,.32), 'timp':(-.06,.110,.227,.005,.25,.28),
 'drum':(.15,.088,.260,.005,.36,.23),
 'trumpet':(.25,.108,.148,.029,.27,.35),
}
@lru_cache(None)
def load(f,kind):
 sr,a=wavfile.read(f);a=a.astype('float32')
 if a.ndim==1:a=np.stack([a,a],axis=-1)
 if sr!=S:a=signal.resample_poly(a,S//math.gcd(S,sr),sr//math.gcd(S,sr),axis=0)
 a=a[:int(S*5)]
 a=signal.sosfilt(signal.butter(2,29 if kind in ['timp','drum','cello','spic','trom'] else 57,fs=S,btype='highpass',output='sos'),a,axis=0)
 # Preserve attack character but don't let sampled air or bow scrape dominate.
 lp={'violin':7400,'oboe':6200,'clar':6500,'flute':5550,'horn':6250,'trom':5900,'trumpet':6300}.get(kind)
 if lp:a=signal.sosfilt(signal.butter(2,lp,fs=S,btype='lowpass',output='sos'),a,axis=0)
 v=np.max(np.abs(a[:int(S*.68)]),axis=1)
 ix=int(np.argmax(v>np.max(v)*(.055 if kind in ['timp','pizz','spic','harp'] else .067)))
 a=a[max(0,ix-int(S*.016)):]
 n=min(len(a),int(S*.98));power=ndimage.uniform_filter1d(np.mean(a[:n]**2,axis=1),size=min(n,int(S*.145)))
 a=a/max(1.e-9,float(np.sqrt(np.max(power))))
 return a
# VSCO uses C3 for MIDI 60 in these section banks; Harp uses the standard C4.
samples={k:[] for k in config}
for kind in config:
 for f in sorted(pathlib.Path('sample',kind).glob('*.wav')):
  m=re.search(r'(?:^|_)([A-G]#?\d)(?=_|\.)',f.name)
  dyn=1+int(bool(re.search(r'v[23]|_f_',f.name)))
  if kind=='timp':
   if not f.name.startswith('Timpani'):continue
   # Find drum's own center, for retuning minimally to the orchestral root.
   a=load(f,kind);x=a[int(S*.026):int(S*.32)].mean(axis=1)
   spec=np.abs(np.fft.rfft(x*np.hanning(len(x)),S*2));idx=int(np.argmax(spec[100:370]))+100
   root=69+12*np.log2((idx*.5)/440)
  elif kind=='drum':root=60
  elif not m:continue
  else:root=midi(m[1])+(0 if kind=='harp' else 12)
  samples[kind].append((root,dyn,f))
 assert samples[kind],kind
print('sample counts:',{k:len(v) for k,v in samples.items()},flush=True)
def circ_add(dst,x,a,loop):
 N=len(dst)
 if a<0:
  if loop:circ_add(dst,x[:-a],N+a,True)
  x=x[-a:];a=0
 if a>=N:
  if loop:circ_add(dst,x,a%N,True)
  return
 l=min(len(x),N-a)
 dst[a:a+l]+=x[:l]
 if l<len(x) and loop:circ_add(dst,x[l:],0,True)
def nearest(n,reference,lo,hi):return min((i for i in range(lo,hi+1) if i%12==n%12),key=lambda i:abs(i-reference))
step=60/bpm;length=round(S*step*4*24)
mix=np.zeros((length,2));room=np.zeros_like(mix)
rng=np.random.default_rng(361788)
def add(kind,note,b,dur,gain,*,pan=None,arc=.31):
 cp,g,release,attack,width,send=config[kind]
 fam=2 if gain>.80 else 1
 n=(midi(note) if isinstance(note,str) else note)
 tup=(samples[kind][rng.integers(len(samples[kind]))] if kind=='drum' else min(samples[kind],key=lambda x:abs(x[0]-n)+(.38 if x[1]!=fam else 0)+rng.uniform(0,.13)))
 root,_,f=tup
 rate=2**((n-root)/12) if kind!='drum' else rng.uniform(.97,1.04)
 if kind=='timp' and not .76<rate<1.26:rate=1
 a=load(f,kind)
 dur*=step
 if kind not in ('harp','spic','pizz','timp','drum','horns'):
  attack=max(.013,min(attack,dur*.20));release=max(.052,min(release,dur*.49))
 t=np.arange(min(round((dur+release)*S),int((len(a)-2)/rate)))/S
 if len(t)<30:return
 left=np.interp(t*S*rate,np.arange(len(a)),a[:,0]);right=np.interp(t*S*rate,np.arange(len(a)),a[:,1])
 mid=(left+right)*.5;ds=(left-right)*.5*width
 pp=(cp if pan is None else pan)+rng.uniform(-.019,.019)
 x=np.stack(((mid+ds)*np.sqrt(.5*(1-pp)),(mid-ds)*np.sqrt(.5*(1+pp))),axis=1)
 env=np.sin(.5*np.pi*np.minimum(1,t/attack))**2
 env*=np.cos(.5*np.pi*np.clip((t-dur)/release,0,1))**2
 env*=1-arc+arc*np.sin(np.pi*.83*np.minimum(1,t/max(.3,dur))+.23)
 k=min(100,len(t));env[-k:]*=np.linspace(1,0,k)
 x*=env[:,None]*(g*gain*rng.uniform(.96,1.04))
 pos=round(S*(b*step+rng.uniform(-.010,.014)))
 if b<.06:pos=max(22,pos)
 circ_add(mix,x,pos,True);circ_add(room,x*send,pos,True)
def oct(n,ref,lo,hi):return nearest(n,ref,lo,hi)
for m, (ch,line) in enumerate(zip(harmony,theme.splitlines(),strict=True)):
 pulse=m*4;rk,l,middle,up,bright=map(midi,ch.split())
 clim=16<=m<=22
 power=[.89,.91,.96,.88,.90,.95,.98,.85,.99,1.02,1.03,.93,.99,1.03,1.08,.99,1.08,1.14,1.16,1.10,1.21,1.16,1.10,.89][m]
 t=0
 for j,event in enumerate(line.split()):
  note,d=event.split(':');d=float(d)
  if note!='-':
   n=midi(note);a=power*(.99 if j==0 else .86 if d>=.9 else .69)
   if m<4:
    add('oboe',n,pulse+t,.91*d,a)
    if j==0 or d>=1:add('violin',n,pulse+t+.019,.88*d,.61*a,pan=-.39)
   else:
    add('violin',n,pulse+t,.95*d,a,pan=-.31)
    if m in (4,5,8,9,10,12,13) and (j==0 or j==2):
     add('flute',n,pulse+t+.016,.87*d,a*.48)
   if m>=8 and (j==0 or d>=.87):
    add('horn',oct(n,n-12,58,79),pulse+t+.024,.92*d,a*(.88 if clim else .59),arc=.47)
   if clim and (j==0 or j==3 or d>=1):
    add('trumpet',oct(n,n,67,88),pulse+t+.009,.89*d,a*(.80 if m in (18,20,21) else .63),arc=.28)
  t+=d
 assert abs(t-4)<.001,(m,t)
 # Deeper sonority follows the actual bass line; don't just double the top at every octave.
 add('cello',rk,pulse+.01,3.48,.80*power,arc=.55)
 if m in [0,1,2,4,6,8,9,10,12,13,14,16,17,18,19,20,21,22,23]:
  add('bassoon',rk+12,pulse+.055,2.9,.49*power,arc=.45)
 if 4<=m<=22:
  for beat,n in [(.65,rk+12),(1.49,rk+19),(2.44,rk+12),(3.23,rk+19)][:2 if m%4==3 else 4]:
   add('spic',n,pulse+beat,.33,(.49 if clim else .39)*power,arc=.18)
 add('viola',oct(l,57,52,65),pulse+.044,3.49,.58*power,arc=.52)
 add('viola',oct(middle,62,55,70),pulse+.14,1.72,.49*power,pan=.24,arc=.45)
 add('viola',oct(up,63,56,73),pulse+1.92,1.46,.56*power,pan=.36,arc=.40)
 if m in (0,1,2,3,4,5,8,10,11,12,14,15,16,17,19,22,23):
  for j,(off,pitch) in enumerate([(0.05,rk+24),(.46,l),(.88,up),(1.39,bright),(2.28,middle),(3.07,up)]):
   if m%4==3 and j>=4:break
   add('harp',oct(pitch,pitch,48,86),pulse+off,.78,(.63 if m<4 else .48)*power,arc=.17)
 if m>=7 and m not in (11,23):
  add('horn',oct(up,63,54,72),pulse+.18,1.24,.69*power,pan=-.42,arc=.50)
  add('horn',oct(middle,61,53,72),pulse+1.84,1.54,.62*power,pan=-.24,arc=.50)
 if clim or m in (7,12,15):
  add('trom',rk+12,pulse+.027,1.49,(.73 if clim else .54)*power,arc=.54)
  add('timp',rk+12,pulse+.04,.63,(.78 if clim else .55)*power,arc=.19)
  if m in (15,19,20,22):
   add('timp',rk+19,pulse+2.59,.53,.62*power,arc=.16)
   add('timp',rk+12,pulse+3.32,.38,.74*power,arc=.16)
 if m in (8,9,11,12,14,16,17,21):
  add('violin',oct(up,68,62,78),pulse+.68,1.17,.45*power,pan=-.45,arc=.49)
  add('violin',oct(bright,69,62,78),pulse+2.14,1.47,.46*power,pan=-.41,arc=.50)
 # Horn's answer responds to the rests, not the primary melody attacks.
 tails={3:('A4','E4'),7:('D4','E4'),11:('A4','B4'),15:('F#4','A4'),19:('E4','A4'),23:('F#4','D4')}
 if m in tails:
  h,n=tails[m]
  add('horn',h,pulse+2.51,.63,.53*power,pan=-.40,arc=.42)
  add('horn',n,pulse+3.28,.57,.50*power,pan=-.33,arc=.44)
rr=np.random.default_rng(309)
for ch in (0,1):
 T=np.arange(round(S*1.62))/S
 ir=rr.standard_normal(len(T))*np.exp(-T*4.35)*np.minimum(1,np.maximum(0,(T-.048)*14))*.018
 ir=signal.sosfilt(signal.butter(2,[125,4700-ch*600],fs=S,btype='bandpass',output='sos'),ir)
 for sec,vol in [(.023,.24),(.043,.19),(.071,.17),(.096,.12),(.137,.076),(.188,.047)]:
  ir[round(S*(sec+rr.uniform(-.004,.004)))]+=vol
 for k,g in [(ch,.70),(1-ch,.44)]:
  v=signal.fftconvolve(room[:,k],ir)*g
  mix[:,ch]+=v[:length];mix[:len(v)-length,ch]+=v[length:]
mix=signal.sosfilt(signal.butter(2,38,fs=S,btype='highpass',output='sos'),mix,axis=0)
mix*=.103/max(float(np.sqrt(np.mean(mix**2))),1e-8)
mix=.90*np.tanh(mix/.90)
seam=(mix[0]+mix[-1])*.5
for v in (mix,mix[::-1]):
 w=np.linspace(1,0,130)[:,None];v[:130]=v[:130]*(1-w)+seam*w
wavfile.write('out/main-theme.wav',44100,np.int16(mix*32767))
subprocess.run(['ffmpeg','-v','error','-y','-i','out/main-theme.wav','-c:a','libmp3lame','-q:a','3','out/main-theme.mp3'],check=True)
print('seconds:',len(mix)/S,'peak:',float(np.max(np.abs(mix))),'RMS:',20*np.log10(np.sqrt(np.mean(mix**2))),flush=True)
