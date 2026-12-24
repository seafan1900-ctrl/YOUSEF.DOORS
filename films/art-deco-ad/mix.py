# Original score + foley, from the same timeline as the picture (events.json). D minor until the last door, D major after it.
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB') or sys.exit('set LIB'); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio import sfx as X
from core.audio.sfx import SR, add
S.seed(5); DUR = 30.0; N = int((DUR + 1) * SR); B = .5
score = []
def n(t, inst, p, d, v=.6, pan=0.): score.append((t, inst, p, d, v, pan))
def chord(t, ps, d, v, inst='upright', pan=-.2): [n(t + i * .006, inst, p, d, v, pan) for i, p in enumerate(ps)]
CH = {'Dm': ('D2', 'A2', ['D4', 'F4', 'A4']), 'Gm': ('G2', 'D2', ['D4', 'G4', 'A#4']), 'A7': ('A2', 'E2', ['C#4', 'G4', 'A4']), 'Bb': ('A#1', 'F2', ['D4', 'F4', 'A#4']),
      'F': ('F2', 'C2', ['C4', 'F4', 'A4']), 'D': ('D2', 'A2', ['D4', 'F#4', 'A4']), 'G': ('G2', 'D2', ['D4', 'G4', 'B4'])}
def groove(t, c, beats=4, full=True, v=.6):                      # habanera bass, off-beat piano
    r, f, ch = CH[c]
    for k, p in [(0, r), (1.5, f), (2, r), (3, f)]:
        if k < beats: n(t + k * B, 'jazz_bass', p, .45, .8 if k in (0, 2) else .62)
    if full:
        for k in (.5, 1, 2.5, 3):
            if k < beats: chord(t + k * B, ch, .16 if k != 1 else .3, v * (.75 if k % 1 else .9))
def line(t, inst, seq, v=.7, pan=.1, leg=.95):                     # seq = (beats, pitch)
    for b, p in seq:
        if p: n(t, inst, p, b * B * leg, v, pan)
        t += b * B
# 1 knock: tremolo rises out of the dark, clarinet climbs to the door
for p, pn in (('A3', -.4), ('D4', .3)): n(1.6, 'violins_trem', p, 2.4, .38, pn)
n(2.6, 'cellos', 'A2', 1.4, .4)
line(3, 'clarinet', [(.25, x) for x in ['A3', 'C#4', 'E4', 'G4', 'A4', 'C#5', 'E5', 'G5']], .55, .15, 1.1)
# 2 door within door: the knock figure (three repeated notes and a leap) becomes the tune
for t, c, b in [(4, 'Dm', 4), (6, 'Gm', 3), (7.5, 'A7', 3), (9, 'Dm', 2)]: groove(t, c, b)
KN = [(.5, 'A4'), (.5, 'A4'), (.5, 'A4'), (1.5, 'D5')]
line(4, 'clarinet', KN + [(.5, 'C#5'), (.5, 'D5')], .72); line(6, 'clarinet', [(.5, 'A#4'), (.5, 'A#4'), (.5, 'A#4'), (1.5, 'E5')], .75); line(7.5, 'clarinet', [(.5, 'C#5'), (.5, 'C#5'), (.5, 'C#5'), (1, 'G5'), (.5, 'E5')], .8); line(9, 'clarinet', [(1.5, 'F5'), (.5, 'A5')], .8)
for t, ps in [(4, ['D4', 'A4']), (6, ['D4', 'A#4']), (7.5, ['E4', 'C#5'])]:   # muted brass stab on every opening
    for p in ps: n(t, 'trumpet_mute', p, .32, .8, .35)
    n(t, 'trombone_stac', 'D3' if t < 6 else 'G2' if t < 7 else 'A2', .3, .7, -.35)
# 3 the wall: full band, run up with the counter, stop on 12
groove(10, 'Bb', 2); groove(11, 'A7', 2)
run = ['D5', 'E5', 'F5', 'G5', 'A5', 'A#5', 'C6', 'D6']
for i in range(8): n(10 + i * .125, 'xylophone', run[i], .1, .55 + i * .04, .3); n(10 + i * .125, 'violins_spic', S.midi(run[i]) - 12, .12, .6, -.3)
for p in ('A3', 'E4', 'G4', 'C#5'): n(11, 'trumpet', p, .28, .75, .2)
n(11, 'trombone', 'A2', .4, .7, -.3); line(11.25, 'trumpet_mute', [(.5, 'E5'), (.5, 'C#5'), (.5, 'A4')], .7, .3, .8)
n(12, 'timpani', 'D3', 1.4, .8)
# 4 lock: bass alone, pizzicato answers each bolt; then the sizes step up
for t, p in [(12.5, 'D2'), (13, 'F2'), (13.5, 'A2'), (14, 'G2'), (14.5, 'A2'), (15, 'D2')]: n(t, 'jazz_bass', p, .45, .8)
for t, ps in [(12.5, ('D4', 'F4')), (13, ('F4', 'A4')), (13.5, ('A4', 'D5'))]:
    for p in ps: n(t, 'violins_pizz', p, .4, .75, -.2)
line(14, 'clarinet', [(.5, 'D5'), (.5, 'C5'), (.5, 'A#4'), (.5, 'A4')], .5)
for t, c, top in [(15.5, 'Gm', 'D5'), (16, 'Gm', 'G5'), (16.5, 'A7', 'A5')]: chord(t, CH[c][2], .3, .75); n(t, 'jazz_bass', CH[c][0], .4, .8); n(t, 'trumpet_mute', top, .3, .7, .3); n(t, 'violins_pizz', top, .3, .7, -.3)
line(17, 'clarinet', [(1 / 3, x) for x in ['A4', 'C#5', 'E5', 'G5', 'E5', 'C#5']], .55, .1, 1.05); n(17, 'jazz_bass', 'A2', .8, .7)
# 5 home: half time, warm strings, clarinet alone
for t, bs, st in [(18, 'A#1', ['F3', 'A#3', 'D4']), (19, 'F2', ['F3', 'A3', 'C4']), (20, 'G2', ['G3', 'A#3', 'D4']), (21, 'A2', ['G3', 'A3', 'C#4'])]:
    d = .95 if t < 21 else .85
    n(t, 'jazz_bass', bs, .9, .65)
    for i, p in enumerate(st): n(t, 'violins' if i else 'cellos', p, d + .1, .42, -.35 + .3 * i)
    for i, p in enumerate(st): n(t + .25 * (i + 1), 'harp', S.midi(p) + 12, .8, .5, .4)
line(18, 'clarinet', [(1, 'D5'), (.5, 'F5'), (.5, 'D5'), (1.5, 'C5'), (.5, 'A4'), (1, 'A#4'), (.5, 'D5'), (.5, 'G5'), (1.4, 'E5')], .68, .1, 1.02)
# 7 it opens: major, the whole band, the tune answered
for t, c, b in [(24, 'D', 4), (26, 'G', 2), (27, 'A7', 2)]: groove(t, c, b, v=.7)
for t, ps, d in [(24, ['D3', 'A3', 'D4', 'F#4'], 1.9), (26, ['D3', 'G3', 'B3', 'D4'], .95), (27, ['E3', 'G3', 'C#4', 'E4'], .9), (28, ['D3', 'A3', 'D4', 'F#4', 'A4'], 1.5)]:
    for i, p in enumerate(ps): n(t, 'cellos' if i < 1 else 'violins', p, d, .55, -.4 + .2 * i)
n(24, 'tubular_bells', 'D4', 3, .75, .1); n(24, 'timpani', 'D3', 1.5, .9); [n(24 + i * .045, 'harp', p, 1.5, .6, .4) for i, p in enumerate(['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6'])]
TU = [(.5, 'A4'), (.5, 'A4'), (.5, 'A4'), (1.5, 'D5'), (.5, 'E5'), (.5, 'F#5'), (1, 'G5'), (.5, 'F#5'), (.5, 'E5'), (.5, 'C#5'), (.5, 'E5'), (1, 'G5')]
line(24, 'trumpet', TU, .78, .15); line(24, 'clarinet', [(b, S.midi(p) + (12 if S.midi(p) < 74 else 0)) for b, p in TU], .5, -.15)
for p in ('D3', 'A3'): n(24, 'trombone', p, 1.4, .6, -.35)
for p in ('F#4', 'A4', 'D5'): n(28, 'trumpet', p, .9, .72, .2)
n(28, 'clarinet', 'F#5', 1.1, .6, -.1); n(28, 'trombone', 'D3', .9, .7, -.35); chord(28, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'], 1.7, .8); n(28, 'jazz_bass', 'D2', 1.5, .9); n(28, 'timpani', 'D3', 1.4, .8); n(28, 'tubular_bells', 'D5', 2, .55, .1); n(28.5, 'glockenspiel', 'D7', 1.2, .35, .4)
mus = np.zeros((N, 2)); m = np.asarray(S.render(score, DUR + 1), float)[:N]; mus[:len(m)] += m
# drums: soft kit, brush-like snare, cymbals on the turns
def h(t, i, v, g=1., p=0., vel=.5, d=None): add(mus, np.asarray(S.hit(i, v, vel, d) if d else S.hit(i, v, vel), float), t, g, p)
def kit(t0, t1, g=1.):
    for k in range(int(round((t1 - t0) / .25))):
        t = t0 + k * .25; h(t, 'snare2', 'taps' if k % 2 else 'off', (.16 if k % 4 in (0, 3) else .1) * g, .15, .3)
        if k % 4 == 2: h(t, 'snare2', 'on', .16 * g, .1, .35)
        if k % 4 == 0: h(t, 'bass_drum', 0, .22 * g, 0, .35)
kit(4, 11); kit(11, 11.5, .8); kit(24, 28, 1.1)
h(2.2, 'sus_cymbal', 'cresc', .22, 0, .4); h(4, 'crash', 0, .16, .2, .4); h(11, 'clash', 'short', .2, .2, .5); h(24, 'crash', 0, .3, .1, .7); h(28, 'crash', 0, .3, -.1, .7)
mus[int(12 * SR):int(12.02 * SR)] *= 1

# ---- foley, on the picture's own cues
fx = np.zeros((N, 2)); rng = np.random.default_rng(3)
def knock(v=1.):                                               # knuckles on a solid leaf: body modes, a short skin click, room
    d = .5; t = X.t_(d); x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / tau) for f, a, tau in [(118, 1, .06), (187, .8, .045), (292, .5, .03), (455, .35, .018)])
    return X.norm(x + X.bp(X.noise(d), 700, 3200) * np.exp(-t / .005) * .5) * v
def metal(fs, tau, d, v=1.): t = X.t_(d); return X.norm(sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t / (tau / (1 + i * .35))) / (1 + i * .3) for i, f in enumerate(fs)) + X.hp(X.noise(d), 2000) * np.exp(-t / .004)) * v
def room(x, amt=.35, d=.9): ir = X.lp(X.noise(d), 3500) * np.exp(-X.t_(d) / .22); y = np.convolve(np.pad(x, (0, len(ir))), ir)[:len(x) + len(ir)] if len(x) < 4e4 else np.pad(x, (0, len(ir))); y = X.norm(y) * np.abs(x).max() * amt; y[:len(x)] += x; return y
bolt = lambda: np.concatenate([X.bp(X.noise(.07), 500, 2500) * np.linspace(.1, .5, int(round(.07 * SR))), room(X.norm(metal([210, 530, 870, 1490, 2310], .09, .5) + np.pad(X.thump(.9, 75), (0, int(.5 * SR)))[:int(round(.5 * SR))]), .2)])
clang = lambda v=1.: room(X.norm(np.pad(X.thump(1.2, 52), (0, 2 * SR))[:2 * SR] + metal([92, 231, 377, 604, 941, 1530], .5, 2.) * .6) * v, .3)
ev = json.load(open(os.path.join(HERE, 'events.json')))['ev']
for e in ev:
    t, k, i = e['t'], e['type'], e.get('i', 0)
    if k == 'knock': add(fx, room(knock(), .4), t, .95 if t < 5 else .8, 0)
    elif k == 'door': add(fx, bolt(), t - .08, .4, -.1); add(fx, X.whoosh(.9), t + .05, .28, .1); add(fx, X.whoosh(.6), t + .7, .2, -.2)
    elif k == 'lights': [add(fx, X.click(.7 + .5 * rng.random()), t + .1 + j * .045 * (1 - j / 60), .16, rng.uniform(-.8, .8)) for j in range(22)]
    elif k == 'count': [add(fx, X.click(1.2), t + j / 24, .16 + .1 * j / 24, .1) for j in range(24)]
    elif k == 'plaque': add(fx, clang(), t, .3); add(fx, X.ding(), t, .16, .2)
    elif k == 'shut': add(fx, X.whoosh(.45), t - .05, .4); add(fx, X.rumble(.4), t, .3)
    elif k == 'clang': add(fx, clang(), t, .75)
    elif k == 'bolt': add(fx, bolt(), t - .07, .7, (-.15, .15, 0)[i]); [add(fx, X.click(.8), t - .12 + j * .03, .2, .1) for j in range(5)]
    elif k == 'unlock': [add(fx, X.click(.7), t - .35 + j * .035, .22, 0) for j in range(10)]; add(fx, bolt(), t - .1, .45); add(fx, X.whoosh(.6), t, .3)
    elif k == 'size': add(fx, X.clack(.8), t, .4); add(fx, X.whoosh(.2), t - .05, .25)
    elif k == 'home': add(fx, X.whoosh(.7), t - .25, .22)
    elif k == 'split': add(fx, X.whoosh(.6), t - .15, .25)
    elif k == 'clunk': add(fx, clang(), t, .7)
    elif k == 'turn': add(fx, bolt(), t - .07, .95); [add(fx, X.click(.7), t - .16 + j * .03, .3) for j in range(4)]
    elif k == 'last': add(fx, X.whoosh(1.2), t, .4); add(fx, X.creak(), t + .02, .08)
    elif k == 'name': [add(fx, X.ding(), t + j * .09, .05, -.4 + .2 * j) for j in range(5)]
amb = np.zeros((N, 2)); tt = np.arange(N) / SR                  # night outside the door; evening air at home; metal hum at the lock
air = X.lp(X.brown((N) / SR), 500)[:N]; gate = np.interp(tt, [0, .3, 3, 4.5, 17.5, 18.3, 21.6, 22, 23.8, 24.3], [.5, 1, 1, 0, 0, .8, .8, .8, .8, 0]); amb += (air * gate * .035)[:, None]
hum = (np.sin(2 * np.pi * 55 * tt) + .5 * np.sin(2 * np.pi * 110 * tt) + .3 * np.sin(2 * np.pi * 165 * tt)) * np.interp(tt, [12, 12.3, 14.6, 15.2], [0, 1, 1, 0]); amb += (hum * .012)[:, None]
# silence before the last door: the band is gone at 22, whatever still rings is faded
mus *= np.interp(tt, [21.75, 22.05, 23.98, 23.99], [1, 0, 0, 1])[:, None]
mus *= .32 / np.sqrt((mus[int(4 * SR):int(11 * SR)] ** 2).mean()) * .45
fade = np.interp(tt, [29.3, 29.98], [1, 0])[:, None]
mix = (mus + fx * .8 + amb) * fade; mix = mix[:int(DUR * SR)]; mix = np.stack([X.limit(mix[:, c], .89) for c in (0, 1)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out/mix.wav'), mix, SR)
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('per 2 s, music / fx / mix dB:', [(k * 2, round(rms(mus[k * 2 * SR:(k + 1) * 2 * SR])), round(rms(fx[k * 2 * SR:(k + 1) * 2 * SR] * .8)), round(rms(mix[k * 2 * SR:(k + 1) * 2 * SR]))) for k in range(15)], 'peak', np.abs(mix).max())
f = np.fft.rfftfreq(len(mix), 1 / SR); P = np.abs(np.fft.rfft(mix.mean(1))) ** 2; print('bands dB', {b: round(10 * np.log10(P[(f >= b[0]) & (f < b[1])].sum() / P.sum()), 1) for b in [(20, 120), (120, 500), (500, 2000), (2000, 8000)]})
if '--credits' in sys.argv: print('\n'.join(S.credits(sorted({e[1] for e in score} | {'snare2', 'bass_drum', 'crash', 'clash', 'sus_cymbal'}))))
