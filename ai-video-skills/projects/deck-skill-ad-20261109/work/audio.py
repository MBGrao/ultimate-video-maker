"""Mix for the /deck ad: ElevenLabs voice (Liam) + ElevenLabs music (rearranged on bar lines) + ElevenLabs/Kenney SFX.
Times follow video/src/timeline.ts and vo/words.json. Output: mix_raw.wav (peak -1 dBFS); loudnorm to -14 LUFS afterwards."""
import json, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, stft, istft

SR = 48000
D = 30.0
N = int(SR * D)
KEN = '/Users/mbgrao/Desktop/brag/skills/brag/assets/sfx/'
db = lambda d: 10 ** (d / 20)
rng = np.random.default_rng(5)
tt = np.arange(N) / SR
fx = np.zeros((N, 2))
cache = {}


def load(path, ss=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ss), '-i', path] + (['-t', str(dur)] if dur else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)


def s(name):
    if name not in cache:
        cache[name] = load(name if name.startswith('sfx/') else KEN + name)
    return cache[name]


def put(x, t, g, pan=0.0, dest=None, maxdur=None):
    dest = fx if dest is None else dest
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    if maxdur:
        n = int(maxdur * SR); x = x[:n].copy(); f = min(len(x), int(0.06 * SR)); x[-f:] *= np.linspace(1, 0, f)[:, None]
    i = int(max(0, t) * SR)
    x = x[:max(0, N - i)] * db(g) * np.array([1 - max(0, pan), 1 + min(0, pan)])
    dest[i:i + len(x)] += x


def whoosh(dur=0.55, f0=300, f1=2800, peak=0.62):
    n = int(dur * SR); x = rng.standard_normal(n); out = np.zeros(n); seg = 512
    for k in range(0, n, seg):
        fc = f0 * (f1 / f0) ** (k / n)
        sos = butter(2, [max(60, fc * 0.55), min(SR / 2 - 100, fc * 1.6)], 'band', fs=SR, output='sos')
        out[k:k + seg] = sosfilt(sos, x[max(0, k - 2048):k + seg])[-len(out[k:k + seg]):]
    tp = np.arange(n) / n
    env = np.where(tp < peak, (tp / peak) ** 2, (1 - (tp - peak) / (1 - peak)) ** 1.6)
    out = out * env
    return out / (np.max(np.abs(out)) + 1e-9)


def whoosh_at(peak_t, g=-11, dur=0.62, peak=0.5, f0=250, f1=3200):
    put(whoosh(dur, f0, f1, peak), peak_t - peak * dur, g)


KEYS = [f'keyboard/keypress-{i:03d}.wav' for i in range(1, 33)]
key = lambda t, g=-17, pan=0.15: put(s(KEYS[rng.integers(len(KEYS))]), t + rng.uniform(-0.005, 0.005), g + rng.uniform(-2, 1), pan)
click = lambda t, g=-10: put(s('sfx/click.mp3'), t, g)

# ---------- music: ElevenLabs bed, rearranged on bar lines (120 BPM, downbeats on even seconds) ----------
src = load('music/bed_prompt.mp3')


def seg(a, b):
    return src[int(a * SR):int(b * SR)].copy()


def mask_sweep(x, f_from, f_to, kind='low'):
    """time-varying low/high-pass via an STFT mask (cutoff glides exponentially)"""
    out = np.zeros_like(x)
    for c in (0, 1):
        f, t, Z = stft(x[:, c], SR, nperseg=2048, noverlap=1536)
        cut = f_from * (f_to / f_from) ** np.clip(t / (len(x) / SR), 0, 1)
        m = 1 / (1 + (f[:, None] / cut[None, :]) ** 8) if kind == 'low' else 1 / (1 + (cut[None, :] / np.maximum(f[:, None], 1)) ** 8)
        _, y = istft(Z * m, SR, nperseg=2048, noverlap=1536)
        out[:, c] = y[:len(x)] if len(y) >= len(x) else np.pad(y, (0, len(x) - len(y)))
    return out


def join(parts, xf=0.03):
    n = int(xf * SR); out = parts[0]
    for p in parts[1:]:
        r = np.linspace(0, 1, n)[:, None]
        out = np.vstack([out[:-n], out[-n:] * (1 - r) + p[:n] * r, p[n:]])
    return out


intro = mask_sweep(seg(8, 12.03), 250, 9000, 'low')
intro *= np.linspace(db(-12), db(-3), len(intro))[:, None]
music = join([intro, seg(8, 30.03), seg(22, 26.5)])[:N]
music = np.vstack([music, np.zeros((max(0, N - len(music)), 2))])
# break before the end card: thin out 23.5-24.0, full again on the wordmark hit
a, b = int(23.5 * SR), int(24.0 * SR)
music[a:b] = mask_sweep(music[a:b], 300, 3500, 'high') * db(-4)
# final hit at 28.45: the music stops and the boom rings out
end = int(28.45 * SR)
fl = int(0.12 * SR)
music[end:end + fl] *= np.linspace(1, 0, fl)[:, None]
music[end + fl:] = 0

# ---------- voice ----------
V = json.load(open('vo/words.json'))
vo = np.zeros((N, 2)); speech = []
for k, L in V.items():
    x = load(f'vo/{k}.mp3')
    put(x, L['at'], 0, dest=vo)
    speech.append((L['at'] + L['words'][0]['t0'], L['at'] + L['words'][-1]['t1']))
vo = sosfilt(butter(2, 85, 'high', fs=SR, output='sos'), vo, axis=0)
pres = sosfilt(butter(2, [2500, 6500], 'band', fs=SR, output='sos'), vo, axis=0)
vo = vo + 0.25 * pres
vo = np.tanh(vo / (np.max(np.abs(vo)) + 1e-9) * 1.5)
vo *= db(-2.5) / np.max(np.abs(vo))

# duck the music under the voice
duck = np.zeros(N)
for a0, b0 in speech:
    up = np.clip((tt - (a0 - 0.12)) / 0.12, 0, 1); down = np.clip(1 - (tt - (b0 + 0.05)) / 0.35, 0, 1)
    duck = np.maximum(duck, np.minimum(up, down))
sm = lambda x: x * x * (3 - 2 * x)
music = music * (db(-8) * sm(duck) + (1 - sm(duck)))[:, None] * db(-7.5)

# ---------- SFX ----------
# HOOK
put(whoosh(0.45, 500, 2600, 0.5), 0.0, -18, 0.3)
click(2.2)
put(s('sfx/error.mp3'), 2.32, -11)
click(2.7, -12)
put(s('sfx/error.mp3'), 2.76, -15); put(s('interface/glitch_002.ogg'), 2.78, -22)
put(s('sfx/riser.mp3'), 2.85, -14, maxdur=1.15)
# TERMINAL
put(s('sfx/typing.mp3'), 4.3, -16, 0.15, maxdur=1.15)
put(s('keyboard/keypress-004.wav'), 5.6, -12); click(5.62, -16)
for t in [5.9, 6.4, 6.9, 7.3]:
    put(s('interface/select_008.ogg'), t + 0.02, -19, 0.2)
put(s('sfx/success.mp3'), 7.65, -14)
whoosh_at(7.97, -16, 0.45)
# GRID
for i in range(9):
    put(s('sfx/pop.mp3'), 8.15 + i * 0.125 + 0.02, -15 + rng.uniform(-1.5, 0), [-0.35, 0, 0.35][i % 3])
put(whoosh(0.85, 200, 3600, 0.85), 11.2, -13)
put(s('impact/impactSoft_heavy_001.ogg'), 12.0, -13)
# EDIT
click(12.8); click(12.93)
put(whoosh(0.3, 1200, 3200, 0.5), 13.0, -21, 0.4); put(s('interface/switch_004.ogg'), 13.03, -18, 0.4)
click(13.75)
for t in [14.05, 14.18, 14.31]:
    key(t, -14, 0.3)
put(s('keyboard/keypress-004.wav'), 14.5, -13, 0.3)
put(s('sfx/grow.mp3'), 14.5, -13)
put(s('interface/drop_002.ogg'), 14.98, -14)
put(whoosh(0.3, 3000, 900, 0.4), 15.15, -22, 0.4)
click(15.95); click(16.08)
for i in range(10):
    key(16.75 + i * 0.05, -18, 0)
click(17.5); click(17.63)
key(17.75, -13, 0); put(s('interface/select_008.ogg'), 17.78, -17)
# wipe into QA
whoosh_at(18.65, -11)
put(s('impact/impactSoft_heavy_001.ogg'), 18.6, -13)
# QA
put(s('casino/card-slide-2.ogg'), 18.82, -16, -0.3); put(s('casino/card-slide-5.ogg'), 18.95, -16, 0.3)
put(whoosh(1.1, 800, 2400, 0.5), 19.4, -24)
put(s('interface/select_008.ogg'), 19.45, -16, -0.3); put(s('interface/select_008.ogg'), 20.25, -16, 0.3)
put(s('sfx/success.mp3'), 20.65, -11)
whoosh_at(21.97, -17, 0.45)
# OUTPUTS
for i in range(5):
    put(s('sfx/pop.mp3'), 22.35 + i * 0.18 + 0.02, -13, -0.4 + i * 0.2)
# CTA
whoosh_at(23.98, -19, 0.7, 0.6)
put(s('sfx/boom.mp3'), 24.3, -8)
put(s('sfx/typing.mp3'), 25.7, -18, 0.1, maxdur=1.35)
put(s('sfx/boom.mp3'), 28.45, -7)
put(s('sfx/success.mp3'), 28.5, -16)

# ---------- glue ----------
ir = np.exp(-np.arange(int(0.4 * SR)) / (0.08 * SR)) * np.random.default_rng(3).standard_normal(int(0.4 * SR)) * 0.015
wet = np.stack([np.convolve(fx[:, c], ir)[:N] for c in (0, 1)], 1)
fxm = sosfilt(butter(2, 11000, 'low', fs=SR, output='sos'), fx + 0.4 * wet, axis=0)
fxm *= (db(-3) * sm(duck) + (1 - sm(duck)))[:, None]  # keep words clear of SFX
mix = vo + music + fxm * db(-1)
mix *= np.clip((D - tt) / 0.25, 0, 1)[:, None]
mix *= db(-1.0) / np.max(np.abs(mix))
sf.write('mix_raw.wav', mix.astype(np.float32), SR)
sf.write('stem_vo.wav', (vo * db(-1.0) / np.max(np.abs(vo))).astype(np.float32), SR)
print('wrote mix_raw.wav', D, 's')
