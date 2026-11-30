import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, HEAD, BODY, MONO, P, L, eio, eo, rise} from './brand';
import G from './demoGeom.json';

/* ---------- backgrounds ---------- */
export const DarkBg: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 70% at 70% 20%, #2a2477 0%, ${C.dark} 62%)`}}>
    <AbsoluteFill
      style={{
        backgroundImage: 'linear-gradient(rgba(129,140,248,.06) 2px, transparent 2px), linear-gradient(90deg, rgba(129,140,248,.06) 2px, transparent 2px)',
        backgroundSize: '96px 96px',
        backgroundPosition: `0 ${(t * 14) % 96}px`,
      }}
    />
  </AbsoluteFill>
);

/* ---------- kinetic type: word-by-word mask reveal ---------- */
export const MaskWords: React.FC<{t: number; words: string[]; times: number[]; out?: number; style?: React.CSSProperties; colors?: (string | undefined)[]; breaks?: number[]}> = ({t, words, times, out = 999, style, colors = [], breaks = []}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', gap: '0 0.26em', ...style}}>
    {words.map((w, i) => (
      <React.Fragment key={i}>
        <Word t={t} at={times[i]} out={out + i * 0.025} color={colors[i]}>
          {w}
        </Word>
        {breaks.includes(i) ? <div style={{flexBasis: '100%', height: 0}} /> : null}
      </React.Fragment>
    ))}
  </div>
);
const Word: React.FC<{t: number; at: number; out: number; color?: string; children: React.ReactNode}> = ({t, at, out, color, children}) => {
  const pi = rise(t, at - 0.03, 0.4);
  const po = eio(P(t, out, out + 0.28));
  const hidden = pi <= 0.001 || po >= 0.999;
  return (
    <div style={{overflow: 'hidden', padding: '0 14px 16px 4px', margin: '0 -14px -16px -4px'}}>
      <div style={{display: 'inline-block', color, transform: `translateY(${(1 - pi) * 112 - po * 112}%)`, visibility: hidden ? 'hidden' : 'visible'}}>{children}</div>
    </div>
  );
};

/* ---------- cursor + click ring ---------- */
export const Cursor: React.FC<{x: number; y: number; down?: number; opacity?: number}> = ({x, y, down = 0, opacity = 1}) => (
  <svg width={44} height={52} viewBox="0 0 22 26" style={{position: 'absolute', left: x - 4, top: y - 2, opacity, transform: `scale(${1 - down * 0.12})`, transformOrigin: '4px 2px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.35))', zIndex: 50}}>
    <path d="M2 1 L2 20 L7 15.5 L10.5 23 L13.5 21.7 L10 14.4 L17 14.4 Z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
export const ClickRing: React.FC<{t: number; at: number; x: number; y: number; color?: string}> = ({t, at, x, y, color = C.indigoLight}) => {
  const p = P(t, at, at + 0.45);
  if (p <= 0 || p >= 1) return null;
  const r = 10 + eo(p) * 34;
  return <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `4px solid ${color}`, opacity: 1 - p, zIndex: 49}} />;
};
/** cursor path through keyframes [t, x, y] with eased moves */
export const cursorAt = (t: number, keys: [number, number, number][]) => {
  if (t <= keys[0][0]) return {x: keys[0][1], y: keys[0][2]};
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const p = eio(P(t, keys[i - 1][0], keys[i][0]));
      return {x: L(keys[i - 1][1], keys[i][1], p), y: L(keys[i - 1][2], keys[i][2], p)};
    }
  }
  const k = keys[keys.length - 1];
  return {x: k[1], y: k[2]};
};
export const isDown = (t: number, clicks: number[]) => (clicks.some((c) => t >= c && t < c + 0.09) ? 1 : 0);

/* ---------- generic presentation app window ---------- */
export const AppWindow: React.FC<{w: number; h: number; file: string; children?: React.ReactNode; rail?: React.ReactNode[]; active?: number; tab?: string; railW?: number; style?: React.CSSProperties}> = ({w, h, file, children, rail = [], active = 0, tab, railW = 190, style}) => (
  <div style={{position: 'absolute', width: w, height: h, borderRadius: 18, overflow: 'hidden', background: '#e9ebf1', boxShadow: '0 50px 110px -40px rgba(0,0,0,.65)', ...style}}>
    <div style={{height: 44, background: '#f6f7fa', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9, borderBottom: '1px solid #dfe2ea'}}>
      {['#f87171', '#fbbf24', '#34d399'].map((c) => (
        <i key={c} style={{width: 13, height: 13, borderRadius: '50%', background: c, display: 'block'}} />
      ))}
      <div style={{flex: 1, textAlign: 'center', font: `600 16px ${BODY}`, color: '#4b5563', marginRight: 60}}>{file}</div>
    </div>
    <div style={{height: 44, background: '#f6f7fa', display: 'flex', alignItems: 'center', gap: 26, padding: '0 22px', borderBottom: '1px solid #dfe2ea', font: `500 15px ${BODY}`, color: '#6b7280'}}>
      {['Home', 'Insert', 'Design', 'Transitions', 'Slide Show', ...(tab ? [tab] : [])].map((s) => {
        const on = s === (tab ?? 'Home');
        return (
          <span key={s} style={{color: on ? C.indigo : undefined, fontWeight: on ? 700 : 500, borderBottom: on ? `3px solid ${C.indigo}` : '3px solid transparent', paddingBottom: 4, whiteSpace: 'nowrap'}}>{s}</span>
        );
      })}
    </div>
    <div style={{position: 'absolute', top: 88, left: 0, bottom: 0, width: railW, display: railW ? 'flex' : 'none', background: '#eef0f5', borderRight: '1px solid #dfe2ea', padding: '18px 16px', flexDirection: 'column', gap: 14}}>
      {rail.map((item, i) => (
        <div key={i} style={{display: 'flex', gap: 8, alignItems: 'flex-start'}}>
          <span style={{font: `600 12px ${BODY}`, color: '#9ca3af', width: 12}}>{i + 1}</span>
          <div style={{position: 'relative', width: 136, height: 76.5, borderRadius: 5, overflow: 'hidden', outline: i === active ? `3px solid ${C.indigo}` : '1px solid #d6d9e2', outlineOffset: i === active ? 1 : 0, background: '#fff'}}>
            {typeof item === 'string' ? <img src={item} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : item}
          </div>
        </div>
      ))}
    </div>
    <div style={{position: 'absolute', top: 88, left: railW, right: 0, bottom: 0}}>{children}</div>
  </div>
);

/* ---------- terminal ---------- */
export const Terminal: React.FC<{w: number; h: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({w, h, children, style}) => (
  <div style={{position: 'absolute', width: w, height: h, borderRadius: 18, overflow: 'hidden', background: '#0b0a22', border: '1px solid rgba(174,176,214,.22)', boxShadow: '0 50px 110px -40px rgba(0,0,0,.8)', ...style}}>
    <div style={{height: 46, display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px', background: '#131133', borderBottom: '1px solid rgba(174,176,214,.14)'}}>
      {['#f87171', '#fbbf24', '#34d399'].map((c) => (
        <i key={c} style={{width: 13, height: 13, borderRadius: '50%', background: c, display: 'block'}} />
      ))}
      <div style={{flex: 1, textAlign: 'center', font: `500 16px ${MONO}`, color: C.darkMuted, marginRight: 60}}>my-project — claude</div>
    </div>
    <div style={{padding: '34px 44px', font: `400 30px/1.7 ${MONO}`, color: C.darkInk}}>{children}</div>
  </div>
);

/* ---------- the demo slide, rebuilt from the exported slide's measured geometry ---------- */
const AX = [0, 1, 2, 3, 4];
export const DemoSlide: React.FC<{
  v2026: number;
  title: React.ReactNode;
  stat: React.ReactNode;
  chartSel?: number;
  titleSel?: number;
  statSel?: number;
}> = ({v2026, title, stat, chartSel = 0, titleSel = 0, statSel = 0}) => {
  const [cx, cy] = G.chart;
  const plotTop = 14;
  const plotBot = 436;
  const yOf = (v: number) => plotBot - (plotBot - plotTop) * (v / 4);
  const vals = [1.0, 1.6, 2.4, v2026];
  const sel = (r: number[], o: number, pad = 8) =>
    o > 0 ? (
      <div style={{position: 'absolute', left: r[0] - pad, top: r[1] - pad, width: r[2] + pad * 2, height: r[3] + pad * 2, border: `2px solid ${C.sel}`, opacity: o, pointerEvents: 'none'}}>
        {[[0, 0], [50, 0], [100, 0], [0, 50], [100, 50], [0, 100], [50, 100], [100, 100]].map(([x, y], i) => (
          <i key={i} style={{position: 'absolute', left: `calc(${x}% - 6px)`, top: `calc(${y}% - 6px)`, width: 12, height: 12, background: '#fff', border: `2px solid ${C.sel}`, borderRadius: 2, display: 'block'}} />
        ))}
      </div>
    ) : null;
  return (
    <div style={{position: 'relative', width: 1280, height: 720, background: '#fff', overflow: 'hidden', color: C.ink}}>
      <div style={{position: 'absolute', left: G.kicker[0], top: G.kicker[1], font: `700 15px/1.2 ${BODY}`, letterSpacing: '0.16em', color: C.indigoText}}>GROWTH</div>
      <div style={{position: 'absolute', left: G.title[0], top: G.title[1], font: `700 44px/1.1 ${HEAD}`, letterSpacing: '-0.015em', whiteSpace: 'nowrap'}}>{title}</div>
      {sel([G.title[0], G.title[1], 760, G.title[3]], titleSel)}
      {/* chart */}
      <svg width={G.chart[2]} height={G.chart[3]} style={{position: 'absolute', left: cx, top: cy, overflow: 'visible'}}>
        {AX.map((v) => (
          <g key={v}>
            <line x1={56} x2={697} y1={yOf(v)} y2={yOf(v)} stroke={C.line} strokeWidth={1} />
            <text x={46} y={yOf(v)} textAnchor="end" dominantBaseline="middle" fontFamily={BODY} fontSize={14} fill={C.ink}>{`${v}M`}</text>
          </g>
        ))}
        {G.rects.map((r, i) => {
          const y = yOf(vals[i]);
          return (
            <g key={i}>
              <rect x={r[0]} y={y} width={r[2]} height={plotBot - y} rx={3} fill={C.indigo} />
              <text x={r[0] + r[2] / 2} y={y - 9} textAnchor="middle" fontFamily={BODY} fontWeight={700} fontSize={14} fill={C.ink}>{`${vals[i].toFixed(1)}M`}</text>
              <text x={r[0] + r[2] / 2} y={458} textAnchor="middle" fontFamily={BODY} fontSize={14} fill={C.ink}>{2023 + i}</text>
            </g>
          );
        })}
      </svg>
      {sel([G.chart[0], G.chart[1], G.chart[2], G.chart[3]], chartSel, 16)}
      <div style={{position: 'absolute', left: G.stat[0], top: G.stat[1], font: `700 96px/1 ${HEAD}`, letterSpacing: '-0.03em', color: C.indigo}}>{stat}</div>
      {sel([G.stat[0], G.stat[1], 150, G.stat[3]], statSel)}
      <div style={{position: 'absolute', left: G.label[0], top: G.label[1], font: `700 20px/1.3 ${BODY}`}}>since 2023</div>
      <div style={{position: 'absolute', left: G.note[0], top: G.note[1], font: `400 18px/1.45 ${BODY}`, color: C.muted}}>Example data for this demo.</div>
      <div style={{position: 'absolute', left: G.source[0], top: G.source[1], font: `400 13px/1.35 ${BODY}`, color: C.muted}}>Source: example data.</div>
      <div style={{position: 'absolute', left: 80, right: 80, top: G.footer[1], display: 'flex', justifyContent: 'space-between', font: `400 13px/1 ${BODY}`, color: C.muted}}>
        <span>/deck</span>
        <span>4</span>
      </div>
    </div>
  );
};

/* ---------- caption pill ---------- */
export const Caption: React.FC<{t: number; a: number; b: number; children: React.ReactNode; y?: number; light?: boolean; cx?: number}> = ({t, a, b, children, y = 960, light, cx}) => {
  const p = eo(P(t, a, a + 0.3)) * (1 - eio(P(t, b - 0.25, b)));
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: cx === undefined ? 0 : cx - 960, width: 1920, top: y, display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, zIndex: 60}}>
      <div style={{background: light ? '#fff' : 'rgba(13,11,43,.92)', color: light ? C.ink : '#fff', font: `700 34px/1.2 ${HEAD}`, letterSpacing: '-0.01em', padding: '16px 30px', borderRadius: 16, boxShadow: '0 20px 40px -18px rgba(0,0,0,.6)'}}>{children}</div>
    </div>
  );
};

/** a 1280x720 node shrunk to fit a box of width w */
export const Mini: React.FC<{w: number; children: React.ReactNode}> = ({w, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1280, height: 720, transform: `scale(${w / 1280})`, transformOrigin: '0 0'}}>{children}</div>
);

/* ---------- karaoke caption: words light up as they are spoken ---------- */
export const Karaoke: React.FC<{t: number; words: {w: string; t0: number; t1: number}[]; a: number; b: number; y: number; cx?: number; size?: number; maxW?: number}> = ({t, words, a, b, y, cx = 960, size = 34, maxW = 1500}) => {
  const p = eo(P(t, a, a + 0.25)) * (1 - eio(P(t, b - 0.25, b)));
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: cx - maxW / 2, width: maxW, top: y, display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, zIndex: 60}}>
      <div style={{background: 'rgba(13,11,43,.94)', font: `700 ${size}px/1.25 ${HEAD}`, letterSpacing: '-0.01em', padding: `${size * 0.45}px ${size * 0.85}px`, borderRadius: size * 0.45, boxShadow: '0 20px 40px -18px rgba(0,0,0,.6)', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 0.28em'}}>
        {words.map((w, i) => {
          const on = t >= w.t0 - 0.03;
          const cur = on && (i === words.length - 1 ? t < w.t1 + 0.15 : t < words[i + 1].t0 - 0.03);
          return (
            <span key={i} style={{color: cur ? C.amber : on ? '#fff' : 'rgba(255,255,255,.38)', transform: `scale(${cur ? 1.06 : 1})`, display: 'inline-block'}}>{w.w}</span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- chart data sheet (side panel or bottom panel) ---------- */
export const Sheet: React.FC<{t: number; open: number; val: string; editing: boolean; selAll: boolean; bold: boolean; x: number; y: number; w: number; h: number; rowH: number; from: 'right' | 'bottom'}> = ({t, open, val, editing, selAll, bold, x, y, w, h, rowH, from}) => {
  if (open <= 0) return null;
  const rows: [string, string][] = [
    ['2023', '1.0'],
    ['2024', '1.6'],
    ['2025', '2.4'],
    ['2026', val],
  ];
  const off = (1 - open) * (from === 'right' ? w + 30 : h + 30);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: '#fff', borderLeft: from === 'right' ? '1px solid #d6d9e2' : undefined, borderTop: from === 'bottom' ? '1px solid #d6d9e2' : undefined, boxShadow: from === 'right' ? '-24px 0 50px -30px rgba(0,0,0,.35)' : '0 -24px 50px -30px rgba(0,0,0,.35)', transform: from === 'right' ? `translateX(${off}px)` : `translateY(${off}px)`, zIndex: 20, overflow: 'hidden'}}>
      <div style={{height: 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', borderBottom: '1px solid #e5e7eb'}}>
        <span style={{font: `700 26px ${BODY}`, color: C.ink}}>Chart data</span>
        <span style={{font: `400 26px ${BODY}`, color: '#9ca3af'}}>✕</span>
      </div>
      <div style={{position: 'absolute', left: 26, right: 26, top: 92}}>
        <div style={{display: 'flex', height: 46, background: '#f3f4f8', font: `700 20px ${BODY}`, color: '#6b7280', alignItems: 'center', borderRadius: '6px 6px 0 0'}}>
          <span style={{width: 50, textAlign: 'center'}} />
          <span style={{width: 170, paddingLeft: 14}}>A · Year</span>
          <span style={{flex: 1, paddingLeft: 14}}>B · Revenue (M)</span>
        </div>
        {rows.map(([yr, v], i) => {
          const isEdit = i === 3 && editing;
          return (
            <div key={yr} style={{display: 'flex', height: rowH, alignItems: 'center', borderBottom: '1px solid #eceef3', font: `400 28px ${BODY}`, color: C.ink}}>
              <span style={{width: 50, textAlign: 'center', font: `600 18px ${BODY}`, color: '#9ca3af'}}>{i + 2}</span>
              <span style={{width: 170, paddingLeft: 14}}>{yr}</span>
              <span style={{flex: 1, height: '100%', display: 'flex', alignItems: 'center', paddingLeft: 14, outline: isEdit ? `3px solid ${C.ok}` : 'none', outlineOffset: -3, fontWeight: i === 3 && bold ? 700 : 400}}>
                <span style={{background: isEdit && selAll ? 'rgba(37,99,235,.25)' : 'transparent'}}>{v}</span>
                {isEdit && !selAll && Math.floor(t * 3) % 2 === 0 ? <span style={{width: 3, height: 32, background: C.ink, marginLeft: 2}} /> : null}
              </span>
            </div>
          );
        })}
        <div style={{marginTop: 22, font: `400 20px/1.4 ${BODY}`, color: '#6b7280'}}>Native chart. The data lives in the file.</div>
      </div>
    </div>
  );
};
/** sheet row centre (screen y) for row i, given the sheet top */
export const sheetRowY = (top: number, rowH: number, i: number) => top + 92 + 46 + rowH * i + rowH / 2;
