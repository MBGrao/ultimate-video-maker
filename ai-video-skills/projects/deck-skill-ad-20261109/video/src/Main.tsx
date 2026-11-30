import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FPS, S, P, eo, eio} from './brand';
import {CtaScene, EditScene, GridScene, HookScene, OutScene, QAScene, TermScene} from './scenes';
import {CtaV, EditV, GridV, HookV, OutV, QAV, TermV} from './scenesV';

type Cut = 'push' | 'wipe' | 'circle';
type View = React.FC<{t: number}>;
const plan = (v: View[]) =>
  [
    {a: S.hook, b: S.term, cut: 'push'},
    {a: S.term, b: S.grid, cut: 'push'},
    {a: S.grid, b: S.edit, cut: 'push'},
    {a: S.edit, b: S.qa, cut: 'wipe'},
    {a: S.qa, b: S.out, cut: 'wipe'},
    {a: S.out, b: S.cta, cut: 'push'},
    {a: S.cta, b: S.end, cut: 'circle'},
  ].map((s, i) => ({...s, cut: s.cut as Cut, View: v[i]}));

// diagonal two-tone band that covers the screen exactly at the cut
const Wipe: React.FC<{t: number; at: number; w: number; h: number}> = ({t, at, w, h}) => {
  const p = P(t, at - 0.32, at + 0.32);
  if (p <= 0 || p >= 1) return null;
  const bw = w + h * 0.5 + 400;
  const x = -bw + eio(p) * (bw + w + h * 0.3);
  return (
    <div style={{position: 'absolute', top: -200, height: h + 400, left: x, width: bw, transform: 'skewX(-14deg)', zIndex: 100, display: 'flex'}}>
      <div style={{width: 160, background: C.amber}} />
      <div style={{flex: 1, background: C.indigo}} />
      <div style={{width: 160, background: C.amber}} />
    </div>
  );
};

const makeMain = (views: View[], w: number, h: number): React.FC => {
  const SCENES = plan(views);
  const R = Math.hypot(w, h) / 2 + 20;
  return () => {
    const t = useCurrentFrame() / FPS;
    const i = Math.max(0, SCENES.findIndex((s) => t >= s.a && t < s.b));
    const cur = SCENES[t >= S.end ? SCENES.length - 1 : i];
    const next = SCENES[SCENES.indexOf(cur) + 1];
    const prev = SCENES[SCENES.indexOf(cur) - 1];
    const exitQ = next && next.cut === 'push' ? eio(P(t, cur.b - 0.22, cur.b)) : 0;
    const enterQ = cur.cut === 'push' && cur.a > 0 ? 1 - eo(P(t, cur.a, cur.a + 0.28)) : 0;
    const circleIn = next && next.cut === 'circle' && t >= cur.b - 0.3;
    const circleTail = cur.cut === 'circle' && prev && t < cur.a + 0.25;
    const r = (at: number) => eo(P(t, at - 0.3, at + 0.25)) * R;
    return (
      <AbsoluteFill style={{background: C.dark, overflow: 'hidden'}}>
        {circleTail ? <prev.View t={t} /> : null}
        <AbsoluteFill style={{opacity: 1 - exitQ - enterQ, transform: `translateY(${-exitQ * 60 + enterQ * 40}px)`, clipPath: circleTail ? `circle(${r(cur.a)}px at 50% 50%)` : undefined}}>
          <cur.View t={t} />
        </AbsoluteFill>
        {circleIn ? (
          <AbsoluteFill style={{clipPath: `circle(${r(next.a)}px at 50% 50%)`}}>
            <next.View t={t} />
          </AbsoluteFill>
        ) : null}
        <Wipe t={t} at={S.edit} w={w} h={h} />
        <Wipe t={t} at={S.qa} w={w} h={h} />
      </AbsoluteFill>
    );
  };
};

export const Main = makeMain([HookScene, TermScene, GridScene, EditScene, QAScene, OutScene, CtaScene], 1920, 1080);
export const MainV = makeMain([HookV, TermV, GridV, EditV, QAV, OutV, CtaV], 1080, 1920);
