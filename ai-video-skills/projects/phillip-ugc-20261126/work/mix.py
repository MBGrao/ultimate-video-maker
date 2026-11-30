"""Phillip UGC mix: Timo's voice on top, the original lo-fi bed ducked under speech, a few CC0 Kenney SFX. -> mix.wav (-14 LUFS)"""
import json, re, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; KEN = '/Users/mbgrao/Desktop/brag/skills/brag/assets/sfx/'
db = lambda d: 10 ** (d / 20); sm = lambda x: (lambda c: c * c * (3 - 2 * c))(np.clip(x, 0, 1))
def load(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
T = json.load(open('../video/src/timeline.json')); D = T['duration']; N = int(D * SR); tt = np.arange(N) / SR; LN = T['lines']
norm = lambda s: re.sub(r'[^a-zäöüß0-9]', '', s.lower())
def wt(k, w):
    h = [x for x in LN[k]['words'] if norm(x['w']).startswith(w)]; return h[0]['t0'] if h else LN[k]['start']
vo = load('voice_master.wav')[:N]; vo = np.vstack([vo, np.zeros((N - len(vo), 2))])
vo = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), vo, axis=0)
vo = vo + 0.3 * sosfilt(butter(2, [2000, 5000], 'band', fs=SR, output='sos'), vo, axis=0)
vo = np.tanh(vo * 1.5) / np.tanh(1.5)
mu = load('music/lofi.wav')[:N]; mu = np.vstack([mu, np.zeros((N - len(mu), 2))])
sp = np.zeros(N)
for L0 in LN.values():
    m = (tt >= L0['start'] - 0.1) & (tt <= L0['end'] + 0.2); sp[m] = 1
duck = np.convolve(sp, np.ones(int(0.15 * SR)) / int(0.15 * SR), 'same')
music = mu * (db(-21) * duck + db(-12) * (1 - duck))[:, None]
music *= sm(tt / 0.4)[:, None] * (1 - sm((tt - (D - 0.6)) / 0.6))[:, None]
fx = np.zeros((N, 2))
def put(f, t, g):
    x = load(KEN + f) * db(g); i = int(t * SR); x = x[:N - i]; fx[i:i + len(x)] += x
put('impact/impactSoft_medium_001.ogg', 0.38, -10)                  # snap to camera
put('interface/drop_002.ogg', LN['f1']['start'] - 0.06, -13)        # product screens slide in
put('interface/drop_001.ogg', LN['c1']['start'] - 0.06, -15)        # back to camera
for k, w in [('h2', 'dms'), ('h3', 'geantwortet'), ('p2', 'hey'), ('i1', 'gebaut'), ('f1', 'passt'), ('f2', 'tagsüber'), ('f3', 'posteingang'), ('c1', 'stream'), ('c2', 'ehrlich')]:
    put('ui/click3.ogg', wt(k, w) + 0.06, -21)                      # emoji pops
put('interface/bong_001.ogg', LN['c2']['end'] + 0.08, -12)          # end card
mix = vo + music + fx; mix *= db(-1) / np.max(np.abs(mix))
sf.write('mix_raw.wav', mix.astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'mix_raw.wav', '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', '48000', 'mix.wav'], check=True)
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); s = sp > 0
print('mixed', round(D, 2), '| speech: voice', round(r(vo[s]), 1), 'dB vs music', round(r(music[s]), 1), 'dB')
