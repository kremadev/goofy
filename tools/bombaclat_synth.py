"""Formant-synthesized 'BOMBACLAT', yelled 3x with escalating loudness/distortion."""
import numpy as np
from scipy.signal import lfilter, butter, sosfilt
import wave

SR = 48000
rng = np.random.default_rng(7)

# keyframes: time, F1, F2, F3, voiced amplitude
KF = [
    (0.000, 300, 700, 2400, 0.0),   # B closure
    (0.020, 450, 800, 2450, 0.9),   # release into O
    (0.040, 500, 850, 2500, 1.0),   # O
    (0.140, 500, 850, 2500, 1.0),
    (0.165, 280, 1300, 2500, 0.35), # M (nasal)
    (0.205, 280, 1300, 2500, 0.30),
    (0.215, 300, 1000, 2400, 0.04), # B closure
    (0.235, 650, 1150, 2550, 0.9),  # bA
    (0.320, 700, 1200, 2600, 0.85),
    (0.340, 500, 1700, 2500, 0.0),  # K closure
    (0.395, 360, 1100, 2600, 0.0),
    (0.415, 360, 1100, 2600, 0.6),  # L
    (0.450, 360, 1100, 2600, 0.65),
    (0.490, 850, 1250, 2750, 1.0),  # AAAA
    (0.780, 850, 1250, 2750, 1.0),
    (0.805, 500, 1700, 2600, 0.0),  # T closure
    (0.900, 500, 1700, 2600, 0.0),
]
# noise bursts: start, dur, type, amp
BURSTS = [(0.012, 0.012, 'low', 0.35), (0.228, 0.010, 'low', 0.3),
          (0.360, 0.030, 'mid', 0.7), (0.375, 0.035, 'asp', 0.35), (0.835, 0.035, 'high', 0.6)]
F0 = [(0, 1.0), (0.15, 0.93), (0.33, 0.9), (0.47, 1.22), (0.65, 1.12), (0.8, 0.92)]


def resonate(x, F, bw):
    """time-varying 2-pole resonator, one sample at a time"""
    y = np.zeros_like(x); y1 = y2 = 0.0
    for n in range(len(x)):
        r = np.exp(-np.pi * bw / SR)
        b1 = 2 * r * np.cos(2 * np.pi * F[n] / SR); b2 = -r * r
        yn = (1 - r) * x[n] + b1 * y1 + b2 * y2
        y[n] = yn; y2, y1 = y1, yn
    return y


def word(f0, drive, stretch=1.0):
    T = KF[-1][0] * stretch
    n = int(T * SR); t = np.arange(n) / SR / stretch
    kt = [k[0] for k in KF]
    F1, F2, F3, amp = (np.interp(t, kt, [k[i] for k in KF]) for i in (1, 2, 3, 4))
    pitch = f0 * np.interp(t, [p[0] for p in F0], [p[1] for p in F0])
    pitch *= 1 + 0.02 * np.sin(2 * np.pi * 6 * t) + 0.01 * rng.standard_normal(n).cumsum() / np.sqrt(np.arange(1, n + 1))
    phase = np.cumsum(pitch / SR) % 1.0
    src = (2 * phase - 1) * amp + 0.04 * rng.standard_normal(n) * amp
    v = resonate(src, F1, 90) * 1.0 + resonate(src, F2, 110) * 0.55 + resonate(src, F3, 160) * 0.25
    v /= np.max(np.abs(v)) + 1e-9
    noise = np.zeros(n)
    filt = {'low': butter(2, 900, 'low', fs=SR, output='sos'), 'mid': butter(2, [1300, 2600], 'band', fs=SR, output='sos'),
            'asp': butter(2, [800, 3000], 'band', fs=SR, output='sos'), 'high': butter(2, 3500, 'high', fs=SR, output='sos')}
    for s, d, kind, a in BURSTS:
        i0, i1 = int(s * stretch * SR), int((s + d) * stretch * SR)
        b = rng.standard_normal(i1 - i0) * np.linspace(1, 0, i1 - i0) ** 1.5
        noise[i0:i1] += sosfilt(filt[kind], b) * a * 3
    out = v + noise
    out = np.tanh(out * drive) / np.tanh(drive)
    return out


takes = [  # f0, drive, level, stretch
    (135, 1.2, 0.30, 1.0),
    (185, 3.0, 0.60, 1.05),
    (255, 10.0, 0.95, 1.15),
]
parts = []
for f0, drive, level, stretch in takes:
    w = word(f0, drive, stretch) * level
    parts += [w, np.zeros(int(0.45 * SR))]
audio = np.concatenate(parts)
audio = sosfilt(butter(1, 70, 'high', fs=SR, output='sos'), audio)
audio = np.clip(audio, -1, 1)
with wave.open('bombaclat_synth.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((audio * 32767).astype(np.int16).tobytes())
print('done', len(audio) / SR, 's')
