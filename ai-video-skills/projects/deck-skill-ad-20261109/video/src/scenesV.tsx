import React from 'react';
import {AbsoluteFill, Img} from 'remotion';
import {C, HEAD, BODY, MONO, S, P, L, eo, eio, pop, rise, typed} from './brand';
import {AppWindow, ClickRing, Cursor, DarkBg, DemoSlide, Karaoke, MaskWords, Sheet, Terminal, cursorAt, isDown, sheetRowY} from './parts';
import {AI_TITLE, AiThumb, BOXES, CHIPS, Chip, CtaBg, NoEditPill, PictureFrame, SLIDES, STEPS, camAt, ctaState, editState, img, stepState} from './scenes';
import {T, CMD} from './timeline';
import {vt, vw, vwords} from './vo';

// 1080x1920. Platform UI covers roughly y < 200 and y > 1500, so everything that matters sits in between.
const HEADLINE: React.CSSProperties = {position: 'absolute', left: 70, top: 230, width: 940, letterSpacing: '-0.035em', color: C.darkInk};

/* =========================== 0–4 HOOK =========================== */
export const HookV: React.FC<{t: number}> = ({t}) => {
  const win = {x: 40, y: 720, w: 1000, h: 640};
  const sl = {x: win.x + 40, y: win.y + 88 + 17, w: 920, h: 517.5};
  const enter = eo(P(t, -0.12, 0.3));
  const sel = t >= T.hookClick;
  const shake = t > 2.75 && t < 3.15 ? Math.sin((t - 2.75) * 70) * 12 * (1 - P(t, 2.75, 3.15)) : 0;
  const tx = sl.x + sl.w * AI_TITLE[0];
  const ty = sl.y + sl.h * AI_TITLE[1];
  const cur = cursorAt(t, [
    [0.6, 1000, 1700],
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
        style={{...HEADLINE, font: `700 104px/1.02 ${HEAD}`}}
      />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - enter) * 160}px) translateX(${shake}px)`, opacity: enter}}>
        <AppWindow w={win.w} h={win.h} file="ai-deck.pptx" tab={sel ? 'Picture Format' : undefined} railW={0} style={{left: win.x, top: win.y}} />
        <div style={{position: 'absolute', left: sl.x, top: sl.y, width: sl.w, height: sl.h, overflow: 'hidden', boxShadow: '0 6px 20px rgba(0,0,0,.18)'}}>
          <Img src={img('ai-slide.png')} style={{width: '100%', height: '100%'}} />
        </div>
        {sel ? <PictureFrame t={t} x={sl.x} y={sl.y} w={sl.w} h={sl.h} inside /> : null}
        {/* the other 8 slides: pictures too */}
        <div style={{position: 'absolute', left: 45, top: 1392, display: 'flex', gap: 10}}>
          {Array.from({length: 9}, (_, i) => {
            const hit = P(t, T.hookClick + 0.15 + i * 0.05, T.hookClick + 0.3 + i * 0.05);
            return (
              <div key={i} style={{position: 'relative', width: 100, height: 56, borderRadius: 5, overflow: 'hidden', outline: hit > 0 ? `3px solid rgba(239,68,68,${hit})` : '1px solid rgba(174,176,214,.3)', opacity: rise(t, 0.2 + i * 0.04)}}>
                <AiThumb i={i} />
                {hit > 0 ? <div style={{position: 'absolute', right: 3, bottom: 3, background: C.red, color: '#fff', font: `700 12px ${BODY}`, padding: '1px 5px', borderRadius: 3, opacity: hit}}>IMG</div> : null}
              </div>
            );
          })}
        </div>
        {pill > 0 ? <NoEditPill x={cur.x + 34} y={cur.y + 44} s={pill} size={36} /> : null}
        <ClickRing t={t} at={T.hookClick} x={cur.x} y={cur.y} />
        <ClickRing t={t} at={T.hookClick2} x={cur.x} y={cur.y} color={C.red} />
        <Cursor x={cur.x} y={cur.y} down={isDown(t, [T.hookClick, T.hookClick2])} opacity={P(t, 0.6, 0.75)} />
      </div>
    </AbsoluteFill>
  );
};

/* =========================== 4–8 TERMINAL =========================== */
export const TermV: React.FC<{t: number}> = ({t}) => {
  const typedCmd = typed(CMD, t, T.typeCmd, 0.028);
  const caretOn = t < T.enter && Math.floor(t * 2.6) % 2 === 0;
  const enterQ = eo(P(t, S.term, S.term + 0.45));
  const zoom = L(1, 1.05, eio(P(t, 7.4, 8)));
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <MaskWords t={t} words={vw('term')} times={vt('term')} breaks={[2, 5]} colors={[C.indigoLight]} style={{...HEADLINE, font: `700 88px/1.05 ${HEAD}`}} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - enterQ) * 80}px) scale(${zoom})`, opacity: enterQ}}>
        <Terminal w={1000} h={780} style={{left: 40, top: 600}}>
          <div style={{whiteSpace: 'nowrap'}}>
            <span style={{color: C.amber}}>›</span> <span style={{color: '#fff'}}>{typedCmd}</span>
            <span style={{display: 'inline-block', width: 16, height: 34, marginLeft: 4, verticalAlign: '-5px', background: caretOn ? C.indigoLight : 'transparent'}} />
          </div>
          <div style={{height: 30}} />
          {STEPS.map(([, k, v], i) => {
            const {q, done, spin, last} = stepState(t, i);
            if (q <= 0) return null;
            return (
              <div key={k} style={{opacity: q, transform: `translateX(${(1 - q) * -30}px)`, marginBottom: 18}}>
                <div style={{display: 'flex', gap: 20}}>
                  <span style={{color: done ? C.ok : C.indigoLight, width: 30}}>{done ? '✓' : spin}</span>
                  <span style={{color: last && done ? C.ok : C.indigoLight, fontWeight: 700}}>{k}</span>
                </div>
                <div style={{paddingLeft: 50, font: `400 26px/1.45 ${MONO}`, color: last && done ? '#fff' : C.darkMuted, fontWeight: last && done ? 700 : 400}}>{v}</div>
              </div>
            );
          })}
        </Terminal>
      </div>
    </AbsoluteFill>
  );
};

/* =========================== 8–12 GRID =========================== */
export const GridV: React.FC<{t: number}> = ({t}) => {
  const tw = 316;
  const th = 177.75;
  const gap = 18;
  const gx = (1080 - (tw * 3 + gap * 2)) / 2;
  const gy = 600;
  const z = eio(P(t, T.gridZoom, S.edit));
  const scale = L(1, 2.4, z);
  const cx = 540;
  const cy = gy + th * 1.5 + gap;
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <MaskWords t={t} words={vw('grid')} times={vt('grid')} breaks={[3, 5]} out={11.15} colors={[C.amber, C.amber]} style={{...HEADLINE, font: `700 86px/1.05 ${HEAD}`}} />
      <div style={{position: 'absolute', inset: 0, transform: `translate(${cx}px, ${cy}px) scale(${scale}) translate(${-cx}px, ${-cy}px)`}}>
        {SLIDES.map((src, i) => {
          const r = Math.floor(i / 3);
          const c = i % 3;
          const q = pop(t, T.tiles + i * 0.125, 0.42);
          const away = i === 4 ? 0 : z;
          return (
            <div key={i} style={{position: 'absolute', left: gx + c * (tw + gap), top: gy + r * (th + gap), width: tw, height: th, borderRadius: 8, overflow: 'hidden', transform: `scale(${q})`, opacity: Math.min(1, q * 1.5) * (1 - away), boxShadow: '0 24px 50px -24px rgba(0,0,0,.8)', outline: '1px solid rgba(174,176,214,.25)'}}>
              <Img src={src} style={{width: '100%', height: '100%'}} />
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', font: `400 30px ${MONO}`, color: C.darkMuted, opacity: rise(t, 9.6) * (1 - P(t, 11.0, 11.3))}}>deck.pptx · deck.pdf · deck.html</div>
    </AbsoluteFill>
  );
};

/* =========================== 12–18.6 EDIT =========================== */
// window (30,200) 1020x1180, no rail → canvas origin (30, 288); slide at 0.75 → origin (60, 312), 960x540
const WIN = {x: 30, y: 200, w: 1020, h: 1180};
const K = 0.75;
const SX = 60;
const SY = 312;
const sx = (x: number) => SX + x * K;
const sy = (y: number) => SY + y * K;
const SHEET = {x: WIN.x, y: 870, w: WIN.w, h: WIN.y + WIN.h - 870, rowH: 60};
const VAL_X = SHEET.x + 26 + 50 + 170 + 60;
const CAM: [number, number, number, number][] = [
  [S.edit, 1, 540, 960],
  [T.sheetClose + 0.05, 1, 540, 960],
  [T.sheetClose + 0.55, 1.12, 540, 882],
  [S.qa, 1.13, 540, 882],
];
export const EditV: React.FC<{t: number}> = ({t}) => {
  const enter = eo(P(t, S.edit, S.edit + 0.5));
  const e = editState(t);
  const cellY = sheetRowY(SHEET.y, SHEET.rowH, 3);
  const cur = cursorAt(t, [
    [12.3, 900, 1500],
    [12.75, sx(430), sy(400)],
    [13.3, sx(430), sy(400)],
    [13.7, VAL_X, cellY],
    [15.4, VAL_X, cellY],
    [15.9, sx(372), sy(122)],
    [17.2, sx(372), sy(122)],
    [17.45, sx(878), sy(362)],
    [17.8, sx(878), sy(362)],
    [18.05, sx(1000), sy(500)],
  ]);
  const [cs, fx, fy] = camAt(t, CAM);
  return (
    <AbsoluteFill style={{background: '#dfe3ee'}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${540 - fx * cs}px, ${960 - fy * cs}px) scale(${cs})`}}>
        <div style={{position: 'absolute', inset: 0, opacity: enter, transform: `translateY(${(1 - enter) * 50}px)`}}>
          <AppWindow w={WIN.w} h={WIN.h} file="launch-deck.pptx" tab={e.tab} railW={0} style={{left: WIN.x, top: WIN.y}} />
          <div style={{position: 'absolute', left: SX, top: SY, width: 1280 * K, height: 720 * K, boxShadow: '0 8px 28px rgba(15,23,42,.14)'}}>
            <div style={{transform: `scale(${K})`, transformOrigin: '0 0'}}>
              <DemoSlide v2026={e.v2026} title={e.title} stat={e.stat} chartSel={e.chartSel} titleSel={e.titleSel} statSel={e.statBox} />
            </div>
          </div>
          {/* notes pane under the slide, as in the app */}
          <div style={{position: 'absolute', left: SHEET.x, top: SHEET.y, width: SHEET.w, height: SHEET.h, background: '#f6f7fa', borderTop: '1px solid #dfe2ea', padding: '26px 30px', boxSizing: 'border-box'}}>
            <div style={{font: `700 22px ${BODY}`, color: '#6b7280', letterSpacing: '0.08em'}}>SPEAKER NOTES</div>
            <div style={{font: `400 28px/1.5 ${BODY}`, color: C.ink, marginTop: 14}}>Lead with the trend, then the number. Say it's example data.</div>
          </div>
          <Sheet t={t} {...e.sheet} x={SHEET.x} y={SHEET.y} w={SHEET.w} h={SHEET.h} rowH={SHEET.rowH} from="bottom" />
          {[T.dblChart, T.cell, T.dblTitle, T.dblStat].map((a) => (
            <ClickRing key={a} t={t} at={a} x={cur.x} y={cur.y} />
          ))}
          <Cursor x={cur.x} y={cur.y} down={isDown(t, e.clicks)} opacity={P(t, 12.25, 12.4)} />
        </div>
      </div>
      <Karaoke t={t} words={vwords('edit1')} a={12.8} b={15.4} y={1420} cx={540} maxW={1000} size={44} />
      <Karaoke t={t} words={vwords('edit2')} a={15.45} b={18.5} y={1420} cx={540} maxW={1000} size={44} />
    </AbsoluteFill>
  );
};

/* =========================== 18.6–22 QA =========================== */
export const QAV: React.FC<{t: number}> = ({t}) => {
  const W = 1000;
  const H = W * 0.5625;
  const x = 40;
  const y = 640;
  const scan = P(t, T.scan[0], T.scan[1]);
  // the divider sweeps across, then settles in the middle so both renders stay visible
  const div = t < T.scan[1] ? scan : L(1, 0.5, eio(P(t, T.scan[1], T.scan[1] + 0.35)));
  const q = rise(t, T.qaIn, 0.5);
  const badge = pop(t, T.badge, 0.45);
  const k = W / 1280;
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <MaskWords t={t} words={vw('qa')} times={vt('qa')} breaks={[3, 6]} colors={[C.amber]} style={{...HEADLINE, font: `700 84px/1.05 ${HEAD}`}} />
      <div style={{position: 'absolute', left: x, top: y - 56, width: W, display: 'flex', justifyContent: 'space-between', font: `700 26px ${BODY}`, letterSpacing: '0.06em', color: C.darkMuted, opacity: q}}>
        <span style={{color: t > T.scan[0] ? C.ok : C.darkMuted}}>LIBREOFFICE RENDER</span>
        <span>DESIGN (HTML)</span>
      </div>
      <div style={{position: 'absolute', left: x, top: y, width: W, height: H, borderRadius: 14, overflow: 'hidden', boxShadow: '0 40px 80px -36px rgba(0,0,0,.9)', outline: '1px solid rgba(174,176,214,.25)', opacity: q, transform: `translateY(${(1 - q) * 60}px)`}}>
        <Img src={img('demo-design.png')} style={{position: 'absolute', width: '100%', height: '100%'}} />
        <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - div) * 100}% 0 0)`}}>
          <Img src={img('demo-office.png')} style={{position: 'absolute', width: '100%', height: '100%'}} />
        </div>
        {BOXES.map((r, i) => {
          const hit = P(scan * 1280, r[0], r[0] + 40);
          if (hit <= 0) return null;
          return <div key={i} style={{position: 'absolute', left: r[0] * k - 4, top: r[1] * k - 4, width: r[2] * k + 8, height: r[3] * k + 8, border: `3px solid ${C.ok}`, borderRadius: 5, opacity: hit, background: 'rgba(16,185,129,.08)'}} />;
        })}
        {t > T.scan[0] ? <div style={{position: 'absolute', top: 0, bottom: 0, left: div * W - 2, width: 4, background: C.indigoLight, boxShadow: '0 0 30px 10px rgba(129,140,248,.6)'}} /> : null}
      </div>
      {badge > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1270, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${badge})`, background: C.ok, color: '#04241a', font: `700 44px ${HEAD}`, padding: '20px 36px', borderRadius: 999, boxShadow: '0 20px 50px -18px rgba(16,185,129,.8)', whiteSpace: 'nowrap'}}>✓ Every text box matches</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* =========================== 22–24 OUTPUTS =========================== */
export const OutV: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <DarkBg t={t} />
    <MaskWords t={t} words={vw('out')} times={vt('out')} breaks={[1, 2]} colors={[undefined, undefined, C.amber]} style={{position: 'absolute', left: 0, right: 0, top: 330, justifyContent: 'center', textAlign: 'center', font: `700 116px/1.05 ${HEAD}`, letterSpacing: '-0.04em', color: C.darkInk}} />
    <div style={{position: 'absolute', left: 60, right: 60, top: 800, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 24}}>
      {CHIPS.map(([a, b], i) => (
        <Chip key={a} t={t} i={i} a={a} b={b} size={50} />
      ))}
    </div>
  </AbsoluteFill>
);

/* =========================== 24–30 CTA =========================== */
export const CtaV: React.FC<{t: number}> = ({t}) => {
  const c = ctaState(t);
  return (
    <AbsoluteFill>
      <CtaBg />
      {c.ring > 0 && c.ring < 1 ? <div style={{position: 'absolute', left: 540 - 200 - c.ring * 600, top: 515 - 200 - c.ring * 600, width: 400 + c.ring * 1200, height: 400 + c.ring * 1200, borderRadius: '50%', border: '4px solid rgba(255,255,255,.6)', opacity: 1 - c.ring}} /> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', font: `700 230px/1 ${HEAD}`, letterSpacing: '-0.05em', color: '#fff', transform: `scale(${c.wm * c.pulse})`}}>/deck</div>
      <MaskWords t={t} words={vw('cta')} times={vt('cta')} breaks={[4]} colors={[undefined, undefined, undefined, undefined, undefined, C.amber, C.amber, C.amber]} style={{position: 'absolute', left: 40, right: 40, top: 700, justifyContent: 'center', font: `700 66px/1.12 ${HEAD}`, letterSpacing: '-0.025em', color: '#fff'}} />
      <div style={{position: 'absolute', left: 40, width: 1000, top: 900, opacity: c.box, transform: `translateY(${(1 - c.box) * 40}px)`}}>
        <div style={{background: C.dark, borderRadius: 18, padding: '26px 34px', font: `400 30px ${MONO}`, color: '#fff', whiteSpace: 'nowrap', boxShadow: '0 40px 80px -30px rgba(0,0,0,.6)', border: '1px solid rgba(255,255,255,.18)'}}>
          <span style={{color: C.amber}}>$ </span>
          {c.cmd}
          <span style={{display: 'inline-block', width: 16, height: 34, marginLeft: 4, verticalAlign: '-6px', background: c.caret ? C.indigoLight : 'transparent'}} />
        </div>
      </div>
      <MaskWords t={t} words={vw('free')} times={vt('free')} colors={[C.amber]} style={{position: 'absolute', left: 0, right: 0, top: 1060, justifyContent: 'center', font: `700 92px/1.1 ${HEAD}`, letterSpacing: '-0.035em', color: '#fff'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1190, textAlign: 'center', font: `700 46px ${HEAD}`, color: '#fff', opacity: c.url, transform: `translateY(${(1 - c.url) * 30}px)`}}>github.com/MBGrao/deck-skill</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1265, textAlign: 'center', font: `400 34px ${BODY}`, color: 'rgba(255,255,255,.82)', opacity: c.sub, transform: `translateY(${(1 - c.sub) * 30}px)`}}>MIT · Claude Code &amp; Codex</div>
    </AbsoluteFill>
  );
};
