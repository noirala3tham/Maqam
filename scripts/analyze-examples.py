#!/usr/bin/env python3
"""Build lightweight full-recording pitch and loudness timelines from the user-supplied audio."""
import json, math, os, pathlib, statistics, subprocess
import numpy as np

ROOT=pathlib.Path(__file__).resolve().parents[1]
SOURCE=ROOT/'audio'
OUTPUT=ROOT/'audio-contours'
RATE=8000
HOP=512
WINDOW=2048
LAG=np.arange(1,121)
OUTPUT.mkdir(exist_ok=True)

def probe(path):
    result=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(path)],text=True)
    return float(result.strip())

def estimate_pitch(frame):
    """YIN-like normalized difference via FFT autocorrelation, in Hz and confidence."""
    if float(np.max(np.abs(frame)))<.005: return 0,0
    signal=frame.astype(np.float64)
    spectrum=np.fft.rfft(signal,n=4096)
    corr=np.fft.irfft(spectrum*np.conj(spectrum),n=4096)[:121]
    energy=np.cumsum(signal*signal)
    difference=np.maximum(0,energy[len(signal)-LAG-1]+energy[-1]-energy[LAG-1]-2*corr[LAG])
    cumulative=np.cumsum(difference)
    normalized=difference*LAG/np.maximum(cumulative,1e-12)
    minimum,maximum=9,114
    candidates=np.where(normalized[minimum-1:maximum]<.28)[0]
    if candidates.size==0: return 0,0
    k=int(candidates[0])+minimum-1
    while k+1<maximum and normalized[k+1]<normalized[k]: k+=1
    tau=k+1
    if 1<=k<len(normalized)-1:
        a,b,c=normalized[k-1:k+2]
        denom=a-2*b+c
        if abs(denom)>1e-8: tau+=max(-.5,min(.5,.5*(a-c)/denom))
    return RATE/tau,float(1-normalized[k])

def timeline(path):
    duration=probe(path)
    frame_buffer=np.zeros(WINDOW,dtype=np.float32)
    proc=subprocess.Popen(['ffmpeg','-v','error','-i',str(path),'-f','f32le','-ac','1','-ar',str(RATE),'-'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    samples=0
    buckets=[]
    hz=[]
    amps=[]
    bucket_frames=5 if duration<900 else 10
    try:
        while True:
            raw=proc.stdout.read(HOP*4)
            if len(raw)<HOP*4: break
            frame=np.frombuffer(raw,dtype='<f4')
            frame_buffer[:-HOP]=frame_buffer[HOP:]
            frame_buffer[-HOP:]=frame
            value,confidence=estimate_pitch(frame_buffer)
            rms=float(np.sqrt(np.mean(frame*frame)))
            valid=80<=value<=950 and confidence>=.72 and rms>.003
            hz.append(value if valid else 0)
            amps.append(rms)
            samples+=HOP
            if len(hz)>=bucket_frames:
                voiced=[v for v in hz if v]
                buckets.append([round(samples/RATE,2),statistics.median(voiced) if voiced else 0,max(amps)])
                hz.clear()
                amps.clear()
        if hz:
            voiced=[v for v in hz if v]
            buckets.append([round(samples/RATE,2),statistics.median(voiced) if voiced else 0,max(amps)])
    finally:
        proc.stdout.close()
        if proc.wait()!=0: raise RuntimeError('ffmpeg failed: '+str(path))
    first=[p[1] for p in buckets if p[1] and p[0]<20]
    voiced=[p[1] for p in buckets if p[1]]
    baseline=statistics.median(first or voiced) if voiced else 220
    maximum=max([p[2] for p in buckets] or [1])
    points=[[t,round(1200*math.log2(v/baseline)) if v else None,round(min(1,(amp/max(.001,maximum))**.6),2)] for t,v,amp in buckets]
    return {'version':1,'duration':round(duration,2),'baselineHz':round(baseline,2),'hop':round(HOP*bucket_frames/RATE,2),'points':points}

files=sorted(SOURCE.glob('*.mp3'))
if not files: raise SystemExit('No recitation MP3 files found')
for index,path in enumerate(files,1):
    target=OUTPUT/(path.stem+'.json')
    if target.exists(): continue
    data=timeline(path)
    target.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf8')
    print(f'{index}/{len(files)} {path.name} {data["duration"]}s {len(data["points"])} points',flush=True)
print(f'Analyzed {len(files)} recordings')
