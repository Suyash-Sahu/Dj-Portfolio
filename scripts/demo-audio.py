"""Optional offline demo instrumentals. Run from the project root with NumPy, SciPy and FFmpeg."""

from pathlib import Path
import subprocess

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
TAU = 2 * np.pi
out = Path('public/audio')
out.mkdir(parents=True, exist_ok=True)


def timeline(seconds):
    return np.arange(round(SR * seconds)) / SR


def freq(note):
    return 440 * 2 ** ((note - 69) / 12)


def noise(t, low, high):
    filt = butter(3, (low, high), 'bandpass', fs=SR, output='sos')
    n = sosfilt(filt, rng.normal(size=len(t)))
    return n / np.std(n)


def envelope(t, attack, release):
    return np.minimum(1, np.minimum(t / attack, (t[-1] - t) / release))


def kick(note):
    t = timeline(.52)
    phase = TAU * (freq(note) * t + 3.7 * (1 - np.exp(-56 * t)))
    body = np.tanh(1.45 * np.sin(phase)) * np.exp(-8.3 * t)
    click = .17 * noise(t, 2000, 4400) * np.exp(-470 * t)
    return (body + click) * envelope(t, .00045, .05)


def snare():
    t = timeline(.36)
    body = .38 * np.sin(TAU * (186 * t + .6 * (1 - np.exp(-170*t)))) * np.exp(-25 * t)
    clap = sum(np.exp(-170 * np.abs(t - start)) for start in [0, .012, .023])
    return envelope(t, .001, .06) * (body + noise(t, 960, 8500) * (.12 * clap + .19 * np.exp(-14 * t)))


def bass(note, length, style):
    t = timeline(length)
    p = TAU * freq(note) * t
    bright = [.42, 1.1, .7][style] * np.exp(-8 * t)
    sub = np.sin(p + bright * np.sin(p)) + .12 * np.sin(2 * p) + .08 * np.sin(3 * p)
    return envelope(t, .008, .04) * np.tanh(1.38 * sub) * np.exp(-.55 * t)


def chord(notes, length, stab):
    t = timeline(length)
    phase = TAU * t
    tones = np.zeros((len(t), 2))
    for note in notes:
        for channel, detune in enumerate([.998, 1.002]):
            p = freq(note) * phase * detune + rng.uniform(0, 6)
            tones[:, channel] += sum(np.sin(h * p) / h ** 1.35 for h in range(1, 9))
    env = envelope(t, .007 if stab else .15, length * .38)
    if stab:
        env *= np.exp(-8 * t)
    return tones * env[:, None]


def lead(note, length, style):
    t = timeline(length)
    p = TAU * freq(note) * t
    fm = [1.3, 2.4, .8][style] * np.exp(-10 * t)
    tone = np.sin(p + fm * np.sin(p * [2, 1, 3][style])) + .3 * np.sin(2.01 * p)
    return envelope(t, .004, .18) * tone * np.exp(-4.3 * t)


def render(style, bpm, harmony, kicks, rhythm, melody):
    beat = 60 / bpm
    drums = np.zeros((round(64 * beat * SR), 2))
    synth = np.zeros_like(drums)
    fx = np.zeros_like(drums)
    pump = np.ones(len(drums))
    duck = .86 * np.exp(-timeline(beat) * 8)
    hit, clap = kick(harmony[0][0]), snare()

    def place(bus, step, audio, level, pan=0):
        start = round(step * beat / 4 * SR)
        n = min(len(audio), len(drums) - start)
        if n > 0:
            signal = audio[:n, None] if audio.ndim == 1 else audio[:n]
            bus[start:start+n] += signal * level * np.array([1 - pan, 1 + pan])

    for bar in range(16):
        start = bar * 16
        root, *voicing = harmony[(bar // 2) % 4]
        active = bar not in (7, 8, 15)
        if active:
            for step in kicks[bar % 2]:
                place(drums, start + step, hit, .83)
                i = round((start + step) * beat / 4 * SR)
                pump[i:i+len(duck)] = 1 - duck
            for step in (4, 12):
                place(drums, start + step, clap, .8)
            if bar % 4 == 2:
                for step in (13.5, 15):
                    place(drums, start + step, clap, .25, .3)
            for step, length, octave in rhythm:
                place(synth, start + step, bass(root + octave * 12, beat / 4 * length, style), .49)
        for step in range(16):
            if bar == 15 or (bar == 7 and step > 6):
                break
            swing = [.055, .16, .09][style] if step % 2 else 0
            opened = step % 4 == 2
            t = timeline(.22 if opened else .075)
            hat = noise(t, 6600, 16800) * envelope(t, .001, .01) * np.exp(-(20 if opened else 65) * t)
            amp = [.035, .022, .094, .029][step % 4] * rng.uniform(.7, 1)
            place(drums, start + step + swing, hat, amp, rng.uniform(-.42, .42))
        if bar % 2 == 0:
            place(fx, start, chord(voicing, 8.3 * beat, False), .046)
        if style != 2 and bar > 0 and active:
            for step in ([2, 10, 13] if style == 0 else [1.2, 6, 10, 14]):
                place(fx, start + step, chord(voicing, .32, True), .077)
        if bar != 15:
            for step, index in melody[bar % 2]:
                note = voicing[index] + (12 if bar < 12 or index else 24)
                place(fx, start + step, lead(note, beat * 1.75, style), .125, rng.uniform(-.22, .22))
        if bar in (6, 8, 12):
            t = timeline(beat * 4)
            rush = noise(t, 3000, 7500) * (t/t[-1]) ** 3 * envelope(t, .15, .025)
            place(drums, start, rush, .09)
            place(drums, start + 16, rush[::-1], .085)

    # Stereo reflections, then kick-driven compression and a soft output ceiling.
    for delay, amount in [(.043, .12), (.067, .1), (beat * .75, .25), (beat, .11)]:
        offset = round(delay * SR)
        fx[offset:] += amount * fx[:-offset, ::-1]
    mix = drums + (synth + fx) * pump[:, None]
    mix = .9 * np.tanh(1.3 * mix) * envelope(timeline(64 * beat), .001, 2 * beat)[:, None]
    path = out / f'{style+1:02}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2',
                    '-i', 'pipe:0', '-codec:a', 'libmp3lame', '-b:a', '160k',
                    '-metadata', f'title=Demo preview {style + 1}', str(path)],
                   input=mix.astype('<f4').tobytes(), check=True)


rng = np.random.default_rng(136)
render(0, 120, [(33, 57, 60, 64, 67), (29, 53, 57, 60, 64), (36, 52, 55, 60, 64), (31, 55, 59, 62, 67)],
       [[0, 4, 8, 12]] * 2, [(0, 3.5, 0), (4, 3, 0), (7, .88, 1), (8, 3.8, 0), (12, 2, 0), (14, 1.6, 1)],
       [[(0, 2), (3, 1), (6, 0), (10, 2)], [(0, 3), (3, 2), (6, 0), (9, 1), (14, 2)]])
render(1, 132, [(38, 53, 57, 60, 64), (34, 53, 57, 62, 65), (31, 55, 58, 62, 65), (33, 55, 57, 60, 64)],
       [[0, 6, 10], [0, 3, 8, 10]], [(0, 4.5, 0), (6, 1.8, 1), (8, 2, 0), (10, 3.4, 0), (15, .86, 1)],
       [[(2, 3), (5.15, 1), (11.15, 2)], [(1.15, 1), (6, 3), (8, 2), (13.15, 0)]])
render(2, 108, [(36, 51, 55, 60, 62), (32, 51, 55, 56, 60), (29, 53, 56, 60, 63), (31, 53, 55, 59, 62)],
       [[0, 3, 7, 10], [0, 6, 8, 11, 14]], [(0, 5, 0), (6, 1.5, 1), (8, 4.25, 0), (13, 2.7, 0)],
       [[(0, 3), (2, 2), (5, 1), (8, 0), (14, 1)], [(0, 2), (6, 3), (8, 2), (11, 0)]])
