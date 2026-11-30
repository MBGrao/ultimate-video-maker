"""Original lo-fi background bed, synthesised from scratch (no samples, no licence questions).
92 BPM, Fmaj7 - Em7 - Dm7 - Cmaj7, FM electric piano, soft kick/snare/hats with swing, tape warmth. -> music/lofi.wav"""
import numpy as np, soundfile as sf, os
from scipy.signal import butter, sosfilt
SR = 48000; BPM = 92; beat = 60 / BPM; D = 42.0; N = int(D * SR); rng = np.random.default_rng(7)
out = np.zeros((N, 2))
def add(x, t, pan=0.0, g=1.0):
    i = int(t * SR); n = min(len(x), N - i)
    if n <= 0: return
    out[i:i + n, 0] += x[:n] * g * (1 - max(0, pan)); out[i:i + n, 1] += x[:n] * g * (1 + min(0, pan))
def epiano(f, dur, vel=0.5):
    t = np.arange(int(dur * SR)) / SR
    idx = 2.2 * np.exp(-t * 5.0)                      # FM index decays: bright attack -> warm body
    mod = np.sin(2 * np.pi * f * t) * idx
    car = np.sin(2 * np.pi * f * t + mod) + 0.18 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3)
    env = np.minimum(1, t / 0.006) * np.exp(-t * 1.25)
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.2 * t)
    return car * env * trem * vel
def kick():
    t = np.arange(int(0.35 * SR)) / SR; f = 50 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 0.9
def snare():
    t = np.arange(int(0.25 * SR)) / SR; nz = rng.standard_normal(len(t))
    nz = sosfilt(butter(2, [1200, 6000], 'band', fs=SR, output='sos'), nz)
    return (nz * np.exp(-t * 18) * 0.5 + np.sin(2 * np.pi * 185 * t) * np.exp(-t * 25) * 0.35)
def hat():
    t = np.arange(int(0.06 * SR)) / SR; nz = sosfilt(butter(2, 7000, 'high', fs=SR, output='sos'), rng.standard_normal(len(t)))
    return nz * np.exp(-t * 60) * 0.22
mid = lambda n: 440 * 2 ** ((n - 69) / 12)
chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]   # Fmaj7 Em7 Dm7 Cmaj7
bass = [41, 40, 38, 36]
bar = 4 * beat; nbars = int(D / bar) + 1
for b in range(nbars):
    t0 = b * bar; c = chords[b % 4]
    for j, n in enumerate(c):                           # slightly strummed chord, then a soft re-hit on beat 3
        add(epiano(mid(n), bar * 1.1, 0.16), t0 + j * 0.018, pan=(j - 1.5) * 0.25)
        add(epiano(mid(n), bar * 0.6, 0.09), t0 + 2.5 * beat + j * 0.015, pan=(j - 1.5) * 0.25)
    tb = np.arange(int(bar * SR)) / SR                  # round sine bass
    add(np.sin(2 * np.pi * mid(bass[b % 4]) * tb) * np.minimum(1, tb / 0.01) * np.exp(-tb * 0.8) * 0.28, t0)
    for k in range(4):                                  # drums, lazily swung
        bt = t0 + k * beat
        if k in (0, 2): add(kick(), bt, g=0.85)
        if k == 2 and b % 2 == 1: add(kick(), bt + beat * 0.5, g=0.5)
        if k in (1, 3): add(snare(), bt + 0.012, g=0.55)
        for e in (0, 1): add(hat(), bt + e * beat * 0.5 + (0.035 if e else 0), pan=0.3, g=0.9 if e == 0 else 0.6)
# tape warmth: low-pass, gentle saturation, a little wow, vinyl crackle
out = sosfilt(butter(2, 5200, 'low', fs=SR, output='sos'), out, axis=0)
out = np.tanh(out * 1.4) / np.tanh(1.4)
crk = (rng.random(N) > 0.9993) * rng.standard_normal(N) * 0.08; crk = sosfilt(butter(2, 2500, 'high', fs=SR, output='sos'), crk)
out += np.stack([crk, crk], 1)
ir = np.exp(-np.arange(int(1.2 * SR)) / (0.35 * SR)) * rng.standard_normal(int(1.2 * SR)) * 0.02   # small room
wet = np.stack([np.convolve(out[:, c], ir)[:N] for c in (0, 1)], 1)
out = out * 0.85 + wet * 0.3
out *= 0.9 / np.max(np.abs(out))
os.makedirs('music', exist_ok=True); sf.write('music/lofi.wav', out.astype(np.float32), SR)
print('lofi', D, 's,', BPM, 'BPM')
