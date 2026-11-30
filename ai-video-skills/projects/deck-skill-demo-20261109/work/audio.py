"""Mix for the /deck demo: synthesized music bed (music.py) + Kenney CC0 SFX on every on-screen action.
Times match video/src/scenes.tsx. Output: mix_raw.wav (peak -1 dBFS); loudnorm to -14 LUFS afterwards."""
import subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
D = 30.0
N = int(SR * D)
SFX = '/Users/mbgrao/Desktop/brag/skills/brag/assets/sfx/'
db = lambda d: 10 ** (d / 20)
rng = np.random.default_rng(11)
fx = np.zeros((N, 2))
cache = {}


def load(path):
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)


def s(name):
    if name not in cache:
        cache[name] = load(SFX + name)
    return cache[name]


def put(x, t, g, pan=0.0):
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    i = int(max(0, t) * SR)
    x = x[:max(0, N - i)] * db(g) * np.array([1 - max(0, pan), 1 + min(0, pan)])
    fx[i:i + len(x)] += x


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


def sub(dur=0.9, f=52):
    n = int(dur * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t * 18))) / SR
    return np.sin(ph) * np.exp(-t * 4.2) * np.minimum(1, t / 0.004)


KEYS = [f'keyboard/keypress-{i:03d}.wav' for i in range(1, 33)]


def typing(t0, n_chars, cps, g=-21, every=1, pan=0.15):
    for i in range(0, n_chars, every):
        put(s(KEYS[rng.integers(len(KEYS))]), t0 + i * cps + rng.uniform(-0.006, 0.006), g + rng.uniform(-2, 1), pan)


click = lambda t, g=-11: put(s('ui/mouseclick1.ogg'), t, g)

# ---------- HOOK 0–4 ----------
put(sub(0.8, 55), 0.02, -12); put(s('impact/impactSoft_heavy_000.ogg'), 0.03, -12)
put(whoosh(0.5, 400, 2600, 0.6), 0.0, -19, 0.3)
for t, p in [(0.1, -0.3), (0.5, 0), (0.9, 0.3)]:
    put(s('ui/rollover2.ogg'), t, -21, p)
click(2.2)
put(s('interface/error_005.ogg'), 2.33, -13)
click(2.7, -12)
put(s('interface/error_006.ogg'), 2.76, -15); put(s('interface/glitch_002.ogg'), 2.78, -21)
whoosh_at(3.95, -15, 0.45)

# ---------- TERMINAL 4–8 ----------
typing(4.3, 38, 0.028, -22, 2)
put(s('keyboard/keypress-004.wav'), 5.6, -13); put(s('interface/click_003.ogg'), 5.62, -18)
for t in [5.9, 6.4, 6.9, 7.3]:
    put(s('interface/select_008.ogg'), t + 0.02, -19, 0.2)
put(s('interface/bong_001.ogg'), 7.66, -14)
whoosh_at(7.95, -15, 0.45)

# ---------- GRID 8–12 ----------
for i in range(9):
    put(s(f'casino/card-place-{i % 4 + 1}.ogg'), 8.15 + i * 0.125 + 0.03, -16, [-0.35, 0, 0.35][i % 3])
put(whoosh(0.9, 200, 3600, 0.85), 11.25, -12)
put(s('impact/impactSoft_heavy_001.ogg'), 12.0, -12); put(sub(0.6, 60), 12.0, -15)

# ---------- EDIT 12–18 ----------
put(whoosh(0.4, 600, 2400, 0.5), 12.05, -21)
click(12.9); click(13.03)
put(whoosh(0.3, 1200, 3200, 0.5), 13.08, -21, 0.4); put(s('interface/switch_004.ogg'), 13.12, -17, 0.4)
click(13.85)
for t in [14.2, 14.33, 14.46]:
    put(s(KEYS[rng.integers(len(KEYS))]), t, -15, 0.3)
put(s('keyboard/keypress-004.wav'), 14.65, -13, 0.3)
put(whoosh(0.5, 500, 2600, 0.9), 14.65, -20)
put(s('interface/drop_002.ogg'), 15.12, -12)
put(whoosh(0.3, 3000, 900, 0.4), 15.3, -22, 0.4)
click(15.95); click(16.08)
typing(16.2, 10, 0.05, -19, 1, 0)
click(17.05); click(17.18)
put(s(KEYS[5]), 17.3, -14); put(s('interface/select_008.ogg'), 17.34, -17)
whoosh_at(18.05, -10)
put(s('impact/impactSoft_heavy_001.ogg'), 18.0, -12)

# ---------- QA 18–22 ----------
put(s('casino/card-slide-2.ogg'), 18.27, -15, -0.3); put(s('casino/card-slide-5.ogg'), 18.4, -15, 0.3)
put(whoosh(1.4, 800, 2200, 0.5), 19.0, -24)
put(s('interface/select_008.ogg'), 19.1, -16, -0.3); put(s('interface/select_008.ogg'), 19.95, -16, 0.3)
put(s('interface/bong_001.ogg'), 20.57, -11); put(s('interface/drop_003.ogg'), 20.6, -15)
whoosh_at(21.95, -15, 0.45)

# ---------- OUTPUTS 22–24 ----------
for i in range(5):
    put(s(f'interface/click_00{i + 1}.ogg'), 22.4 + i * 0.18 + 0.02, -13, -0.4 + i * 0.2)

# ---------- CTA 24–30 ----------
whoosh_at(24.0, -11, 0.7, 0.6)
put(s('impact/impactPunch_heavy_001.ogg'), 24.17, -10); put(sub(0.9, 50), 24.17, -11)
typing(25.5, 45, 0.032, -22, 2)
put(s('ui/rollover1.ogg'), 27.2, -18)
put(sub(1.0, 48), 28.0, -13)

# ---------- glue + music ----------
ir = np.exp(-np.arange(int(0.4 * SR)) / (0.08 * SR)) * np.random.default_rng(3).standard_normal(int(0.4 * SR)) * 0.015
wet = np.stack([np.convolve(fx[:, c], ir)[:N] for c in (0, 1)], 1)
fxm = sosfilt(butter(2, 9500, 'low', fs=SR, output='sos'), fx + 0.5 * wet, axis=0)

bed, sr = sf.read('music/bed.wav')
assert sr == SR, sr
if bed.ndim == 1:
    bed = np.stack([bed, bed], 1)
bed = bed[:N]
bed = np.vstack([bed, np.zeros((N - len(bed), 2))])
tt = np.arange(N) / SR
fade = np.clip((D - tt) / 0.35, 0, 1)[:, None]
mix = bed * db(-4.5) + fxm
mix *= fade
mix *= db(-1.0) / np.max(np.abs(mix))
sf.write('mix_raw.wav', mix.astype(np.float32), SR)
print('wrote mix_raw.wav', D, 's')
