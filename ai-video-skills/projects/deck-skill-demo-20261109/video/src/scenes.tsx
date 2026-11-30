import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, HEAD, BODY, MONO, S, P, L, eo, eio, pop, rise, typed} from './brand';
import {AppWindow, Caption, ClickRing, Cursor, DarkBg, DemoSlide, MaskWords, Mini, Terminal, cursorAt, isDown} from './parts';
import G from './demoGeom.json';

const img = (n: string) => staticFile(`img/${n}`);
const SLIDES = Array.from({length: 9}, (_, i) => img(`slide-0${i + 1}.png`));

/* =========================== 0–4 HOOK =========================== */
// what most AI tools hand you: a slide that is one flat picture
const AiSlide: React.FC = () => (
  <div style={{width: 1280, height: 720, position: 'relative', overflow: 'hidden', background: 'linear-gradient(130deg, #1e1b4b 0%, #6d28d9 55%, #db2777 100%)', filter: 'blur(1.4px) saturate(1.1)'}}>
    <div style={{position: 'absolute', left: 80, top: 90, font: `700 84px/1.05 ${HEAD}`, color: '#fff', letterSpacing: '-0.02em'}}>Q3 Growth Strategy</div>
    <div style={{position: 'absolute', left: 84, top: 200, font: `400 30px ${BODY}`, color: 'rgba(255,255,255,.75)'}}>Scaling synergies acros key verticals</div>
    {[0.35, 0.5, 0.62, 0.8, 0.95].map((h, i) => (
      <div key={i} style={{position: 'absolute', left: 120 + i * 120, bottom: 110, width: 80, height: 330 * h, borderRadius: 10, background: 'linear-gradient(180deg, #fde68a, #f472b6)', boxShadow: '0 0 40px rgba(253,230,138,.55)'}} />
    ))}
    {['Qtr1', 'Qaurter', 'Q3', 'Qtr 4', 'Q5'].map((s, i) => (
      <div key={s} style={{position: 'absolute', left: 120 + i * 120, bottom: 64, width: 80, textAlign: 'center', font: `400 22px ${BODY}`, color: 'rgba(255,255,255,.7)'}}>{s}</div>
    ))}
    <div style={{position: 'absolute', right: 90, top: 300, width: 400, height: 300, borderRadius: 26, background: 'rgba(255,255,255,.12)', border: '1px solid rgba(255,255,255,.3)', padding: 34}}>
      <div style={{font: `700 92px/1 ${HEAD}`, color: '#fde68a'}}>+212%</div>
      <div style={{font: `400 26px/1.4 ${BODY}`, color: 'rgba(255,255,255,.8)', marginTop: 18}}>Revnue grwoth yoy across all segmants</div>
    </div>
  </div>
);

export const HookScene: React.FC<{t: number}> = ({t}) => {
  // window: x 860, y 220, 980x640 → canvas origin (1050, 308), slide 680x382.5 at canvas (50, 80)
  const win = {x: 860, y: 220, w: 980, h: 640};
  const sl = {x: win.x + 190 + 55, y: win.y + 88 + 84, w: 680, h: 382.5};
  const enter = eo(P(t, 0.05, 0.6));
  const clickT = 2.2;
  const sel = t >= clickT;
  const shake = t > 2.75 && t < 3.15 ? Math.sin((t - 2.75) * 70) * 14 * (1 - P(t, 2.75, 3.15)) : 0;
  const cur = cursorAt(t, [
    [1.0, 1880, 1060],
    [2.05, sl.x + 210, sl.y + 62],
    [2.6, sl.x + 222, sl.y + 66],
    [2.75, sl.x + 222, sl.y + 66],
  ]);
  const pill = pop(t, clickT + 0.12, 0.35);
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <MaskWords
        t={t}
        words={['You', "can't", 'edit', 'the', 'deck', 'your', 'AI', 'just', 'made.']}
        times={[0.1, 0.22, 0.34, 0.5, 0.62, 0.78, 0.9, 1.02, 1.14]}
        colors={[undefined, C.amber, C.amber]}
        style={{position: 'absolute', left: 110, top: 360, width: 700, font: `700 104px/1.04 ${HEAD}`, letterSpacing: '-0.035em', color: C.darkInk}}
      />
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', transform: `translateX(${(1 - enter) * 260 + shake}px)`, opacity: enter}}>
        <AppWindow
          w={win.w}
          h={win.h}
          file="ai-deck.pptx"
          tab={sel ? 'Picture Format' : undefined}
          active={0}
          rail={[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{width: '100%', height: '100%', background: i === 0 ? undefined : 'linear-gradient(130deg,#312e81,#9d174d)', opacity: i === 0 ? 1 : 0.6}}>
              {i === 0 ? (
                <Mini w={136}>
                  <AiSlide />
                </Mini>
              ) : null}
            </div>
          ))}
          style={{left: win.x, top: win.y}}
        />
        <div style={{position: 'absolute', left: sl.x, top: sl.y, width: sl.w, height: sl.h, overflow: 'hidden', boxShadow: '0 6px 20px rgba(0,0,0,.18)'}}>
          <Mini w={sl.w}>
            <AiSlide />
          </Mini>
        </div>
        {sel ? (
          <div style={{position: 'absolute', left: sl.x - 3, top: sl.y - 3, width: sl.w + 6, height: sl.h + 6, border: `3px solid ${C.sel}`, opacity: eo(P(t, clickT, clickT + 0.12))}}>
            {[[0, 0], [50, 0], [100, 0], [0, 50], [100, 50], [0, 100], [50, 100], [100, 100]].map(([x, y], i) => (
              <i key={i} style={{position: 'absolute', left: `calc(${x}% - 8px)`, top: `calc(${y}% - 8px)`, width: 16, height: 16, borderRadius: '50%', background: '#fff', border: `3px solid ${C.sel}`, display: 'block'}} />
            ))}
            <div style={{position: 'absolute', left: -3, top: -44, background: C.sel, color: '#fff', font: `700 20px ${BODY}`, padding: '6px 12px', borderRadius: '6px 6px 0 0'}}>Picture · 1 object</div>
          </div>
        ) : null}
        {pill > 0 ? (
          <div style={{position: 'absolute', left: cur.x + 34, top: cur.y + 40, transform: `scale(${pill})`, transformOrigin: '0 0', background: C.red, color: '#fff', font: `700 30px ${BODY}`, padding: '12px 22px', borderRadius: 14, boxShadow: '0 18px 40px -12px rgba(239,68,68,.7)', whiteSpace: 'nowrap', zIndex: 55}}>
            ✕ Can't edit text
          </div>
        ) : null}
        <ClickRing t={t} at={clickT} x={cur.x} y={cur.y} />
        <ClickRing t={t} at={2.7} x={cur.x} y={cur.y} color={C.red} />
        <Cursor x={cur.x} y={cur.y} down={isDown(t, [clickT, 2.7])} opacity={P(t, 1.0, 1.15)} />
      </div>
      <Caption t={t} a={2.45} b={3.95} y={900} light cx={1350}>
        Click a title. It's one flat picture.
      </Caption>
    </AbsoluteFill>
  );
};

/* =========================== 4–8 TERMINAL =========================== */
const CMD = '/deck make a launch deck from this repo';
const STEPS: [number, string, string][] = [
  [5.9, 'inspect', 'README, code, brand colours, fonts, logo'],
  [6.4, 'plan', '9 slides · every number has a source'],
  [6.9, 'design', 'HTML on a strict grid, in your brand'],
  [7.3, 'export', 'deck.pptx + deck.pdf · 104 editable objects'],
];
export const TermScene: React.FC<{t: number}> = ({t}) => {
  const typedCmd = typed(CMD, t, 4.3, 0.028);
  const caretOn = t < 5.6 && Math.floor(t * 2.6) % 2 === 0;
  const enterQ = eo(P(t, S.term, S.term + 0.45));
  const zoom = L(1, 1.06, eio(P(t, 7.4, 8)));
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <div style={{position: 'absolute', left: 230, top: 210, font: `700 52px ${HEAD}`, color: C.darkInk, letterSpacing: '-0.02em', opacity: rise(t, 4.05), transform: `translateY(${(1 - rise(t, 4.05)) * 30}px)`}}>
        <span style={{color: C.indigoLight}}>/deck</span> reads the real thing. Then designs.
      </div>
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - enterQ) * 80}px) scale(${zoom})`, opacity: enterQ}}>
        <Terminal w={1460} h={540} style={{left: 230, top: 320}}>
          <div>
            <span style={{color: C.amber}}>›</span> <span style={{color: '#fff'}}>{typedCmd}</span>
            <span style={{display: 'inline-block', width: 16, height: 34, marginLeft: 4, verticalAlign: '-5px', background: caretOn ? C.indigoLight : 'transparent'}} />
          </div>
          <div style={{height: 24}} />
          {STEPS.map(([at, k, v], i) => {
            const q = rise(t, at, 0.35);
            if (q <= 0) return null;
            const done = i < STEPS.length - 1 ? t >= STEPS[i + 1][0] : t >= at + 0.35;
            const spin = '◐◓◑◒'[Math.floor(t * 12) % 4];
            const last = i === STEPS.length - 1;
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
  // push in on the centre slide before the cut
  const z = eio(P(t, 11.2, 12));
  const scale = L(1, 1.9, z);
  const cx = 960;
  const cy = gy + th * 1.5 + gap;
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <MaskWords
        t={t}
        words={['9', 'slides.', 'On', 'brand.', 'Speaker', 'notes', 'included.']}
        times={[8.1, 8.2, 8.5, 8.6, 9.0, 9.1, 9.2]}
        out={11.15}
        colors={[C.amber, C.amber]}
        style={{position: 'absolute', left: 0, right: 0, top: 64, justifyContent: 'center', font: `700 78px/1.1 ${HEAD}`, letterSpacing: '-0.03em', color: C.darkInk}}
      />
      <div style={{position: 'absolute', inset: 0, transform: `translate(${cx}px, ${cy}px) scale(${scale}) translate(${-cx}px, ${-cy}px)`}}>
        {SLIDES.map((src, i) => {
          const r = Math.floor(i / 3);
          const c = i % 3;
          const q = pop(t, 8.15 + i * 0.125, 0.42);
          const away = i === 4 ? 0 : z;
          return (
            <div key={i} style={{position: 'absolute', left: gx + c * (tw + gap), top: gy + r * (th + gap), width: tw, height: th, borderRadius: 10, overflow: 'hidden', transform: `scale(${q})`, opacity: Math.min(1, q * 1.5) * (1 - away), boxShadow: '0 30px 60px -28px rgba(0,0,0,.8)', outline: '1px solid rgba(174,176,214,.25)'}}>
              <Img src={src} style={{width: '100%', height: '100%'}} />
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', font: `400 28px ${MONO}`, color: C.darkMuted, opacity: rise(t, 9.6) * (1 - P(t, 11.0, 11.3))}}>
        deck.pptx · deck.pdf · deck.html
      </div>
    </AbsoluteFill>
  );
};

/* =========================== 12–18 EDIT =========================== */
// window at (140, 40) 1640x880 → canvas origin (330, 128); slide (1280x720) at canvas (85, 38) → (415, 166)
const WIN = {x: 140, y: 40, w: 1640, h: 880};
const SX = 415;
const SY = 166;
const sx = (x: number) => SX + x;
const sy = (y: number) => SY + y;
const SHEET = {x: WIN.x + WIN.w - 450, y: WIN.y + 88, w: 450, h: WIN.h - 88};
const ROW_H = 62;
const ROW0 = SHEET.y + 150; // first data row top
const VAL_X = SHEET.x + 250;

const T_DBL_CHART = 12.9;
const T_CELL = 13.85;
const T_ENTER = 14.65;
const T_DBL_TITLE = 15.95;
const T_DBL_STAT = 17.05;
const T_TYPE = 16.2;
const T_STAT4 = 17.3;

// camera keys [t, scale, focusX, focusY]
const CAM: [number, number, number, number][] = [
  [12.0, 1, 960, 540],
  [12.9, 1, 960, 540],
  [13.5, 1.2, 1150, 530],
  [15.4, 1.2, 1150, 530],
  [15.85, 1.28, 930, 400],
  [18, 1.3, 930, 400],
];
const camAt = (t: number) => {
  if (t <= CAM[0][0]) return CAM[0].slice(1) as number[];
  for (let i = 1; i < CAM.length; i++) {
    if (t <= CAM[i][0]) {
      const p = eio(P(t, CAM[i - 1][0], CAM[i][0]));
      return [1, 2, 3].map((k) => L(CAM[i - 1][k], CAM[i][k], p));
    }
  }
  return CAM[CAM.length - 1].slice(1) as number[];
};

const Sheet: React.FC<{t: number; open: number; val: string; editing: boolean; selAll: boolean}> = ({t, open, val, editing, selAll}) => {
  if (open <= 0) return null;
  const rows: [string, string][] = [
    ['2023', '1.0'],
    ['2024', '1.6'],
    ['2025', '2.4'],
    ['2026', val],
  ];
  return (
    <div style={{position: 'absolute', left: SHEET.x, top: SHEET.y, width: SHEET.w, height: SHEET.h, background: '#fff', borderLeft: '1px solid #d6d9e2', boxShadow: '-24px 0 50px -30px rgba(0,0,0,.35)', transform: `translateX(${(1 - open) * (SHEET.w + 30)}px)`, zIndex: 20}}>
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
        {rows.map(([y, v], i) => {
          const isEdit = i === 3 && editing;
          return (
            <div key={y} style={{display: 'flex', height: ROW_H, alignItems: 'center', borderBottom: '1px solid #eceef3', font: `400 28px ${BODY}`, color: C.ink}}>
              <span style={{width: 50, textAlign: 'center', font: `600 18px ${BODY}`, color: '#9ca3af'}}>{i + 2}</span>
              <span style={{width: 170, paddingLeft: 14}}>{y}</span>
              <span style={{flex: 1, height: '100%', display: 'flex', alignItems: 'center', paddingLeft: 14, outline: isEdit ? `3px solid ${C.ok}` : 'none', outlineOffset: -3, fontWeight: i === 3 && t >= T_ENTER ? 700 : 400}}>
                <span style={{background: isEdit && selAll ? 'rgba(37,99,235,.25)' : 'transparent'}}>{v}</span>
                {isEdit && !selAll && Math.floor(t * 3) % 2 === 0 ? <span style={{width: 3, height: 32, background: C.ink, marginLeft: 2}} /> : null}
              </span>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 26, right: 26, top: 92 + 46 + ROW_H * 4 + 26, font: `400 20px/1.4 ${BODY}`, color: '#6b7280'}}>Native chart. The data lives in the file.</div>
    </div>
  );
};

export const EditScene: React.FC<{t: number}> = ({t}) => {
  const enter = eo(P(t, S.edit, S.edit + 0.5));
  // chart data
  const sheetOpen = eo(P(t, 13.1, 13.4)) * (1 - eio(P(t, 15.3, 15.6)));
  const cellVal = t < 14.2 ? '3.0' : t < 14.33 ? '4' : t < 14.46 ? '4.' : '4.0';
  const v2026 = L(3.0, 4.0, eo(P(t, T_ENTER, T_ENTER + 0.5)));
  // title
  const word = t < T_TYPE ? 'tripled' : typed('quadrupled', t, T_TYPE, 0.05);
  const wordSel = t >= T_DBL_TITLE + 0.12 && t < T_TYPE;
  const statNum = t < T_STAT4 ? '3' : '4';
  const statSel = t >= T_DBL_STAT + 0.12 && t < T_STAT4;
  const titleNode = (
    <>
      Revenue{' '}
      <span style={{background: wordSel ? 'rgba(37,99,235,.25)' : 'transparent', color: t >= T_TYPE ? C.indigo : undefined}}>
        {word}
        {t >= T_TYPE && t < 16.95 && Math.floor(t * 4) % 2 === 0 ? <span style={{display: 'inline-block', width: 3, height: 44, background: C.ink, verticalAlign: '-6px'}} /> : null}
      </span>{' '}
      since 2023
    </>
  );
  const statNode = (
    <>
      <span style={{background: statSel ? 'rgba(37,99,235,.25)' : 'transparent'}}>{statNum}</span>×
    </>
  );
  const chartSel = eo(P(t, T_DBL_CHART, T_DBL_CHART + 0.1)) * (1 - P(t, 15.4, 15.6));
  const titleSel = eo(P(t, T_DBL_TITLE, T_DBL_TITLE + 0.1)) * (1 - P(t, 16.85, 17.0));
  const statBox = eo(P(t, T_DBL_STAT, T_DBL_STAT + 0.1));
  const slide = <DemoSlide v2026={v2026} title={titleNode} stat={statNode} chartSel={chartSel} titleSel={titleSel} statSel={statBox} />;
  const thumb = <DemoSlide v2026={v2026} title={titleNode} stat={statNode} />;

  const cur = cursorAt(t, [
    [12.35, 1500, 1000],
    [12.85, sx(430), sy(400)],
    [13.45, sx(430), sy(400)],
    [13.8, VAL_X + 30, ROW0 + ROW_H * 3 + ROW_H / 2],
    [15.55, VAL_X + 30, ROW0 + ROW_H * 3 + ROW_H / 2],
    [15.9, sx(372), sy(122)],
    [16.75, sx(372), sy(122)],
    [17.0, sx(878), sy(362)],
    [17.4, sx(878), sy(362)],
    [17.7, sx(985), sy(480)],
  ]);
  const clicks = [T_DBL_CHART, T_DBL_CHART + 0.13, T_CELL, T_DBL_TITLE, T_DBL_TITLE + 0.13, T_DBL_STAT, T_DBL_STAT + 0.13];
  const [cs, fx, fy] = camAt(t);
  return (
    <AbsoluteFill style={{background: '#dfe3ee'}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${960 - fx * cs}px, ${540 - fy * cs}px) scale(${cs})`}}>
        <div style={{position: 'absolute', inset: 0, opacity: enter, transform: `translateY(${(1 - enter) * 50}px)`}}>
          <AppWindow
            w={WIN.w}
            h={WIN.h}
            file="launch-deck.pptx"
            tab={chartSel > 0.5 ? 'Chart Design' : titleSel > 0.5 || statBox > 0.5 ? 'Shape Format' : undefined}
            active={3}
            rail={[img('slide-01.png'), img('slide-02.png'), img('slide-03.png'), <Mini key="m" w={136}>{thumb}</Mini>, img('slide-05.png'), img('slide-06.png'), img('slide-07.png'), img('slide-08.png')]}
            style={{left: WIN.x, top: WIN.y}}
          />
          <div style={{position: 'absolute', left: SX, top: SY, boxShadow: '0 8px 28px rgba(15,23,42,.14)'}}>{slide}</div>
          <Sheet t={t} open={sheetOpen} val={cellVal} editing={t >= T_CELL && t < T_ENTER} selAll={t >= T_CELL + 0.1 && t < 14.2} />
          <ClickRing t={t} at={T_DBL_CHART} x={cur.x} y={cur.y} />
          <ClickRing t={t} at={T_CELL} x={cur.x} y={cur.y} />
          <ClickRing t={t} at={T_DBL_TITLE} x={cur.x} y={cur.y} />
          <ClickRing t={t} at={T_DBL_STAT} x={cur.x} y={cur.y} />
          <Cursor x={cur.x} y={cur.y} down={isDown(t, clicks)} opacity={P(t, 12.3, 12.45)} />
        </div>
      </div>
      <Caption t={t} a={12.95} b={15.6} y={952}>
        Double-click the chart. Edit the data.
      </Caption>
      <Caption t={t} a={15.95} b={17.98} y={952}>
        Click any text. Just type.
      </Caption>
    </AbsoluteFill>
  );
};

/* =========================== 18–22 QA =========================== */
const BOXES: [number[], number][] = [
  [G.kicker, 0],
  [G.title, 0],
  [G.chart, 0],
  [[G.stat[0], G.stat[1], 140, G.stat[3]], 0],
  [[G.label[0], G.label[1], 150, G.label[3]], 0],
  [[G.note[0], G.note[1], 290, G.note[3]], 0],
  [[G.source[0], G.source[1], 170, G.source[3]], 0],
];
const QaPanel: React.FC<{t: number; src: string; x: number; y: number; w: number; label: string; scanX: number; delay: number}> = ({t, src, x, y, w, label, scanX, delay}) => {
  const k = w / 1280;
  const q = rise(t, 18.25 + delay, 0.5);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: q, transform: `translateY(${(1 - q) * 60}px)`}}>
      <div style={{position: 'relative', width: w, height: w * 0.5625, borderRadius: 12, overflow: 'hidden', boxShadow: '0 40px 80px -36px rgba(0,0,0,.9)', outline: '1px solid rgba(174,176,214,.25)'}}>
        <Img src={src} style={{width: '100%', height: '100%'}} />
        {BOXES.map(([r], i) => {
          const hit = P(scanX * 1280, r[0], r[0] + 40);
          if (hit <= 0) return null;
          return <div key={i} style={{position: 'absolute', left: r[0] * k - 4, top: r[1] * k - 4, width: r[2] * k + 8, height: r[3] * k + 8, border: `3px solid ${C.ok}`, borderRadius: 5, opacity: hit, background: 'rgba(16,185,129,.08)'}} />;
        })}
        {scanX > 0 && scanX < 1 ? (
          <div style={{position: 'absolute', top: 0, bottom: 0, left: scanX * w - 2, width: 4, background: C.indigoLight, boxShadow: `0 0 30px 10px rgba(129,140,248,.6)`}} />
        ) : null}
      </div>
      <div style={{marginTop: 22, display: 'flex', justifyContent: 'center', font: `700 28px ${BODY}`, color: C.darkInk}}>{label}</div>
    </div>
  );
};
export const QAScene: React.FC<{t: number}> = ({t}) => {
  const scan = P(t, 19.0, 20.4);
  const badge = pop(t, 20.55, 0.45);
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <MaskWords
        t={t}
        words={['Checked', 'in', 'a', 'real', 'office', 'app', 'before', 'you', 'see', 'it.']}
        times={[18.1, 18.18, 18.26, 18.34, 18.42, 18.5, 18.62, 18.7, 18.78, 18.86]}
        colors={[C.amber]}
        style={{position: 'absolute', left: 0, right: 0, top: 100, justifyContent: 'center', font: `700 72px/1.1 ${HEAD}`, letterSpacing: '-0.03em', color: C.darkInk}}
      />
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
const CHIPS: [string, string][] = [
  ['.pptx', 'editable'],
  ['.pdf', 'to send'],
  ['notes', 'for the speaker'],
  ['brand', 'remembered'],
  ['video', 'narrated'],
];
export const OutScene: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <DarkBg t={t} />
    <MaskWords
      t={t}
      words={['One', 'prompt.', 'Everything', 'you', 'ship.']}
      times={[22.0, 22.08, 22.2, 22.28, 22.36]}
      colors={[undefined, undefined, C.amber]}
      style={{position: 'absolute', left: 0, right: 0, top: 260, justifyContent: 'center', font: `700 96px/1.1 ${HEAD}`, letterSpacing: '-0.035em', color: C.darkInk}}
    />
    <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center', gap: 26}}>
      {CHIPS.map(([a, b], i) => {
        const q = pop(t, 22.4 + i * 0.18, 0.36);
        return (
          <div key={a} style={{transform: `scale(${q}) translateY(${(1 - Math.min(1, q)) * 40}px)`, opacity: Math.min(1, q * 2), background: C.darkSurface, border: '2px solid rgba(129,140,248,.45)', borderRadius: 22, padding: '24px 30px', textAlign: 'center', minWidth: 230}}>
            <div style={{font: `700 52px ${MONO}`, color: i === 0 ? C.amber : C.indigoLight}}>{a}</div>
            <div style={{font: `400 26px ${BODY}`, color: C.darkMuted, marginTop: 6}}>{b}</div>
          </div>
        );
      })}
    </div>
  </AbsoluteFill>
);

/* =========================== 24–30 CTA =========================== */
const INSTALL = 'npx skills add MBGrao/deck-skill --skill deck';
export const CtaScene: React.FC<{t: number}> = ({t}) => {
  const wm = pop(t, 24.15, 0.5);
  const pulse = 1 + 0.05 * Math.sin(Math.PI * P(t, 28, 28.35));
  const ring = P(t, 28, 28.9);
  const cmd = typed(INSTALL, t, 25.5, 0.032);
  const box = rise(t, 25.2, 0.45);
  const caret = Math.floor(t * 2.6) % 2 === 0;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 80% at 50% 30%, #6366f1 0%, ${C.indigo} 40%, #2e1f8f 100%)`}}>
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,.12) 2px, transparent 2px)', backgroundSize: '40px 40px', opacity: 0.5}} />
      {ring > 0 && ring < 1 ? (
        <div style={{position: 'absolute', left: 960 - 200 - ring * 700, top: 255 - 200 - ring * 700, width: 400 + ring * 1400, height: 400 + ring * 1400, borderRadius: '50%', border: '4px solid rgba(255,255,255,.6)', opacity: 1 - ring}} />
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', font: `700 210px/1 ${HEAD}`, letterSpacing: '-0.05em', color: '#fff', transform: `scale(${wm * pulse})`}}>/deck</div>
      <MaskWords
        t={t}
        words={['Website,', 'repo', 'or', 'doc', 'in.', 'Editable', 'PowerPoint', 'out.']}
        times={[24.55, 24.62, 24.69, 24.76, 24.83, 25.0, 25.08, 25.16]}
        colors={[undefined, undefined, undefined, undefined, undefined, C.amber, C.amber, C.amber]}
        style={{position: 'absolute', left: 0, right: 0, top: 420, justifyContent: 'center', font: `700 64px/1.1 ${HEAD}`, letterSpacing: '-0.025em', color: '#fff'}}
      />
      <div style={{position: 'absolute', left: 0, right: 0, top: 580, display: 'flex', justifyContent: 'center', opacity: box, transform: `translateY(${(1 - box) * 40}px)`}}>
        <div style={{background: C.dark, borderRadius: 18, padding: '30px 44px', font: `400 42px ${MONO}`, color: '#fff', width: 1340, boxSizing: 'border-box', whiteSpace: 'nowrap', boxShadow: '0 40px 80px -30px rgba(0,0,0,.6)', border: '1px solid rgba(255,255,255,.18)'}}>
          <span style={{color: C.amber}}>$ </span>
          {cmd}
          <span style={{display: 'inline-block', width: 20, height: 46, marginLeft: 4, verticalAlign: '-8px', background: caret ? C.indigoLight : 'transparent'}} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', font: `700 52px ${HEAD}`, color: '#fff', opacity: rise(t, 27.2), transform: `translateY(${(1 - rise(t, 27.2)) * 30}px)`}}>github.com/MBGrao/deck-skill</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 875, textAlign: 'center', font: `400 36px ${BODY}`, color: 'rgba(255,255,255,.82)', opacity: rise(t, 27.5), transform: `translateY(${(1 - rise(t, 27.5)) * 30}px)`}}>Free · MIT · Claude Code &amp; Codex</div>
    </AbsoluteFill>
  );
};
