#!/usr/bin/env python3
"""Build lightweight full-recording pitch and loudness timelines from the user-supplied audio."""
import json, math, os, pathlib, statistics, subprocess
import numpy as np
import aubio

ROOT=pathlib.Path(__file__).resolve().parents[1]
SOURCE=ROOT/'audio'
OUTPUT=ROOT/'audio-contours'
RATE=8000
HOP=512
WINDOW=2048
OUTPUT.mkdir(exist_ok=True)

def probe(path):
    result=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(path)],text=True)
    return float(result.strip())

def timeline(path):
    duration=probe(path)
    pitch=aubio.pitch('yin',WINDOW,HOP,RATE)
    pitch.set_unit('Hz')
    pitch.set_silence(-42)
    pitch.set_tolerance(.75)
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
            value=float(pitch(frame.astype(np.float32)))
            rms=float(np.sqrt(np.mean(frame*frame)))
            valid=80<=value<=950 and pitch.get_confidence()>=.55 and rms>.003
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
