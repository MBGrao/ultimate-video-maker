"""Sales Stream (DE) mix, voice first. Score composed to the scenes; near-silence under the whispered turn,
a trailer impact on the drop, UI sounds pinned to their words. -> mix.wav (-14 LUFS)"""
import json, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000
db = lambda d: 10 ** (d / 20); sm = lambda x: (lambda c: c * c * (3 - 2 * c))(np.clip(x, 0, 1))
def load(p, ss=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ss), '-i', p] + (['-t', str(dur)] if dur else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)
T = json.load(open('../video/src/timeline.json')); D = T['duration']; N = int(SR * D); tt = np.arange(N) / SR
SC = {s['id']: s for s in T['scenes']}; LN = T['lines']; EV = T['events']
fx = np.zeros((N, 2)); cache = {}
def s(name):
    if name not in cache: cache[name] = load(f'sfx/{name}.mp3')
    return cache[name]
def put(x, t, g, dur=None, fade=0.05):
    if dur: x = x[:int(dur * SR)]
    i = int(max(0, t) * SR); x = x[:max(0, N - i)] * db(g)
    n = len(x); e = np.minimum(1, np.minimum(np.arange(n) / (0.004 * SR), (n - np.arange(n)) / (fade * SR))); fx[i:i + n] += x * e[:, None]
UI0 = EV['drop'] + 0.8
# 1 midnight
put(s('heartbeat'), 0.1, -9); put(s('heartbeat'), 1.5, -11)
# 2 a hundred "Hey"
ps = SC['pain']['start']
for i in range(5): put(s('pop'), ps + 0.25 + i * 0.3, -19)
put(s('swoosh'), EV['hey'] - 0.15, -12); put(s('typing'), EV['hey'], -17, dur=2.0, fade=0.3)
for i in range(0, 95, 6): put(s('pop'), EV['hey'] + i * 0.022, -26)
put(s('bass_hit'), EV['keiner'] - 0.03, -9)
# 3 the turn
put(s('heartbeat'), SC['turn']['start'] + 0.2, -10); put(s('growl'), EV['jagt'] - 0.3, -5)
put(s('riser'), EV['drop'] - 1.2, -13)
# 4 the drop
put(s('whoosh_big'), EV['drop'] - 0.33, -4); put(s('impact'), EV['drop'] - 0.02, -1); put(s('bass_hit'), EV['drop'], -6); put(s('embers'), EV['drop'], -9)
put(s('swoosh'), UI0 - 0.2, -13)
# find
put(s('typing'), UI0 + 0.25, -19, dur=EV['leute'] - UI0 - 0.4, fade=0.15); put(s('tick'), EV['leute'], -9)
for i in range(4): put(s('pop'), EV['leute'] + 0.25 + i * 0.13, -19)
put(s('ding'), EV['passen'], -15)
# write
put(s('shimmer'), SC['write']['start'] + 0.15, -18)
for k in ['bio', 'posts', 'fotos']: put(s('pop'), EV[k], -15)
put(s('typing'), EV['schreibt'], -17, dur=EV['eingeht'] - EV['schreibt'] - 0.35, fade=0.2); put(s('ding'), EV['eingeht'], -13)
# pace
pa = SC['pace']['start']
for k in range(int(SC['pace']['end'] - pa)): put(s('tick'), pa + k + 0.5, -24)
for k in ['tempo', 'pausen', 'tags']: put(s('pop'), EV[k] - 0.05, -16)
# inbox
put(s('notif'), EV['landet'], -7); put(s('typing'), EV['ki'], -18, dur=1.5, fade=0.2); put(s('ding'), EV['ki'] + 1.55, -12); put(s('pop'), EV['wartet'], -15)
# sleep -> run
for d, g in [(0.1, -12), (0.5, -14), (0.9, -12)]: put(s('notif'), EV['schlaefst'] + d, g)
put(s('whoosh_big'), EV['stream'] - 0.3, -6); put(s('embers'), EV['stream'], -10)
# logo + cta
put(s('impact'), SC['logo']['start'] - 0.02, -3); put(s('shimmer'), SC['logo']['start'] + 0.25, -9); put(s('embers'), SC['logo']['start'], -14)
put(s('pop'), SC['cta']['start'], -12); put(s('ding'), EV['url'], -15)
# --- voice: level every line, presence lift, soft limiter
vo = np.zeros((N, 2)); segs = []; TARGET = db(-17)
for k, L0 in LN.items():
    x = load(f'vop/{k}.wav'); act = x[np.abs(x[:, 0]) > 0.02 * np.abs(x[:, 0]).max()]
    x = x * (TARGET / (np.sqrt(np.mean(act ** 2)) if len(act) else 1))
    i = int(L0['file_start'] * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[:N - i]; vo[i:i + len(x)] += x; segs.append((L0['start'], L0['end']))
vo = sosfilt(butter(2, 70, 'high', fs=SR, output='sos'), vo, axis=0)
vo = vo + 0.35 * sosfilt(butter(2, [2000, 5000], 'band', fs=SR, output='sos'), vo, axis=0)
vo = np.tanh(vo * 1.7) / np.tanh(1.7)
# --- music: the score, near-silent under the turn, ducked under speech
mu = load('music/score.mp3')[:N]; mu = np.vstack([mu, np.zeros((N - len(mu), 2))]); mu *= db(-1) / (np.max(np.abs(mu)) + 1e-9)
turn = sm((tt - (SC['turn']['start'] + 0.1)) / 0.6) * (1 - sm((tt - (EV['drop'] - 0.02)) / 0.02))
duck = np.zeros(N)
for a1, b1 in segs:
    m = (tt >= a1 - 0.15) & (tt <= b1 + 0.3); duck = np.maximum(duck, np.minimum(np.clip((tt - (a1 - .15)) / .15, 0, 1), np.clip(1 - (tt - b1) / .3, 0, 1)) * m)
g = (db(-11) * sm(duck) + (1 - sm(duck))) * (db(-18) * turn + (1 - turn))
music = mu * g[:, None] * db(-2)
ir = np.exp(-np.arange(int(.4 * SR)) / (.08 * SR)) * np.random.default_rng(5).standard_normal(int(.4 * SR)) * .012
fxw = sosfilt(butter(2, 13000, 'low', fs=SR, output='sos'), fx + np.stack([np.convolve(fx[:, c], ir)[:N] for c in (0, 1)], 1) * .3, axis=0)
mix = vo + music + fxw * db(-3); mix *= db(-1) / np.max(np.abs(mix))
sf.write('mix_raw.wav', mix.astype(np.float32), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'mix_raw.wav', '-af', 'loudnorm=I=-13.6:TP=-1.0:LRA=10', '-ar', '48000', 'mix.wav'], check=True)
sp = np.zeros(N, bool)
for a1, b1 in segs: sp |= (tt >= a1) & (tt <= b1)
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
print('mixed', round(D, 2), '| during speech: voice', round(r(vo[sp]), 1), 'dB vs music', round(r(music[sp]), 1), 'dB | music in gaps', round(r(music[~sp & (tt > 0.3)]), 1), 'dB')
