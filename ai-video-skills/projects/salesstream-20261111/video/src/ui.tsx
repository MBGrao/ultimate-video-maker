import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';
import {C, GRAD, LN, MONO, P, SANS, SERIF, SERIF_I, clamp, ei, eo, eo5, L, rnd} from './brand';

type S = {t: number};
export const useLay = () => {
  const {width: W, height: H} = useVideoConfig();
  return {W, H, V: H > W};
};

// ---------------- backgrounds ----------------
/** the dashboard's aurora: three slow colour blobs + grain on near-black */
export const Aurora: React.FC<S & {dim?: number}> = ({t, dim = 0}) => {
  const {W, H} = useLay();
  const blob = (x: number, y: number, r: number, c: string, ph: number) => (
    <div style={{position: 'absolute', left: x * W + Math.sin(t * 0.35 + ph) * W * 0.05 - r, top: y * H + Math.cos(t * 0.3 + ph) * H * 0.04 - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${c} 0%, transparent 65%)`, opacity: 0.38 * (1 - dim)}} />
  );
  const R = Math.max(W, H) * 0.42;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {blob(0.15, 0.12, R, 'rgba(255,77,141,1)', 0)}
      {blob(0.9, 0.35, R * 0.9, 'rgba(139,92,246,1)', 2)}
      {blob(0.5, 1.0, R * 1.1, 'rgba(255,154,60,1)', 4)}
      <Grain t={t} o={0.07} />
    </AbsoluteFill>
  );
};
export const Grain: React.FC<S & {o?: number}> = ({t, o = 0.08}) => {
  const seed = Math.floor(t * 24) % 9;
  return <AbsoluteFill style={{pointerEvents: 'none', opacity: o, mixBlendMode: 'overlay', backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='${seed}' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`}} />;
};
export const Vignette: React.FC<{o?: number}> = ({o = 0.75}) => <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 70% 65% at 50% 50%, transparent 40%, rgba(0,0,0,${o}) 100%)`}} />;

/** rising fire embers (deterministic particles) */
export const Embers: React.FC<S & {n?: number; o?: number; speed?: number; seed?: number}> = ({t, n = 60, o = 1, speed = 1, seed = 0}) => {
  const {W, H} = useLay();
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: o}}>
      {Array.from({length: n}).map((_, i) => {
        const r = (k: number) => rnd(i * 13 + k + seed * 101);
        const sp = (90 + r(1) * 260) * speed, life = (H + 200) / sp;
        const ph = (t + r(2) * life) % life, y = H + 100 - ph * sp;
        const x = r(3) * W + Math.sin(t * (0.8 + r(4) * 1.6) + r(5) * 6) * (30 + r(6) * 60);
        const s = 2 + r(7) * 6, a = Math.sin(Math.PI * (ph / life)) * (0.4 + r(8) * 0.6);
        const col = r(9) > 0.35 ? '255,140,50' : '255,210,140';
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: `rgb(${col})`, boxShadow: `0 0 ${s * 3}px ${s}px rgba(${col},.55)`, opacity: a}} />;
      })}
    </AbsoluteFill>
  );
};

/** full-frame photo with a camera move; works for 9:16 and 16:9 sources (object-fit cover) */
export const Shot: React.FC<S & {src: string; a: number; b: number; s0?: number; s1?: number; fx?: number; fy?: number; dx?: number; dy?: number; filter?: string; ease?: (x: number) => number; children?: React.ReactNode}> = ({t, src, a, b, s0 = 1.05, s1 = 1.14, fx = 0.5, fy = 0.5, dx = 0, dy = 0, filter, ease = (x) => x, children}) => {
  const {W, H} = useLay();
  const p = ease(P(t, a, b));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${fx * W}px ${fy * H}px`, transform: `translate(${dx * p}px, ${dy * p}px) scale(${L(s0, s1, p)})`, filter}}>
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        {children}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- captions ----------------
/** German subtitles. 'cine' = big serif, word by word (emotional scenes); 'ui' = compact pill (dashboard scenes) */
export const Captions: React.FC<S & {mode: 'cine' | 'ui' | 'none'}> = ({t, mode}) => {
  const {H, V} = useLay();
  if (mode === 'none') return null;
  const k = Object.keys(LN).find((key) => t >= LN[key].start - 0.08 && t < LN[key].end + 0.35);
  if (!k) return null;
  const line = LN[k];
  const a = eo(P(t, line.start - 0.08, line.start + 0.15)) * (1 - ei(P(t, line.end + 0.18, line.end + 0.35)));
  if (mode === 'cine') {
    return (
      <div style={{position: 'absolute', left: V ? 70 : 240, right: V ? 70 : 240, top: V ? 1380 : H - 250, textAlign: 'center', opacity: a}}>
        <div style={{fontFamily: SERIF, fontSize: V ? 76 : 70, lineHeight: 1.12, color: C.ink, letterSpacing: '-0.01em', textShadow: '0 4px 30px rgba(0,0,0,.9), 0 0 2px rgba(0,0,0,.8)'}}>
          {line.words.map((w, i) => {
            const on = eo(P(t, w.t0 - 0.1, w.t0 + 0.2));
            return (
              <span key={i} style={{opacity: 0.18 + 0.82 * on, filter: `blur(${(1 - on) * 4}px)`}}>
                {w.w}
                {i < line.words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </div>
      </div>
    );
  }
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: V ? 1395 : H - 128, display: 'flex', justifyContent: 'center', opacity: a}}>
      <div style={{maxWidth: V ? 960 : 1300, background: 'rgba(8,7,13,.82)', border: `1px solid ${C.line}`, borderRadius: 26, padding: V ? '18px 30px 20px' : '14px 30px 16px', backdropFilter: 'blur(12px)', fontFamily: SANS, fontWeight: 600, fontSize: V ? 44 : 38, lineHeight: 1.25, color: C.ink, textAlign: 'center', boxShadow: '0 20px 50px -24px rgba(0,0,0,.9)'}}>
        {line.words.map((w, i) => {
          const on = t >= w.t0 - 0.02, cur = on && t < w.t1 + 0.05;
          return (
            <span key={i} style={cur ? {background: GRAD, WebkitBackgroundClip: 'text', color: 'transparent'} : {color: on ? C.ink : 'rgba(244,241,250,.4)'}}>
              {w.w}
              {i < line.words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------------- the dashboard window ----------------
const NAV: [string, string[]][] = [
  ['ÜBERSICHT', ['Dashboard', 'Analysen']],
  ['AKQUISE', ['Kunden finden', 'Kampagnen', 'Chats', 'CRM', 'KI-Lernen', 'Sperrliste']],
  ['ARBEITSBEREICH', ['Konten', 'Benachrichtigungen', 'Integrationen', 'Einstellungen']],
];
export const BrandMark: React.FC<{size: number}> = ({size}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.26, overflow: 'hidden', flexShrink: 0, boxShadow: '0 0 0 1px rgba(255,255,255,.12)'}}>
    <Img src={staticFile('img/brand_icon.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.18)'}} />
  </div>
);
/** glass app window in the dashboard's style; 16:9 gets the sidebar, 9:16 a compact top bar */
export const AppFrame: React.FC<S & {active: string; enter: number; children: React.ReactNode}> = ({t, active, enter, children}) => {
  const {W, H, V} = useLay();
  const p = eo5(P(t, enter, enter + 0.45));
  const box = V ? {left: 50, top: 210, width: W - 100, height: 1150} : {left: 150, top: 96, width: W - 300, height: H - 250};
  return (
    <div style={{position: 'absolute', ...box, borderRadius: V ? 40 : 30, background: 'rgba(17,16,25,.78)', border: `1px solid ${C.line}`, boxShadow: '0 1px 0 0 rgba(255,255,255,.05) inset, 0 50px 120px -40px rgba(0,0,0,.95)', backdropFilter: 'blur(24px)', overflow: 'hidden', display: 'flex', opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${L(0.96, 1, p)})`}}>
      {!V ? (
        <div style={{width: 250, borderRight: `1px solid ${C.line}`, padding: '26px 18px', fontFamily: SANS, flexShrink: 0}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 26}}>
            <BrandMark size={40} />
            <div>
              <div style={{fontWeight: 700, fontSize: 19, color: C.ink, letterSpacing: '-0.01em'}}>Sales Stream</div>
              <div style={{fontFamily: MONO, fontSize: 10, color: C.muted, letterSpacing: '0.12em'}}>BY OUTSTANDING MARKETING</div>
            </div>
          </div>
          {NAV.map(([g, items]) => (
            <div key={g} style={{marginBottom: 18}}>
              <div style={{fontFamily: MONO, fontSize: 11, color: C.muted, letterSpacing: '0.14em', margin: '0 10px 8px'}}>{g}</div>
              {items.map((it) => (
                <div key={it} style={{padding: '9px 12px', borderRadius: 12, fontSize: 16, fontWeight: 500, color: it === active ? C.ink : C.inkSoft, background: it === active ? 'linear-gradient(115deg, rgba(255,77,141,.22), rgba(139,92,246,.22))' : 'transparent', border: it === active ? '1px solid rgba(255,77,141,.35)' : '1px solid transparent', marginBottom: 2}}>{it}</div>
              ))}
            </div>
          ))}
        </div>
      ) : null}
      <div style={{flex: 1, position: 'relative', display: 'flex', flexDirection: 'column'}}>
        {V ? (
          <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '26px 34px', borderBottom: `1px solid ${C.line}`}}>
            <BrandMark size={52} />
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, color: C.ink}}>Sales Stream</div>
            <div style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 20, color: C.inkSoft, padding: '8px 16px', borderRadius: 999, border: `1px solid ${C.line}`}}>{active}</div>
          </div>
        ) : null}
        <div style={{flex: 1, position: 'relative', padding: V ? '34px 40px' : '40px 48px'}}>{children}</div>
      </div>
    </div>
  );
};

// ---------------- small UI atoms (dashboard style) ----------------
export const Eyebrow: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = C.muted}) => (
  <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 18, letterSpacing: '0.16em', color, textTransform: 'uppercase'}}>{children}</div>
);
export const H1: React.FC<{size: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size, children, style}) => (
  <div style={{fontFamily: SERIF, fontSize: size, lineHeight: 1.02, color: C.ink, letterSpacing: '-0.015em', ...style}}>{children}</div>
);
export const GradText: React.FC<{children: React.ReactNode; italic?: boolean}> = ({children, italic}) => (
  <span style={{background: GRAD, WebkitBackgroundClip: 'text', color: 'transparent', fontFamily: italic ? SERIF_I : undefined, paddingRight: '0.06em'}}>{children}</span>
);
export const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{background: 'rgba(25,23,36,.9)', border: `1px solid ${C.line}`, borderRadius: 24, boxShadow: '0 1px 0 0 rgba(255,255,255,.04) inset, 0 20px 50px -24px rgba(0,0,0,.75)', ...style}}>{children}</div>
);
export const Chip: React.FC<{children: React.ReactNode; tone?: 'grad' | 'green' | 'muted' | 'hot'; size?: number; style?: React.CSSProperties}> = ({children, tone = 'muted', size = 20, style}) => {
  const bg = tone === 'grad' ? GRAD : tone === 'green' ? 'rgba(52,211,153,.14)' : tone === 'hot' ? 'rgba(255,122,42,.16)' : 'rgba(244,241,250,.07)';
  const col = tone === 'grad' ? '#fff' : tone === 'green' ? C.green : tone === 'hot' ? C.orange : C.inkSoft;
  return <div style={{display: 'inline-flex', alignItems: 'center', gap: 8, padding: `${size * 0.4}px ${size * 0.8}px`, borderRadius: 999, background: bg, color: col, fontFamily: SANS, fontWeight: 600, fontSize: size, whiteSpace: 'nowrap', border: tone === 'muted' ? `1px solid ${C.line}` : 'none', ...style}}>{children}</div>;
};
export const Avatar: React.FC<{name: string; size: number; i?: number}> = ({name, size, i = 0}) => {
  const g = [['#ff4d8d', '#8b5cf6'], ['#ff9a3c', '#ff4d8d'], ['#8b5cf6', '#3b82f6'], ['#34d399', '#3b82f6'], ['#ff7a59', '#ff9a3c'], ['#f472b6', '#fb923c']][i % 6];
  return <div style={{width: size, height: size, borderRadius: '50%', background: `linear-gradient(135deg, ${g[0]}, ${g[1]})`, display: 'grid', placeItems: 'center', color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: size * 0.42, flexShrink: 0}}>{name[0].toUpperCase()}</div>;
};
/** typed text with a caret */
export const Typed: React.FC<S & {text: string; a: number; b: number; caret?: boolean}> = ({t, text, a, b, caret = true}) => {
  const n = Math.floor(clamp((t - a) / (b - a)) * text.length);
  const blink = Math.floor(t * 2.4) % 2 === 0;
  return (
    <>
      {text.slice(0, n)}
      {caret && t >= a - 0.3 && (n < text.length || blink) ? <span style={{display: 'inline-block', width: '0.08em', height: '1em', background: C.pink, verticalAlign: '-0.12em', marginLeft: 2}} /> : null}
    </>
  );
};
export const _u = [eo5];
