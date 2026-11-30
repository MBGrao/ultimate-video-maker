import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadMontserrat} from '@remotion/google-fonts/Montserrat';
import {loadFont as loadMono} from '@remotion/google-fonts/GeistMono';
import TL from './timeline.json';

const MONT = loadMontserrat('normal', {weights: ['800', '900'], subsets: ['latin', 'latin-ext']}).fontFamily;
const MONO = loadMono('normal', {weights: ['600'], subsets: ['latin']}).fontFamily;
export const FPS = 30;
export const DURATION = TL.duration;
type Word = {w: string; t0: number; t1: number};
type Line = {start: number; end: number; ro: string; words: Word[]};
const LN = TL.lines as unknown as Record<string, Line>;
// the talking head comes from SadTalker (rendered by the other session); until it exists, the still photo stands in
const TALK = Boolean((getInputProps() as {talk?: boolean}).talk);
// SadTalker renders in 3 chunks, split at jump cuts; each plays from its own start time (25 fps, 900x1200)
const CHUNKS_T: [string, number, number][] = [['clips/talk_1.mp4', 0, 13.83], ['clips/talk_2.mp4', 13.83, 25.07], ['clips/talk_3.mp4', 25.07, TL.duration]];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const P = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const L = (a: number, b: number, p: number) => a + (b - a) * p;
const eo = (x: number) => 1 - Math.pow(1 - x, 3);
const spr = (t: number, t0: number, k = 14, d = 9) => (t <= t0 ? 0 : 1 - Math.exp(-d * (t - t0)) * Math.cos(k * (t - t0)));
const GRAD = 'linear-gradient(115deg, #ff4d8d 0%, #ff7a59 45%, #ff9a3c 100%)';

// ---------- edit plan ----------
const cut = (k: string) => LN[k].start - 0.06;           // jump cut lands just before each line
const B0 = cut('f1'), B1 = cut('c1');                     // product B-roll section (face-cam bubble)
const GLANCE = 0.38;                                      // opening: looking away, then snap to camera
const END = LN.c2.end + 0.05;                             // closing: glance away + CTA
// framing per line: [scale, dx, dy]; every cut changes it (UGC jump-cut look)
const FRAME: Record<string, [number, number, number]> = {
  h1: [1.0, 0, 0], h2: [1.14, 10, 30], h3: [1.32, -12, 60], p1: [1.02, -6, 0], p2: [1.16, 12, 36], i1: [1.06, 0, 10], c1: [1.04, 6, 10], c2: [1.24, -10, 50],
};
const ORDER = ['h1', 'h2', 'h3', 'p1', 'p2', 'i1', 'f1', 'f2', 'f3', 'c1', 'c2'];
const lineAt = (t: number) => {
  let k = ORDER[0];
  for (const x of ORDER) if (t >= cut(x)) k = x;
  return k;
};
// quick zoom "pulse" on the words that matter
const PULSE: [string, string][] = [['p2', 'hundertmal'], ['i1', 'sales'], ['c1', 'stream']];
const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
const wt = (k: string, w: string) => LN[k].words.find((x) => norm(x.w).startsWith(norm(w)))?.t0 ?? LN[k].start;

// ---------- the talking head (900x1200 source -> cover 1080x1920) ----------
const FACE_X = 540, FACE_Y = 840;
const Talk: React.FC<{t: number; s: number; dx: number; dy: number; blur?: number}> = ({t, s, dx, dy, blur = 0}) => {
  const hx = 3 * Math.sin(t * 1.3) + 2 * Math.sin(t * 2.9 + 1), hy = 3 * Math.cos(t * 1.1) + 1.5 * Math.sin(t * 3.7), rot = 0.25 * Math.sin(t * 0.7);
  const style: React.CSSProperties = {position: 'absolute', left: -180, top: 0, width: 1440, height: 1920, objectFit: 'cover'};
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${FACE_X}px ${FACE_Y}px`, transform: `translate(${dx + hx}px, ${dy + hy}px) scale(${s}) rotate(${rot}deg)`, filter: `contrast(1.04) saturate(1.05)${blur ? ` blur(${blur}px) brightness(.55)` : ''}`}}>
        {TALK
          ? CHUNKS_T.map(([src, a, b]) => (t >= a && t < b ? (
              <Sequence key={src} from={Math.round(a * FPS)} durationInFrames={Math.round((b - a) * FPS) + 2} layout="none">
                <OffthreadVideo src={staticFile(src)} muted style={style} />
              </Sequence>
            ) : null))
          : <Img src={staticFile('img/front.jpg')} style={style} />}
      </div>
    </AbsoluteFill>
  );
};
const Photo: React.FC<{t: number; src: string; a: number; b: number; s0: number; s1: number}> = ({t, src, a, b, s0, s1}) => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <Img src={staticFile(src)} style={{position: 'absolute', left: -180, top: 0, width: 1440, height: 1920, objectFit: 'cover', transformOrigin: `${FACE_X}px ${FACE_Y}px`, transform: `scale(${L(s0, s1, eo(P(t, a, b)))})`}} />
  </AbsoluteFill>
);

// ---------- captions: 1-3 words at a time, current word lit, emoji pops ----------
const EMOJI: Record<string, string> = {dms: '📩', geantwortet: '🤔', hey: '👋', instagram: '📱', stream: '💬', posteingang: '📥', passt: '✨', tagsüber: '☀️', ehrlich: '🙌', gebaut: '🚀'};
const HOT = /^(hundertmal|ki|sales|stream|posteingang|tagsüber|ehrlich)/i;
type Chunk = {words: Word[]; a: number; b: number};
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (const k of ORDER) {
    const ws = LN[k].words; let cur: Word[] = [];
    ws.forEach((w, i) => {
      cur.push(w);
      const brk = /[.,?!:]$/.test(w.w) || cur.length >= 3 || (cur.length >= 2 && w.w.length > 9);
      if (brk || i === ws.length - 1) { out.push({words: cur, a: cur[0].t0 - 0.05, b: 0}); cur = []; }
    });
  }
  out.forEach((c, i) => (c.b = i + 1 < out.length ? Math.min(out[i + 1].a, c.words[c.words.length - 1].t1 + 0.5) : c.words[c.words.length - 1].t1 + 0.5));
  return out;
})();
const Captions: React.FC<{t: number; y: number; left?: number; right?: number; size?: number}> = ({t, y, left = 60, right = 60, size = 80}) => {
  const c = CHUNKS.find((x) => t >= x.a && t < x.b);
  if (!c) return null;
  const p = clamp(spr(t, c.a), 0, 1.15);
  const emo = c.words.map((w) => EMOJI[norm(w.w)]).find(Boolean);
  return (
    <div style={{position: 'absolute', left, right, top: y, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) scale(${L(0.82, 1, p)})`, opacity: clamp((t - c.a) / 0.06)}}>
      <div style={{textAlign: 'center', fontFamily: MONT, fontWeight: 900, fontSize: size, lineHeight: 1.05, letterSpacing: '-0.01em', textTransform: 'uppercase'}}>
        {c.words.map((w, i) => {
          const on = t >= w.t0 - 0.03, now = on && t < w.t1 + 0.05, hot = HOT.test(norm(w.w));
          const base: React.CSSProperties = {display: 'inline-block', margin: '0 0.12em', WebkitTextStroke: `${size * 0.12}px #000`, paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,.55)', transform: `scale(${now ? 1.08 : 1})`};
          return (
            <span key={i} style={{...base, color: now ? '#ffd93d' : on ? '#fff' : 'rgba(255,255,255,.88)'}}>
              {hot && on ? <span style={{background: GRAD, WebkitBackgroundClip: 'text', color: 'transparent', WebkitTextStroke: '0px', filter: 'drop-shadow(0 0 2px #000) drop-shadow(0 4px 10px rgba(0,0,0,.6))'}}>{w.w.replace(/[„“"]/g, '')}</span> : w.w.replace(/[„“"]/g, '')}
            </span>
          );
        })}
        {emo ? <span style={{display: 'inline-block', marginLeft: '0.15em', transform: `scale(${clamp(spr(t, c.a + 0.08), 0, 1.3)}) rotate(${-8 + 8 * clamp(spr(t, c.a + 0.08), 0, 1)}deg)`, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.45))'}}>{emo}</span> : null}
      </div>
    </div>
  );
};

// ---------- product B-roll: Sales Stream screens full-frame, Phillip in a face-cam bubble ----------
const BROLL: [string, number, number][] = [['clips/broll_write.mp4', cut('f1'), cut('f2')], ['clips/broll_pace.mp4', cut('f2'), cut('f3')], ['clips/broll_inbox.mp4', cut('f3'), B1]];
const BRoll: React.FC<{t: number}> = ({t}) => {
  const inn = eo(P(t, B0, B0 + 0.35)), out = eo(P(t, B1 - 0.25, B1));
  const k = inn * (1 - out);
  return (
    <AbsoluteFill>
      <Talk t={t} s={1.2} dx={0} dy={0} blur={18} />
      {BROLL.map(([src, a, b]) => (t >= a && t < b ? (
        <Sequence key={src} from={Math.round(a * FPS)} durationInFrames={Math.round((b - a) * FPS) + 1} layout="none">
          <div style={{position: 'absolute', left: 70, top: 170, width: 940, height: 1103, borderRadius: 44, overflow: 'hidden', boxShadow: '0 40px 90px -30px rgba(0,0,0,.9)', border: '3px solid rgba(255,255,255,.14)', transform: `translateY(${(1 - k) * 120}px) scale(${L(0.94, 1, k)})`, opacity: k}}>
            <OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        </Sequence>
      ) : null))}
      {/* face-cam bubble: the same lip-synced talking head, framed on the face */}
      <div style={{position: 'absolute', left: 58, top: 1150, width: 340, height: 340, borderRadius: '50%', overflow: 'hidden', border: '6px solid #fff', boxShadow: '0 20px 40px -10px rgba(0,0,0,.7)', transform: `scale(${L(0.4, 1, clamp(spr(t, B0 + 0.1), 0, 1.15))})`, opacity: 1 - out}}>
        <div style={{position: 'absolute', left: -370, top: -440, width: 1080, height: 1920, transform: 'scale(.62)', transformOrigin: '540px 840px'}}>
          <Talk t={t} s={1} dx={0} dy={0} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- closing card ----------
const EndCard: React.FC<{t: number}> = ({t}) => {
  const p = clamp(spr(t, END + 0.05), 0, 1.15);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1180, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, transform: `scale(${L(0.7, 1, p)})`, opacity: clamp((t - END) / 0.1)}}>
      <div style={{background: '#fff', color: '#111', fontFamily: MONT, fontWeight: 900, fontSize: 64, padding: '22px 40px', borderRadius: 999, boxShadow: '0 20px 50px -10px rgba(0,0,0,.6)'}}>
        Kommentiere <span style={{background: GRAD, WebkitBackgroundClip: 'text', color: 'transparent'}}>STREAM</span> 💬
      </div>
      <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 32, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,.8)'}}>marketing-automation.online</div>
    </div>
  );
};

export const Main: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const k = lineAt(t);
  const inB = t >= B0 && t < B1;
  let view: React.ReactNode;
  if (t < GLANCE) view = <Photo t={t} src="img/right.jpg" a={0} b={GLANCE} s0={1.08} s1={1.03} />;
  else if (t >= END) view = <Photo t={t} src="img/left.jpg" a={END} b={DURATION} s0={1.0} s1={1.06} />;
  else if (inB) view = <BRoll t={t} />;
  else {
    const [s, dx, dy] = FRAME[k] ?? [1, 0, 0];
    const pul = PULSE.filter(([lk]) => lk === k).map(([lk, w]) => Math.max(0, 1 - Math.abs(t - wt(lk, w) - 0.05) / 0.18)).reduce((a, b) => Math.max(a, b), 0);
    const push = k === 'i1' ? 0.06 * P(t, cut('i1'), cut('f1')) : 0;
    view = <Talk t={t} s={s + push + 0.05 * pul} dx={dx} dy={dy} />;
  }
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {view}
      {/* phone-camera feel: soft vignette */}
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 70% at 50% 45%, transparent 55%, rgba(0,0,0,.35) 100%)'}} />
      {t >= GLANCE && t < END ? (inB ? <Captions t={t} y={1320} left={420} right={40} size={66} /> : <Captions t={t} y={1290} />) : null}
      {t >= END ? <EndCard t={t} /> : null}
      {/* retention progress bar */}
      <div style={{position: 'absolute', left: 0, top: 0, height: 8, width: `${(t / DURATION) * 100}%`, background: GRAD}} />
      {/* white flash on the snap to camera */}
      <AbsoluteFill style={{background: '#fff', opacity: t >= GLANCE && t < GLANCE + 2 / FPS ? 0.5 : 0, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
