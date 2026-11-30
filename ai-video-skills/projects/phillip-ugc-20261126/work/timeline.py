"""Phillip UGC (DE): tight UGC pacing (breaths cut to ~0.12 s), one master voice track for SadTalker,
word timings for captions. -> ../video/src/timeline.json + voice_master.wav"""
import json, numpy as np, soundfile as sf, subprocess
W = json.load(open('vop/words.json')); RAW = json.load(open('vo/words.json'))
# the closing line opens with a chuckle: use ElevenLabs' own word times there (no tempo change), not the energy span
W['c2']['words'] = RAW['c2']['words']
SR = 48000
order = [('h1', 0.40), ('h2', 0.12), ('h3', 0.14), ('p1', 0.22), ('p2', 0.12), ('i1', 0.25), ('f1', 0.18), ('f2', 0.14), ('f3', 0.12), ('c1', 0.25), ('c2', 0.12)]
lines, e = {}, 0
for k, gap in order:
    w = W[k]; vs, ve = w['span']; at = (gap if not lines else e + gap)
    fs = at - vs  # place the file so its speech starts at `at`
    lines[k] = {'file_start': round(fs, 3), 'start': round(at, 3), 'end': round(fs + ve, 3), 'ro': w['ro'],
                'words': [{'w': x['w'], 't0': round(fs + x['t0'], 3), 't1': round(fs + x['t1'], 3)} for x in w['words']]}
    e = fs + ve
D = e + 0.9
N = int(D * SR); master = np.zeros(N)
for k, L in lines.items():
    x, sr = sf.read(f'vop/{k}.wav'); x = x if x.ndim == 1 else x.mean(1)
    i = int(L['file_start'] * SR); x = x[: N - i]; master[i:i + len(x)] += x
master *= 0.95 / np.max(np.abs(master))
sf.write('voice_master.wav', master.astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voice_master.wav', '-ar', '16000', '-ac', '1', 'voice_master_16k.wav'], check=True)
json.dump({'duration': round(D, 3), 'lines': lines}, open('../video/src/timeline.json', 'w'), indent=1, ensure_ascii=False)
print('duration', round(D, 2)); [print(f"  {k:3s} {L['start']:6.2f} -> {L['end']:6.2f}  {L['ro']}") for k, L in lines.items()]
