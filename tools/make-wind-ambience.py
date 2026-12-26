import numpy as np
from scipy import signal
import subprocess, pathlib, argparse
parser=argparse.ArgumentParser(description='Make the two wind-region sound loops from the existing approved wind recording.')
parser.add_argument('--source',type=pathlib.Path,default=pathlib.Path('game/assets/ambience/wind.mp3'))
parser.add_argument('--output',type=pathlib.Path,default=pathlib.Path('game/assets/ambience'))
args=parser.parse_args()
fs=32000
rng=np.random.default_rng(42173)
X=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(args.source),'-f','f32le','-ac','2','-ar',str(fs),'-']),dtype=np.float32).reshape(-1,2)
N=fs*22; fade=fs*2; L=N+fade
def bs(x,lo,hi):
    return signal.sosfiltfilt(signal.butter(3,[lo,hi],btype='bandpass',fs=fs,output='sos'),x,axis=0)
def rms(x): return np.sqrt(np.mean(x*x))
def unit(x): return x/(rms(x)+1e-8)
def slow_env(times,vals,t):
    # cosine transitions, no pumping or mechanical regularity
    i=np.clip(np.searchsorted(times,t)-1,0,len(times)-2); a=(t-times[i])/(times[i+1]-times[i]); g=(1-np.cos(np.clip(a,0,1)*np.pi))/2
    return vals[i]*(1-g)+vals[i+1]*g
def band_noise(lo,hi,shared=.8):
    x=rng.standard_normal((L,3))
    s=x[:,0,None]*shared+x[:,1:]*np.sqrt(1-shared**2)
    return unit(bs(s,lo,hi))
def loop(x):
    # Two-second raised-cosine overlap with matching head/tail.
    w=(1-np.cos(np.linspace(0,np.pi,fade)))/2
    y=x[fade:].copy()
    y[-fade:]=y[-fade:]*(1-w[:,None])+x[:fade]*w[:,None]
    return y
def master(x,db):
    x=loop(x); x=x-np.mean(x,axis=0)
    x=x*10**(db/20)/rms(x)
    # Soft limiting only above the peak safety threshold
    x=.62*np.tanh(x/.62)
    return x.astype(np.float32)
t=np.arange(L)/fs
# Reuse approved natural field-wind recording as the underlying texture. A
# looped resampling avoids a discontinuity, and filtered turbulence and leaf
# rustle layers provide two genuinely different places.
ix=np.arange(L)%len(X)
orig=X[ix]
# Hill: irregular broad gusts, layered rustling foliage, no whistles.
g=slow_env(np.array([0,1.6,3.7,6.4,9.7,11.6,14.3,17.1,20.6,24]),np.array([.54,.82,.45,.92,.62,.40,.97,.71,.49,.66]),t)
leaf=unit(bs(orig,420,7500))
rustle=band_noise(1600,6700,.45)
turb=band_noise(100,730,.86)
small=slow_env(np.array([0,1.1,2.6,3.9,5.6,7.9,9.3,12.2,13.1,15.4,17.8,19.9,21.5,24]), np.array([.6,.78,.46,.62,1,.5,.82,.59,.84,.44,.7,.9,.5,.65]),t)
ridge=master((.50*unit(bs(orig,100,7500))+.22*turb)*g[:,None]+(.17*leaf+.13*rustle)*g[:,None]*small[:,None],-28.0)
# Exposed bridge: less foliage, long deep swells (not microphone rumble) and
# a soft higher rush around the deck. No structural creaks, music or speech.
g2=slow_env(np.array([0,2.8,5.5,8.6,11,14.6,17.9,20.3,24]),np.array([.45,.98,.58,.35,.84,.91,.47,.7,.48]),t)
s2=slow_env(np.array([0,1.1,3.5,6.1,8.2,9.8,12.1,14.4,16.5,19.2,21.8,24]),np.array([.85,.49,.75,.65,.36,.68,.96,.57,.7,.35,.79,.68]),t)
bridge=master((.31*unit(bs(np.roll(orig,fs*4,axis=0),90,3600))+.36*band_noise(95,560,.87)+.24*band_noise(430,1800,.81)+.12*band_noise(1500,5000,.55)*s2[:,None])*g2[:,None],-26.0)
out=args.output;out.mkdir(parents=True,exist_ok=True)
for name,data in [('ridge-wind',ridge),('bridge-wind',bridge)]:
    dest=out/(name+'.mp3')
    subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(fs),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k','-y',str(dest)],input=data.tobytes(),check=True)
    print(name, 'duration',len(data)/fs,'RMS',20*np.log10(rms(data)), 'peak',20*np.log10(np.max(np.abs(data))), 'seam', np.max(np.abs(data[-1]-data[0])), 'size',dest.stat().st_size)
