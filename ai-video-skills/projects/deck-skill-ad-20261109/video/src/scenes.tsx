import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, HEAD, BODY, MONO, S, P, L, eo, eio, pop, rise, typed} from './brand';
import {AppWindow, ClickRing, Cursor, DarkBg, DemoSlide, Karaoke, MaskWords, Mini, Sheet, Terminal, cursorAt, isDown, sheetRowY} from './parts';
import {T, CMD, INSTALL} from './timeline';
import {vt, vw, vwords} from './vo';
import G from './demoGeom.json';

export const img = (n: string) => staticFile(`img/${n}`);
export const SLIDES = Array.from({length: 9}, (_, i) => img(`slide-0${i + 1}.png`));
// thumbnails of the AI deck: the same flat image, recoloured
export const AI_HUES = [0, 40, -40, 80, -80, 120, 160, -120, 200];
export const AiThumb: React.FC<{i: number}> = ({i}) => <Img src={img('ai-slide.png')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `hue-rotate(${AI_HUES[i % 9]}deg)`}} />;
/** where the title sits on the AI slide, as a fraction of the slide box */
export const AI_TITLE = [0.33, 0.1];

/* ---------- shared bits of the edit scene ---------- */
export const editState = (t: number) => {
  const sheetOpen = eo(P(t, T.sheetOpen, T.sheetOpen + 0.3)) * (1 - eio(P(t, T.sheetClose, T.sheetClose + 0.3)));
  const cellVal = t < T.type4[0] ? '3.0' : t < T.type4[1] ? '4' : t < T.type4[2] ? '4.' : '4.0';
  const v2026 = L(3.0, 4.0, eo(P(t, T.enter2, T.enter2 + 0.5)));
  const word = t < T.typeWord ? 'tripled' : typed('quadrupled', t, T.typeWord, 0.05);
  const wordSel = t >= T.dblTitle + 0.12 && t < T.typeWord;
  const statNum = t < T.stat4 ? '3' : '4';
  const statSel = t >= T.dblStat + 0.12 && t < T.stat4;
  const title = (
    <>
      Revenue{' '}
      <span style={{background: wordSel ? 'rgba(37,99,235,.25)' : 'transparent', color: t >= T.typeWord ? C.indigo : undefined}}>
        {word}
        {t >= T.typeWord && t < T.typeWord + 0.75 && Math.floor(t * 4) % 2 === 0 ? <span style={{display: 'inline-block', width: 3, height: 44, background: C.ink, verticalAlign: '-6px'}} /> : null}
      </span>{' '}
      since 2023
    </>
  );
  const stat = (
    <>
      <span style={{background: statSel ? 'rgba(37,99,235,.25)' : 'transparent'}}>{statNum}</span>×
    </>
  );
  const chartSel = eo(P(t, T.dblChart, T.dblChart + 0.1)) * (1 - P(t, T.sheetClose + 0.1, T.sheetClose + 0.3));
  const titleSel = eo(P(t, T.dblTitle, T.dblTitle + 0.1)) * (1 - P(t, T.typeWord + 0.6, T.typeWord + 0.75));
  const statBox = eo(P(t, T.dblStat, T.dblStat + 0.1));
  const sheet = {open: sheetOpen, val: cellVal, editing: t >= T.cell && t < T.enter2, selAll: t >= T.cell + 0.1 && t < T.type4[0], bold: t >= T.enter2};
  const tab = chartSel > 0.5 ? 'Chart Design' : titleSel > 0.5 || statBox > 0.5 ? 'Shape Format' : undefined;
  const clicks = [T.dblChart, T.dblChart + 0.13, T.cell, T.dblTitle, T.dblTitle + 0.13, T.dblStat, T.dblStat + 0.13];
  return {v2026, title, stat, chartSel, titleSel, statBox, sheet, tab, clicks};
};

/* =========================== 0–4 HOOK =========================== */
export const HookScene: React.FC<{t: number}> = ({t}) => {
  const win = {x: 860, y: 220, w: 980, h: 640};
  const sl = {x: win.x + 190 + 55, y: win.y + 88 + 84, w: 680, h: 382.5};
  const enter = eo(P(t, -0.12, 0.3));
  const sel = t >= T.hookClick;
  const shake = t > 2.75 && t < 3.15 ? Math.sin((t - 2.75) * 70) * 14 * (1 - P(t, 2.75, 3.15)) : 0;
  const tx = sl.x + sl.w * AI_TITLE[0];
  const ty = sl.y + sl.h * AI_TITLE[1];
  const cur = cursorAt(t, [
    [0.6, 1880, 1060],
    [2.05, tx - 10, ty],
    [2.6, tx, ty + 4],
  ]);
  const pill = pop(t, T.hookClick + 0.12, 0.35);
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <MaskWords
        t={t}
        words={vw('hook')}
        times={vt('hook')}
        breaks={[2, 4, 6]}
        colors={[undefined, undefined, undefined, C.amber, C.amber, undefined, C.amber, C.amber, C.amber, C.amber]}
        style={{position: 'absolute', left: 110, top: 320, width: 720, font: `700 100px/1.04 ${HEAD}`, letterSpacing: '-0.035em', color: C.darkInk}}
      />
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1 - enter) * 200 + shake}px)`, opacity: enter}}>
        <AppWindow w={win.w} h={win.h} file="ai-deck.pptx" tab={sel ? 'Picture Format' : undefined} active={0} rail={[0, 1, 2, 3, 4].map((i) => <AiThumb key={i} i={i} />)} style={{left: win.x, top: win.y}} />
        <div style={{position: 'absolute', left: sl.x, top: sl.y, width: sl.w, height: sl.h, overflow: 'hidden', boxShadow: '0 6px 20px rgba(0,0,0,.18)'}}>
          <Img src={img('ai-slide.png')} style={{width: '100%', height: '100%'}} />
        </div>
        {sel ? <PictureFrame t={t} x={sl.x} y={sl.y} w={sl.w} h={sl.h} /> : null}
        {pill > 0 ? <NoEditPill x={cur.x + 34} y={cur.y + 40} s={pill} /> : null}
        <ClickRing t={t} at={T.hookClick} x={cur.x} y={cur.y} />
        <ClickRing t={t} at={T.hookClick2} x={cur.x} y={cur.y} color={C.red} />
        <Cursor x={cur.x} y={cur.y} down={isDown(t, [T.hookClick, T.hookClick2])} opacity={P(t, 0.6, 0.75)} />
      </div>
    </AbsoluteFill>
  );
};
export const PictureFrame: React.FC<{t: number; x: number; y: number; w: number; h: number; inside?: boolean}> = ({t, x, y, w, h, inside}) => (
  <div style={{position: 'absolute', left: x - 3, top: y - 3, width: w + 6, height: h + 6, border: `3px solid ${C.sel}`, opacity: eo(P(t, T.hookClick, T.hookClick + 0.12))}}>
    {[[0, 0], [50, 0], [100, 0], [0, 50], [100, 50], [0, 100], [50, 100], [100, 100]].map(([px, py], i) => (
      <i key={i} style={{position: 'absolute', left: `calc(${px}% - 8px)`, top: `calc(${py}% - 8px)`, width: 16, height: 16, borderRadius: '50%', background: '#fff', border: `3px solid ${C.sel}`, display: 'block'}} />
    ))}
    <div style={{position: 'absolute', left: inside ? undefined : -3, right: inside ? 10 : undefined, top: inside ? undefined : -44, bottom: inside ? 10 : undefined, background: C.sel, color: '#fff', font: `700 ${inside ? 24 : 20}px ${BODY}`, padding: '6px 12px', borderRadius: inside ? 6 : '6px 6px 0 0', whiteSpace: 'nowrap'}}>Picture · 1 object</div>
  </div>
);
export const NoEditPill: React.FC<{x: number; y: number; s: number; size?: number}> = ({x, y, s, size = 30}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 0', background: C.red, color: '#fff', font: `700 ${size}px ${BODY}`, padding: `${size * 0.4}px ${size * 0.73}px`, borderRadius: 14, boxShadow: '0 18px 40px -12px rgba(239,68,68,.7)', whiteSpace: 'nowrap', zIndex: 55}}>
    ✕ Can't edit text
  </div>
);

/* =========================== 4–8 TERMINAL =========================== */
export const STEPS: [number, string, string][] = [
  [T.steps[0], 'inspect', 'README, code, brand colours, fonts, logo'],
  [T.steps[1], 'plan', '9 slides · every number has a source'],
  [T.steps[2], 'design', 'HTML on a strict grid, in your brand'],
  [T.steps[3], 'export', 'deck.pptx + deck.pdf · 104 editable objects'],
];
export const stepState = (t: number, i: number) => {
  const [at] = STEPS[i];
  const q = rise(t, at, 0.35);
  const done = i < STEPS.length - 1 ? t >= STEPS[i + 1][0] : t >= at + 0.35;
  const spin = '◐◓◑◒'[Math.floor(t * 12) % 4];
  return {q, done, spin, last: i === STEPS.length - 1};
};
export const TermScene: React.FC<{t: number}> = ({t}) => {
  const typedCmd = typed(CMD, t, T.typeCmd, 0.028);
  const caretOn = t < T.enter && Math.floor(t * 2.6) % 2 === 0;
  const enterQ = eo(P(t, S.term, S.term + 0.45));
  const zoom = L(1, 1.06, eio(P(t, 7.4, 8)));
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <MaskWords
        t={t}
        words={vw('term')}
        times={vt('term')}
        colors={[C.indigoLight]}
        style={{position: 'absolute', left: 230, top: 200, width: 1460, font: `700 56px/1.15 ${HEAD}`, color: C.darkInk, letterSpacing: '-0.02em'}}
      />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - enterQ) * 80}px) scale(${zoom})`, opacity: enterQ}}>
        <Terminal w={1460} h={540} style={{left: 230, top: 320}}>
          <div>
            <span style={{color: C.amber}}>›</span> <span style={{color: '#fff'}}>{typedCmd}</span>
            <span style={{display: 'inline-block', width: 16, height: 34, marginLeft: 4, verticalAlign: '-5px', background: caretOn ? C.indigoLight : 'transparent'}} />
          </div>
          <div style={{height: 24}} />
          {STEPS.map(([, k, v], i) => {
            const {q, done, spin, last} = stepState(t, i);
            if (q <= 0) return null;
            return (
              <div key={k} style={{opacity: q, transform: `translateX(${(1 - q) * -30}px)`, display: 'flex', gap: 22, whiteSpace: 'nowrap'}}>
                <span style={{color: done ? C.ok : C.indigoLight, width: 30}}>{done ? '✓' : spin}</span>
                <span style={{color: last && done ? C.ok : C.indigoLight, width: 150, fontWeight: 700}}>{k}</span>
                <span style={{color: last && done ? '#fff' : C.darkMuted, fontWeight: last && done ? 700 : 400}}>{v}</span>
              </div>
            );
          })}
        </Terminal>
      </div>
    </AbsoluteFill>
  );
};

/* =========================== 8–12 GRID =========================== */
export const GridScene: React.FC<{t: number}> = ({t}) => {
  const tw = 416;
  const th = 234;
  const gap = 24;
  const gx = (1920 - (tw * 3 + gap * 2)) / 2;
  const gy = 196;
  const z = eio(P(t, T.gridZoom, S.edit));
  const scale = L(1, 1.9, z);
  const cx = 960;
  const cy = gy + th * 1.5 + gap;
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <MaskWords
        t={t}
        words={vw('grid')}
        times={vt('grid')}
        out={11.15}
        colors={[C.amber, C.amber]}
        style={{position: 'absolute', left: 0, right: 0, top: 64, justifyContent: 'center', font: `700 78px/1.1 ${HEAD}`, letterSpacing: '-0.03em', color: C.darkInk}}
      />
      <div style={{position: 'absolute', inset: 0, transform: `translate(${cx}px, ${cy}px) scale(${scale}) translate(${-cx}px, ${-cy}px)`}}>
        {SLIDES.map((src, i) => {
          const r = Math.floor(i / 3);
          const c = i % 3;
          const q = pop(t, T.tiles + i * 0.125, 0.42);
          const away = i === 4 ? 0 : z;
          return (
            <div key={i} style={{position: 'absolute', left: gx + c * (tw + gap), top: gy + r * (th + gap), width: tw, height: th, borderRadius: 10, overflow: 'hidden', transform: `scale(${q})`, opacity: Math.min(1, q * 1.5) * (1 - away), boxShadow: '0 30px 60px -28px rgba(0,0,0,.8)', outline: '1px solid rgba(174,176,214,.25)'}}>
              <Img src={src} style={{width: '100%', height: '100%'}} />
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', font: `400 28px ${MONO}`, color: C.darkMuted, opacity: rise(t, 9.6) * (1 - P(t, 11.0, 11.3))}}>deck.pptx · deck.pdf · deck.html</div>
    </AbsoluteFill>
  );
};

/* =========================== 12–18.6 EDIT =========================== */
// window at (140, 40) 1640x880 → canvas origin (330, 128); slide (1280x720) at (415, 166)
const WIN = {x: 140, y: 40, w: 1640, h: 880};
const SX = 415;
const SY = 166;
const sx = (x: number) => SX + x;
const sy = (y: number) => SY + y;
const SHEET = {x: WIN.x + WIN.w - 450, y: WIN.y + 88, w: 450, h: WIN.h - 88, rowH: 62};
const VAL_X = SHEET.x + 280;
const CAM: [number, number, number, number][] = [
  [S.edit, 1, 960, 540],
  [T.dblChart, 1, 960, 540],
  [T.dblChart + 0.6, 1.2, 1150, 530],
  [T.sheetClose + 0.05, 1.2, 1150, 530],
  [T.sheetClose + 0.55, 1.28, 930, 400],
  [S.qa, 1.3, 930, 400],
];
export const camAt = (t: number, cam: [number, number, number, number][]) => {
  if (t <= cam[0][0]) return cam[0].slice(1) as number[];
  for (let i = 1; i < cam.length; i++) {
    if (t <= cam[i][0]) {
      const p = eio(P(t, cam[i - 1][0], cam[i][0]));
      return [1, 2, 3].map((k) => L(cam[i - 1][k], cam[i][k], p));
    }
  }
  return cam[cam.length - 1].slice(1) as number[];
};

export const EditScene: React.FC<{t: number}> = ({t}) => {
  const enter = eo(P(t, S.edit, S.edit + 0.5));
  const e = editState(t);
  const slide = <DemoSlide v2026={e.v2026} title={e.title} stat={e.stat} chartSel={e.chartSel} titleSel={e.titleSel} statSel={e.statBox} />;
  const thumb = <DemoSlide v2026={e.v2026} title={e.title} stat={e.stat} />;
  const cellY = sheetRowY(SHEET.y, SHEET.rowH, 3);
  const cur = cursorAt(t, [
    [12.3, 1500, 1000],
    [12.75, sx(430), sy(400)],
    [13.3, sx(430), sy(400)],
    [13.7, VAL_X, cellY],
    [15.4, VAL_X, cellY],
    [15.9, sx(372), sy(122)],
    [17.2, sx(372), sy(122)],
    [17.45, sx(878), sy(362)],
    [17.8, sx(878), sy(362)],
    [18.05, sx(985), sy(480)],
  ]);
  const [cs, fx, fy] = camAt(t, CAM);
  return (
    <AbsoluteFill style={{background: '#dfe3ee'}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${960 - fx * cs}px, ${540 - fy * cs}px) scale(${cs})`}}>
        <div style={{position: 'absolute', inset: 0, opacity: enter, transform: `translateY(${(1 - enter) * 50}px)`}}>
          <AppWindow
            w={WIN.w}
            h={WIN.h}
            file="launch-deck.pptx"
            tab={e.tab}
            active={3}
            rail={[img('slide-01.png'), img('slide-02.png'), img('slide-03.png'), <Mini key="m" w={136}>{thumb}</Mini>, img('slide-05.png'), img('slide-06.png'), img('slide-07.png'), img('slide-08.png')]}
            style={{left: WIN.x, top: WIN.y}}
          />
          <div style={{position: 'absolute', left: SX, top: SY, boxShadow: '0 8px 28px rgba(15,23,42,.14)'}}>{slide}</div>
          <Sheet t={t} {...e.sheet} x={SHEET.x} y={SHEET.y} w={SHEET.w} h={SHEET.h} rowH={SHEET.rowH} from="right" />
          {[T.dblChart, T.cell, T.dblTitle, T.dblStat].map((a) => (
            <ClickRing key={a} t={t} at={a} x={cur.x} y={cur.y} />
          ))}
          <Cursor x={cur.x} y={cur.y} down={isDown(t, e.clicks)} opacity={P(t, 12.25, 12.4)} />
        </div>
      </div>
      <Karaoke t={t} words={vwords('edit1')} a={12.8} b={15.4} y={952} />
      <Karaoke t={t} words={vwords('edit2')} a={15.45} b={18.5} y={952} />
    </AbsoluteFill>
  );
};

/* =========================== 18.6–22 QA =========================== */
export const BOXES: number[][] = [G.kicker, G.title, G.chart, [G.stat[0], G.stat[1], 140, G.stat[3]], [G.label[0], G.label[1], 150, G.label[3]], [G.note[0], G.note[1], 290, G.note[3]], [G.source[0], G.source[1], 170, G.source[3]]];
export const QaBoxes: React.FC<{k: number; scanX: number}> = ({k, scanX}) => (
  <>
    {BOXES.map((r, i) => {
      const hit = P(scanX * 1280, r[0], r[0] + 40);
      if (hit <= 0) return null;
      return <div key={i} style={{position: 'absolute', left: r[0] * k - 4, top: r[1] * k - 4, width: r[2] * k + 8, height: r[3] * k + 8, border: `3px solid ${C.ok}`, borderRadius: 5, opacity: hit, background: 'rgba(16,185,129,.08)'}} />;
    })}
  </>
);
const QaPanel: React.FC<{t: number; src: string; x: number; y: number; w: number; label: string; scanX: number; delay: number}> = ({t, src, x, y, w, label, scanX, delay}) => {
  const q = rise(t, T.qaIn + delay, 0.5);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: q, transform: `translateY(${(1 - q) * 60}px)`}}>
      <div style={{position: 'relative', width: w, height: w * 0.5625, borderRadius: 12, overflow: 'hidden', boxShadow: '0 40px 80px -36px rgba(0,0,0,.9)', outline: '1px solid rgba(174,176,214,.25)'}}>
        <Img src={src} style={{width: '100%', height: '100%'}} />
        <QaBoxes k={w / 1280} scanX={scanX} />
        {scanX > 0 && scanX < 1 ? <div style={{position: 'absolute', top: 0, bottom: 0, left: scanX * w - 2, width: 4, background: C.indigoLight, boxShadow: '0 0 30px 10px rgba(129,140,248,.6)'}} /> : null}
      </div>
      <div style={{marginTop: 22, display: 'flex', justifyContent: 'center', font: `700 28px ${BODY}`, color: C.darkInk}}>{label}</div>
    </div>
  );
};
export const QAScene: React.FC<{t: number}> = ({t}) => {
  const scan = P(t, T.scan[0], T.scan[1]);
  const badge = pop(t, T.badge, 0.45);
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <MaskWords t={t} words={vw('qa')} times={vt('qa')} colors={[C.amber]} style={{position: 'absolute', left: 0, right: 0, top: 100, justifyContent: 'center', font: `700 72px/1.1 ${HEAD}`, letterSpacing: '-0.03em', color: C.darkInk}} />
      <QaPanel t={t} src={img('demo-design.png')} x={130} y={280} w={800} label="Designed (HTML)" scanX={scan} delay={0} />
      <QaPanel t={t} src={img('demo-office.png')} x={990} y={280} w={800} label="Rendered in LibreOffice" scanX={scan} delay={0.12} />
      {badge > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 870, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${badge})`, background: C.ok, color: '#04241a', font: `700 38px ${HEAD}`, padding: '18px 34px', borderRadius: 999, boxShadow: '0 20px 50px -18px rgba(16,185,129,.8)'}}>✓ Every text box matches. Nothing overflows.</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* =========================== 22–24 OUTPUTS =========================== */
export const CHIPS: [string, string][] = [
  ['.pptx', 'editable'],
  ['.pdf', 'to send'],
  ['notes', 'for the speaker'],
  ['brand', 'remembered'],
  ['video', 'narrated'],
];
export const Chip: React.FC<{t: number; i: number; a: string; b: string; size?: number}> = ({t, i, a, b, size = 52}) => {
  const q = pop(t, T.chips + i * 0.18, 0.36);
  return (
    <div style={{transform: `scale(${q}) translateY(${(1 - Math.min(1, q)) * 40}px)`, opacity: Math.min(1, q * 2), background: C.darkSurface, border: '2px solid rgba(129,140,248,.45)', borderRadius: 22, padding: `${size * 0.46}px ${size * 0.58}px`, textAlign: 'center', minWidth: size * 4.4}}>
      <div style={{font: `700 ${size}px ${MONO}`, color: i === 0 ? C.amber : C.indigoLight}}>{a}</div>
      <div style={{font: `400 ${size / 2}px ${BODY}`, color: C.darkMuted, marginTop: 6}}>{b}</div>
    </div>
  );
};
export const OutScene: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <DarkBg t={t} />
    <MaskWords t={t} words={vw('out')} times={vt('out')} colors={[undefined, undefined, C.amber]} style={{position: 'absolute', left: 0, right: 0, top: 260, justifyContent: 'center', font: `700 96px/1.1 ${HEAD}`, letterSpacing: '-0.035em', color: C.darkInk}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center', gap: 26}}>
      {CHIPS.map(([a, b], i) => (
        <Chip key={a} t={t} i={i} a={a} b={b} />
      ))}
    </div>
  </AbsoluteFill>
);

/* =========================== 24–30 CTA =========================== */
export const CtaBg: React.FC = () => (
  <>
    <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 80% at 50% 30%, #6366f1 0%, ${C.indigo} 40%, #2e1f8f 100%)`}} />
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,.12) 2px, transparent 2px)', backgroundSize: '40px 40px', opacity: 0.5}} />
  </>
);
export const ctaState = (t: number) => ({
  wm: pop(t, T.wordmark, 0.5),
  pulse: 1 + 0.05 * Math.sin(Math.PI * P(t, T.free, T.free + 0.35)),
  ring: P(t, T.free, T.free + 0.9),
  cmd: typed(INSTALL, t, T.typeInstall, 0.03),
  box: rise(t, T.box, 0.45),
  caret: Math.floor(t * 2.6) % 2 === 0,
  url: rise(t, T.free + 0.15),
  sub: rise(t, T.free + 0.35),
});
export const CtaScene: React.FC<{t: number}> = ({t}) => {
  const c = ctaState(t);
  return (
    <AbsoluteFill>
      <CtaBg />
      {c.ring > 0 && c.ring < 1 ? <div style={{position: 'absolute', left: 960 - 200 - c.ring * 700, top: 245 - 200 - c.ring * 700, width: 400 + c.ring * 1400, height: 400 + c.ring * 1400, borderRadius: '50%', border: '4px solid rgba(255,255,255,.6)', opacity: 1 - c.ring}} /> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center', font: `700 210px/1 ${HEAD}`, letterSpacing: '-0.05em', color: '#fff', transform: `scale(${c.wm * c.pulse})`}}>/deck</div>
      <MaskWords t={t} words={vw('cta')} times={vt('cta')} colors={[undefined, undefined, undefined, undefined, undefined, C.amber, C.amber, C.amber]} style={{position: 'absolute', left: 0, right: 0, top: 400, justifyContent: 'center', font: `700 64px/1.1 ${HEAD}`, letterSpacing: '-0.025em', color: '#fff'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 545, display: 'flex', justifyContent: 'center', opacity: c.box, transform: `translateY(${(1 - c.box) * 40}px)`}}>
        <div style={{background: C.dark, borderRadius: 18, padding: '28px 44px', font: `400 40px ${MONO}`, color: '#fff', width: 1300, boxSizing: 'border-box', whiteSpace: 'nowrap', boxShadow: '0 40px 80px -30px rgba(0,0,0,.6)', border: '1px solid rgba(255,255,255,.18)'}}>
          <span style={{color: C.amber}}>$ </span>
          {c.cmd}
          <span style={{display: 'inline-block', width: 20, height: 44, marginLeft: 4, verticalAlign: '-8px', background: c.caret ? C.indigoLight : 'transparent'}} />
        </div>
      </div>
      <MaskWords t={t} words={vw('free')} times={vt('free')} colors={[C.amber]} style={{position: 'absolute', left: 0, right: 0, top: 735, justifyContent: 'center', font: `700 72px/1.1 ${HEAD}`, letterSpacing: '-0.03em', color: '#fff'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 845, textAlign: 'center', font: `700 44px ${HEAD}`, color: '#fff', opacity: c.url, transform: `translateY(${(1 - c.url) * 30}px)`}}>github.com/MBGrao/deck-skill</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 915, textAlign: 'center', font: `400 32px ${BODY}`, color: 'rgba(255,255,255,.82)', opacity: c.sub, transform: `translateY(${(1 - c.sub) * 30}px)`}}>MIT · Claude Code &amp; Codex</div>
    </AbsoluteFill>
  );
};
