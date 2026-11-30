"""Original 120 BPM tech-demo bed, synthesised from scratch (free, licence-clean, ours).
Grid: beat 0.5 s, bar 2 s. Intro 0–4 s, drop 4 s, lift 16 s, final hit 28 s, tail to 30.5 s."""
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, sawtooth
SR = 48000; DUR = 30.5; N = int(SR * DUR); BEAT = 0.5; BAR = 2.0
rng = np.random.default_rng(3)
t_all = np.arange(N) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def put(buf, x, t, g=1.0):
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0: buf[i:i + n] += x[:n] * g
nf = lambda m: 440 * 2 ** ((m - 69) / 12)
# chords per bar (A minor: Am F C G)
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
ROOT = [45, 41, 36, 43]
drums = np.zeros(N); bass = np.zeros(N); pad = np.zeros((N, 2)); arp = np.zeros((N, 2)); fx = np.zeros(N)
# ---- kick
def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 45 + 105 * np.exp(-t * 32); ph = 2 * np.pi * np.cumsum(f) / SR
    k = np.sin(ph) * np.exp(-t * 7.5)
    k[:int(0.004 * SR)] += rng.standard_normal(int(0.004 * SR)) * 0.4
    return k
def hat(open_=False):
    n = int((0.22 if open_ else 0.05) * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7500) * np.exp(-t * (14 if open_ else 70))
def clap():
    n = int(0.25 * SR); t = np.arange(n) / SR; x = bp(rng.standard_normal(n), 900, 2600)
    env = np.exp(-t * 18); 
    for d in (0.0, 0.011, 0.022): env += np.where((t >= d) & (t < d + 0.008), 0.8, 0)
    return x * env * 0.8
K, HC, HO, CL = kick(), hat(), hat(True), clap()
kick_env = np.zeros(N)  # for sidechain
for b in range(int(DUR / BEAT)):
    t = b * BEAT; bar = int(t // BAR)
    if 4.0 <= t < 28.0:
        put(drums, K, t, 0.95); put(kick_env, np.exp(-np.arange(int(0.3 * SR)) / SR * 9), t)
        if bar >= 4 and (b % 4 in (1, 3)): put(drums, CL, t, 0.35)
    for e in (0, 1):  # 8ths
        te = t + e * BEAT / 2
        if te < 28.0:
            g = (0.10 if te < 4.0 else 0.16) * (1.2 if e == 1 else 0.7)
            put(drums, HC, te, g)
            if te >= 16.0 and e == 1: put(drums, HO, te, 0.06)
sc = 1 - 0.65 * np.clip(kick_env, 0, 1)  # sidechain gain
# ---- bass (8th pulses from the drop)
for b in range(int(DUR / (BEAT / 2))):
    t = b * BEAT / 2; bar = int(t // BAR) % 4
    if not (4.0 <= t < 28.0): continue
    f = nf(ROOT[bar]); n = int(0.22 * SR); tt = np.arange(n) / SR
    x = sawtooth(2 * np.pi * f * tt) * 0.6 + np.sin(2 * np.pi * f / 2 * tt) * 0.7
    put(bass, lp(x, 380) * np.exp(-tt * 9), t, 0.32)
# ---- pad (whole song), brighter after 16 s
for bar in range(int(np.ceil(DUR / BAR))):
    t0 = bar * BAR; dur = BAR + 0.6
    n = int(dur * SR); tt = np.arange(n) / SR
    env = np.minimum(1, tt / 0.35) * np.minimum(1, np.maximum(0, (dur - tt) / 0.6))
    for ch, side in ((0, -1), (1, 1)):
        x = np.zeros(n)
        for m in CH[bar % 4]:
            for det in (-7, 0, 7):
                x += sawtooth(2 * np.pi * nf(m) * 2 ** ((det + 3 * side) / 1200) * tt + rng.random() * 6)
        cut = 900 if t0 < 4 else 1500 if t0 < 16 else 2600
        x = lp(x, cut) * env / 9
        if t0 >= 28: x *= np.exp(-tt * 1.2)
        put_c = pad[:, ch]; i = int(t0 * SR); m2 = min(n, N - i)
        if m2 > 0: put_c[i:i + m2] += x[:m2] * (0.55 if t0 < 4 else 0.45)
# ---- pluck arp (16ths) from the drop; up an octave after 16 s
pat = [0, 1, 2, 1, 0, 2, 1, 2]
for s in range(int(DUR / (BEAT / 4))):
    t = s * BEAT / 4
    if not (4.0 <= t < 28.0): continue
    bar = int(t // BAR) % 4; note = CH[bar][pat[s % 8]] + (24 if t >= 16 else 12)
    n = int(0.2 * SR); tt = np.arange(n) / SR
    x = (sawtooth(2 * np.pi * nf(note) * tt, 0.5) * 0.7 + np.sin(2 * np.pi * nf(note) * tt) * 0.5)
    x = lp(x * np.exp(-tt * 16), 3800)
    g = 0.10 if t < 16 else 0.13
    pan = 0.35 * np.sin(s * 0.7)
    put(arp[:, 0], x, t, g * (1 - pan)); put(arp[:, 1], x, t, g * (1 + pan))
# ---- risers into 4.0 and 16.0, final hit at 28
def riser(d):
    n = int(d * SR); tt = np.arange(n) / n; x = rng.standard_normal(n); out = np.zeros(n); seg = 1024
    for k in range(0, n, seg):
        fc = 300 * (6000 / 300) ** (k / n); out[k:k + seg] = bp(x[max(0, k - 2048):k + seg], fc * 0.7, min(SR / 2 - 100, fc * 1.4))[-len(out[k:k + seg]):]
    return out * tt ** 2
put(fx, riser(2.0), 2.0, 0.22); put(fx, riser(1.0), 15.0, 0.16)
crash = hp(rng.standard_normal(int(2.5 * SR)), 3000) * np.exp(-np.arange(int(2.5 * SR)) / SR * 2.2)
put(fx, crash, 28.0, 0.22); put(drums, K, 28.0, 1.1)
stab = np.zeros(int(2.4 * SR)); tt = np.arange(len(stab)) / SR
for m in CH[0] + [m + 12 for m in CH[0]]: stab += sawtooth(2 * np.pi * nf(m) * tt)
put(fx, lp(stab / 6, 2400) * np.exp(-tt * 2.0), 28.0, 0.5)
# ---- reverb (simple stereo convolution)
def verb(x, secs=1.8, seed=0):
    r = np.random.default_rng(seed); n = int(secs * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * 3.2); ir = lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    return np.convolve(x, ir)[:len(x)]
wet = np.stack([verb(pad[:, 0] + arp[:, 0] * 0.8 + fx * 0.3, seed=1), verb(pad[:, 1] + arp[:, 1] * 0.8 + fx * 0.3, seed=2)], 1)
mix = np.zeros((N, 2))
mix += (pad + arp) * sc[:, None] + np.stack([bass * sc, bass * sc], 1) + np.stack([drums, drums], 1) + np.stack([fx, fx], 1) + wet * 0.22
mix = np.tanh(mix * 1.3) / np.tanh(1.3)
mix *= 0.89 / np.max(np.abs(mix))
fade = np.clip((DUR - t_all) / 0.4, 0, 1); mix *= fade[:, None]
sf.write('music/bed.wav', mix.astype(np.float32), SR)
print('bed.wav', DUR, 's, peak', round(float(np.max(np.abs(mix))), 3))
