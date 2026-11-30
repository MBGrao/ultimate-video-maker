import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FPS, S, P, eo, eio} from './brand';
import {CtaScene, EditScene, GridScene, HookScene, OutScene, QAScene, TermScene} from './scenes';

type Cut = 'push' | 'wipe' | 'circle';
const SCENES: {id: string; a: number; b: number; View: React.FC<{t: number}>; cut: Cut}[] = [
  {id: 'hook', a: S.hook, b: S.term, View: HookScene, cut: 'push'},
  {id: 'term', a: S.term, b: S.grid, View: TermScene, cut: 'push'},
  {id: 'grid', a: S.grid, b: S.edit, View: GridScene, cut: 'push'},
  {id: 'edit', a: S.edit, b: S.qa, View: EditScene, cut: 'wipe'},
  {id: 'qa', a: S.qa, b: S.out, View: QAScene, cut: 'wipe'},
  {id: 'out', a: S.out, b: S.cta, View: OutScene, cut: 'push'},
  {id: 'cta', a: S.cta, b: S.end, View: CtaScene, cut: 'circle'},
];

// diagonal two-tone band that covers the screen exactly at the cut
const Wipe: React.FC<{t: number; at: number; c1: string; c2: string}> = ({t, at, c1, c2}) => {
  const p = P(t, at - 0.32, at + 0.32);
  if (p <= 0 || p >= 1) return null;
  const x = -3000 + eio(p) * (3000 + 1920 + 700);
  return (
    <div style={{position: 'absolute', top: -200, height: 1480, left: x, width: 3000, transform: 'skewX(-14deg)', zIndex: 100, display: 'flex'}}>
      <div style={{width: 160, background: c1}} />
      <div style={{flex: 1, background: c2}} />
      <div style={{width: 160, background: c1}} />
    </div>
  );
};

export const Main: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = Math.max(0, SCENES.findIndex((s) => t >= s.a && t < s.b));
  const cur = SCENES[t >= S.end ? SCENES.length - 1 : i];
  const next = SCENES[SCENES.indexOf(cur) + 1];
  const prev = SCENES[SCENES.indexOf(cur) - 1];
  const exitQ = next && next.cut === 'push' ? eio(P(t, cur.b - 0.22, cur.b)) : 0;
  const enterQ = cur.cut === 'push' && cur.a > 0 ? 1 - eo(P(t, cur.a, cur.a + 0.28)) : 0;
  // circle reveal: incoming drawn over the outgoing scene, starting a little before the cut
  const circleIn = next && next.cut === 'circle' && t >= cur.b - 0.3;
  const circleTail = cur.cut === 'circle' && prev && t < cur.a + 0.25;
  const r = (tt: number, at: number) => eo(P(tt, at - 0.3, at + 0.25)) * 1250;
  return (
    <AbsoluteFill style={{background: C.dark, overflow: 'hidden'}}>
      {circleTail ? <prev.View t={t} /> : null}
      <AbsoluteFill
        style={{
          opacity: 1 - exitQ - enterQ,
          transform: `translateY(${-exitQ * 60 + enterQ * 40}px)`,
          clipPath: circleTail ? `circle(${r(t, cur.a)}px at 50% 50%)` : undefined,
        }}
      >
        <cur.View t={t} />
      </AbsoluteFill>
      {circleIn ? (
        <AbsoluteFill style={{clipPath: `circle(${r(t, next.a)}px at 50% 50%)`}}>
          <next.View t={t} />
        </AbsoluteFill>
      ) : null}
      <Wipe t={t} at={S.edit} c1={C.amber} c2={C.indigo} />
      <Wipe t={t} at={S.qa} c1={C.amber} c2={C.indigo} />
    </AbsoluteFill>
  );
};
