"""Sales Stream (DE): scenes paced by Helmut's voice; every visual pinned to a spoken word. -> ../video/src/timeline.json"""
import json, re
W = json.load(open('vop/words.json'))
lines, ev = {}, {}
def say(k, at):
    w = W[k]; fs = at - w['words'][0]['t0']
    lines[k] = {'file_start': round(fs, 3), 'start': round(at, 3), 'end': round(fs + w['end'], 3), 'ro': w['ro'],
                'words': [{'w': x['w'], 't0': round(fs + x['t0'], 3), 't1': round(fs + x['t1'], 3)} for x in w['words']]}
    return fs + w['end']
n = lambda s: re.sub(r'[^a-zäöüß0-9]', '', s.lower())
def wt(k, word, nth=0):
    h = [x for x in lines[k]['words'] if n(x['w']).startswith(n(word))]; return round(h[nth]['t0'], 3)
e = say('s1', 0.35); e = say('s2', e + 0.3); e = say('p1', e + 0.4); e = say('p2', e + 0.2)
e = say('t1', e + 0.5); drop = e + 0.3; ev['drop'] = round(drop, 3)
e = say('f1', drop + 0.5); e = say('w1', e + 0.2); e = say('w2', e + 0.1); e = say('pc', e + 0.25); e = say('ib', e + 0.25)
e = say('sl', e + 0.45); e = say('tg', e + 0.5); e = say('ct', e + 0.3); D = e + 1.1
L = lines
cut = lambda k, pre=0.15: round(L[k]['start'] - pre, 3)
bounds = [('night', 0), ('pain', cut('p1')), ('turn', cut('t1', 0.25)), ('find', ev['drop']), ('write', cut('w1')), ('pace', cut('pc')), ('inbox', cut('ib')), ('sleep', cut('sl', 0.2)), ('logo', cut('tg')), ('cta', cut('ct', 0.1))]
scenes = [{'id': a, 'start': s, 'end': (bounds[i + 1][1] if i + 1 < len(bounds) else round(D, 3))} for i, (a, s) in enumerate(bounds)]
ev.update(hey=wt('p1', 'hundertmal'), keiner=wt('p2', 'keiner'), jagt=wt('t1', 'jagt'), leute=wt('f1', 'leute'), passen=wt('f1', 'passen'),
          bio=wt('w1', 'bio'), posts=wt('w1', 'posts'), fotos=wt('w1', 'fotos'), schreibt=wt('w2', 'schreibt'), eingeht=wt('w2', 'eingeht'),
          tempo=wt('pc', 'tempo'), pausen=wt('pc', 'pausen'), tags=wt('pc', 'tagsüber'), landet=wt('ib', 'landet'), ki=wt('ib', 'ki'), wartet=wt('ib', 'wartet'),
          schlaefst=wt('sl', 'schläfst'), stream=wt('sl', 'stream'), tag2=wt('tg', 'jede'), url=wt('ct', 'marketing'))
json.dump({'duration': round(D, 3), 'scenes': scenes, 'lines': lines, 'events': ev}, open('../video/src/timeline.json', 'w'), indent=1, ensure_ascii=False)
print('duration', round(D, 2)); [print(f"  {s['id']:6s} {s['start']:6.2f} -> {s['end']:6.2f}") for s in scenes]; print(ev)
