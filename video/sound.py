"""Music and sound effects for the video. Every sound is calculated here, so nothing is borrowed and there is no licence to ask for."""
import wave
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from scipy.ndimage import maximum_filter1d, uniform_filter1d

SR, BEAT = 48000, 60 / 92
BAR = 4 * BEAT
rng = np.random.default_rng(7)
A4 = lambda n: 440 * 2 ** ((n - 69) / 12)
time = lambda s: np.arange(int(s * SR)) / SR
def band(x, kind, hz): return sosfilt(butter(2, hz, kind, fs=SR, output='sos'), x)

# Chords as MIDI notes, the bass note first. The problem is dark, the rest is bright.
DARK = [(45, 57, 60, 64), (41, 57, 60, 65), (38, 57, 62, 65), (40, 56, 59, 64)]
MAIN = [(48, 60, 64, 67), (43, 59, 62, 67), (45, 60, 64, 69), (41, 60, 65, 69)]
LIFT = [(41, 60, 65, 69), (48, 60, 64, 67), (43, 59, 62, 67), (45, 60, 64, 72)]
#        chords, pad, pluck, drums
STYLE = {'Problem': (DARK, .9, .25, .0), 'Solution': (MAIN, .8, .8, .5), 'Demo': (MAIN, .7, .75, .75), 'Atlassian': (LIFT, .8, .85, .7),
         'Features': (MAIN, .7, .9, .9), 'Impact': (LIFT, .95, .8, .8), 'Future': (LIFT, 1, 1, .9)}

def pad(note, length, side):
    t = time(length); f = A4(note) * (1 + side * .0016); x = np.zeros_like(t)
    for k in range(1, 8): x += np.sin(2 * np.pi * f * k * t + k * side) / k ** 1.8 * (1 + .25 * np.sin(2 * np.pi * (.11 + .03 * k) * t))
    return x * np.minimum(1, t / .7) * np.minimum(1, (length - t) / .9)
def pluck(note):
    t = time(1.1); f = A4(note)
    return (np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4) + .2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9)) * np.exp(-t * 5.2) * np.minimum(1, t / .004)
def bass(note):
    t = time(1.3); f = A4(note)
    return np.tanh(1.4 * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t))) * np.exp(-t * 2) * np.minimum(1, t / .01)
def drop(high, low, length, fall):
    t = time(length); return np.sin(2 * np.pi * np.cumsum(low + (high - low) * np.exp(-t * 28)) / SR) * np.exp(-t * fall)
def bell(notes, step=.085):
    x = np.zeros(int(SR * 1.9))
    for i, n in enumerate(notes):
        t = time(1.5); f = A4(n); at = int(i * step * SR)
        x[at:at + len(t)] += (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7)) * np.exp(-t * 3.6) * np.minimum(1, t / .003)
    return x
def whoosh(length, level):
    t = time(length); n = rng.standard_normal(len(t)); low, high = band(n, 'bandpass', (250, 1100)), band(n, 'bandpass', (1400, 5200))
    q = t / length; return (low * (1 - q) + high * q * .8) * np.sin(np.pi * q) ** 2.4 * level

EFFECT = {
    'thud': lambda: drop(130, 42, 1.1, 4.5) * .95 + band(rng.standard_normal(int(SR * 1.1)), 'lowpass', 300) * np.exp(-time(1.1) * 9) * .5,
    'hold': lambda: bell((64, 59), .13) * .34,
    'chime': lambda: bell((72, 76, 79, 84)) * .26,
    'tick': lambda: bell((79,)) * .2,
    'click': lambda: np.concatenate([band(rng.standard_normal(1400), 'highpass', 1800) * np.exp(-np.arange(1400) / 170) * .5, np.zeros(2600), band(rng.standard_normal(1400), 'highpass', 2600) * np.exp(-np.arange(1400) / 130) * .3]),
}

def mix(timing, total, lines, path):
    size = int(total * SR)
    def put(track, sound, at, gain=1.0):
        i = int(at * SR)
        if i < 0: sound, i = sound[-i:], 0
        sound = sound[:max(0, size - i)]; track[i:i + len(sound)] += sound * gain

    voice = np.zeros(size)
    for at, _, _, file in lines:
        with wave.open(str(file)) as w: put(voice, np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768, at)
    voice = band(voice, 'highpass', 75)
    loud = np.sqrt(uniform_filter1d(voice ** 2, int(.05 * SR)) + 1e-9)      # a light compressor: quiet words come up a little
    voice *= np.minimum(1.6, (.16 / np.maximum(loud, .03)) ** .35); voice *= .7 / np.abs(voice).max()

    pads, plucks, dry = np.zeros((2, size)), np.zeros((2, size)), np.zeros((2, size))
    begin = next(s['start'] for s in timing if s['id'] == 'logo')            # the beat starts with our answer
    end = timing[-1]
    kick, hat = drop(120, 46, .4, 11), band(rng.standard_normal(int(SR * .09)), 'highpass', 7000) * np.exp(-time(.09) * 60)
    cache = {}
    def get(make, *a):
        if (make, *a) not in cache: cache[(make, *a)] = make(*a)
        return cache[(make, *a)]
    bar = -int(np.ceil(begin / BAR))
    while begin + bar * BAR < end['start']:
        at = begin + bar * BAR
        here = next((s for s in reversed(timing) if at + BAR / 2 >= s['start']), timing[0])
        chords, p, q, d = STYLE[here['part']]
        if here['id'] == 'title': chords, q = LIFT, .5
        root, *notes = chords[bar % 4]
        for n in notes:
            for side in (0, 1): put(pads[side], get(pad, n, BAR + .9, side * 2 - 1), at, .085 * p)
        for side in (0, 1): put(pads[side], get(pad, root, BAR + .9, side * 2 - 1), at, .1 * p)
        if here['part'] == 'Problem' and here['id'] != 'title':              # a slow heartbeat
            for b in (0, 2): [put(dry[s], get(bass, root - 12), at + b * BEAT, .22) for s in (0, 1)]
        else:
            for b, g in ((0, 1), (1.5, .6), (2.5, .75)): [put(dry[s], get(bass, root - 12), at + b * BEAT, .2 * g * max(d, .35)) for s in (0, 1)]
        tones = [n + 12 for n in notes] + [notes[1] + 24]
        for i, k in enumerate((0, 1, 2, 3, 2, 1, 3, 1)):                     # two notes for each beat, left and right in turn
            put(plucks[i % 2], get(pluck, tones[k]), at + i * BEAT / 2, .12 * q * (1 if i % 4 == 0 else .72)); put(plucks[1 - i % 2], get(pluck, tones[k]), at + i * BEAT / 2, .05 * q)
        if d:
            for b in (0, 2): [put(dry[s], kick, at + b * BEAT, .34 * d) for s in (0, 1)]
            for b in range(8): [put(dry[s], hat, at + (b + .5) * BEAT / 2 - BEAT / 4, (.05 if b % 2 else .022) * d * (1.2 - .4 * (s == b % 2))) for s in (0, 1)]
        bar += 1
    for n in (36, 48, 60, 64, 67, 72):                                       # the last chord rings out
        for side in (0, 1): put(pads[side], pad(n, total - end['start'] + .5, side * 2 - 1), end['start'], .1)

    wet = np.zeros((2, size)); tail = time(2.4)
    for s in (0, 1):
        room = band(rng.standard_normal(len(tail)), 'lowpass', 3800) * np.exp(-tail * 2.6)
        delay = np.zeros(size); n = int(BEAT * .75 * SR); delay[n:] = plucks[1 - s][:-n] * .4
        wet[s] = fftconvolve(pads[s] * .5 + (plucks[s] + delay), room / np.sqrt((room ** 2).sum()), 'full')[:size] * .55 + delay * .5
    music = pads + plucks + dry + wet
    music = np.array([band(m, 'highpass', 38) for m in music])
    speaks = uniform_filter1d(maximum_filter1d(np.minimum(1, loud / .05), int(.35 * SR)), int(.3 * SR))
    music *= 1 - .5 * speaks                                                # the music steps back when somebody speaks

    fx = np.zeros((2, size)); part = None
    for s in timing:
        new = s['part'] != part; part = s['part']
        if s['start']:
            x = whoosh(1.0, .5) if new else whoosh(.55, .13); at = s['start'] - len(x) / SR / 2; t = np.linspace(0, 1, len(x))
            put(fx[0], x * np.sqrt(1 - t * .7), at); put(fx[1], x * np.sqrt(.3 + t * .7), at)
        for line, wait, name in s.get('sfx', []):
            x = EFFECT[name]()
            for c in (0, 1): put(fx[c], x, s['start'] + s['at'][line] + wait, .8)
    out = voice * 1.25 + music * .4 + fx * .42
    t = np.arange(size) / SR; out *= np.minimum(1, t / .6) * np.minimum(1, (total - t) / 2.2)
    out = np.tanh(out * .95)
    with wave.open(str(path), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out.T * 32000).astype('<i2').tobytes())
