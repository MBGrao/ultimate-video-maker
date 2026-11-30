import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, EV, FPS, GRAD, LN, MONO, P, SANS, SC, SCENES, SERIF, SERIF_I, clamp, ei, eio, eo, eo5, L, pop, rise, rnd} from './brand';
import {AppFrame, Aurora, Avatar, Captions, Card, Chip, Embers, Eyebrow, GradText, Grain, H1, Shot, Typed, Vignette, useLay} from './ui';

type S = {t: number};
const F = 1 / FPS;
const img = (name: string, V: boolean) => `img/${name}_${V ? 'v' : 'h'}.png`;
const HANDLES = ['anna.yogaflow', 'mia_breathwork', 'lisa.moves', 'jana.energie', 'sophie.coaching', 'nele.atmet', 'kim.flow', 'paula.balance', 'emma.atem', 'lea.yogini', 'clara.reiki', 'marie.move'];

// ======================= 1 · MIDNIGHT =======================
const Night: React.FC<S> = ({t}) => {
  const {W, H, V} = useLay();
  const colon = Math.floor(t * 1.6) % 2 === 0;
  return (
    <AbsoluteFill>
      <Shot t={t} src={img('night', V)} a={0} b={SC.night.end} s0={1.04} s1={1.16} fx={V ? 0.7 : 0.5} fy={V ? 0.6 : 0.62} filter="saturate(.85) brightness(.92)" />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(4,10,20,.55) 0%, transparent 30%, transparent 55%, rgba(4,8,16,.85) 100%)'}} />
      {/* rain streaks */}
      <AbsoluteFill style={{opacity: 0.18}}>
        {Array.from({length: 40}).map((_, i) => {
          const x = rnd(i) * W, sp = 900 + rnd(i + 7) * 500, y = ((t * sp + rnd(i + 3) * H) % (H + 200)) - 200;
          return <div key={i} style={{position: 'absolute', left: x, top: y, width: 2, height: 70 + rnd(i + 9) * 60, background: 'linear-gradient(transparent, rgba(190,220,255,.8))', transform: 'rotate(8deg)'}} />;
        })}
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: V ? 250 : 110, textAlign: 'center', opacity: eo(P(t, 0.15, 0.8))}}>
        <div style={{fontFamily: MONO, fontWeight: 600, fontSize: V ? 92 : 78, color: C.silver, letterSpacing: '0.04em', textShadow: '0 0 30px rgba(120,170,255,.45)'}}>
          00<span style={{opacity: colon ? 1 : 0.15}}>:</span>00
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ======================= 2 · A HUNDRED TIMES "HEY" =======================
const Pain: React.FC<S> = ({t}) => {
  const {W, H, V} = useLay();
  const hey = EV.hey, none = EV.keiner, s = SC.pain.start;
  const cols = V ? 4 : 8, N = 100, cw = W / cols, rows = Math.ceil(N / cols), ch = (H - (V ? 120 : 60)) / rows;
  const appear = (i: number) => (i < 5 ? s + 0.25 + i * 0.3 : hey + (i - 5) * 0.022);
  const shown = Array.from({length: N}).filter((_, i) => t >= appear(i)).length;
  const grey = eo(P(t, none - 0.05, none + 0.35));
  const big = 1 - eo(P(t, hey - 0.1, hey + 0.35));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Aurora t={t} dim={0.75} />
      {/* the flood of identical openers */}
      <AbsoluteFill style={{filter: `grayscale(${grey}) brightness(${L(1, 0.45, grey)})`}}>
        {Array.from({length: N}).map((_, i) => {
          if (i < 5 || t < appear(i)) return null;
          const c = i % cols, r = Math.floor(i / cols);
          const x = c * cw + 12 + rnd(i) * 18, y = (V ? 100 : 40) + r * ch + rnd(i + 50) * 6;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, ...pop(t, appear(i), 0.5)}}>
              <Avatar name={HANDLES[i % HANDLES.length]} size={V ? 34 : 30} i={i} />
              <div style={{background: 'rgba(244,241,250,.1)', border: `1px solid ${C.line}`, color: C.inkSoft, fontFamily: SANS, fontWeight: 600, fontSize: V ? 24 : 21, padding: '6px 14px', borderRadius: 18}}>Hey 👋</div>
              <div style={{fontFamily: MONO, fontSize: V ? 15 : 13, color: C.muted}}>Gesehen</div>
            </div>
          );
        })}
      </AbsoluteFill>
      {/* the first few, big and hopeful */}
      {big > 0.01 ? (
        <div style={{position: 'absolute', left: V ? 90 : W / 2 - 380, top: V ? 380 : 170, width: V ? W - 180 : 760, opacity: big}}>
          {Array.from({length: 5}).map((_, i) =>
            t >= appear(i) ? (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 22, ...rise(t, appear(i), 0.35, 24)}}>
                <Avatar name={HANDLES[i]} size={V ? 76 : 62} i={i} />
                <div style={{flex: 1}}>
                  <div style={{fontFamily: SANS, fontWeight: 600, fontSize: V ? 28 : 24, color: C.muted, marginBottom: 6}}>@{HANDLES[i]}</div>
                  <div style={{display: 'inline-block', background: GRAD, color: '#fff', fontFamily: SANS, fontWeight: 600, fontSize: V ? 38 : 32, padding: '12px 24px', borderRadius: 26}}>Hey 👋</div>
                </div>
                <div style={{fontFamily: MONO, fontSize: V ? 22 : 19, color: C.muted}}>Gesehen</div>
              </div>
            ) : null,
          )}
        </div>
      ) : null}
      {/* counter */}
      <div style={{position: 'absolute', left: 0, right: 0, top: V ? 220 : 60, textAlign: 'center', opacity: eo(P(t, hey - 0.1, hey + 0.2)) * (1 - grey)}}>
        <div style={{fontFamily: SERIF, fontSize: V ? 170 : 150, lineHeight: 1, color: C.ink, textShadow: '0 10px 40px rgba(0,0,0,.9)'}}>
          {Math.max(shown, 1)}× <span style={{fontFamily: SERIF_I}}>„Hey“</span>
        </div>
      </div>
      {/* and nobody answers */}
      {grey > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: V ? 520 : 260, display: 'flex', justifyContent: 'center', opacity: grey}}>
          <div style={{textAlign: 'center', padding: V ? '40px 70px' : '34px 70px', borderRadius: 36, background: 'rgba(8,7,13,.86)', border: `1px solid rgba(255,77,141,.35)`, boxShadow: '0 40px 100px -30px rgba(0,0,0,.95)', transform: `scale(${L(1.15, 1, grey)})`}}>
            <div style={{fontFamily: SERIF, fontSize: V ? 300 : 190, lineHeight: 0.9, color: C.pink}}>0</div>
            <div style={{fontFamily: SERIF, fontSize: V ? 110 : 72, color: C.ink, marginTop: 6}}>Antworten</div>
            <div style={{fontFamily: MONO, fontSize: V ? 28 : 20, color: C.muted, marginTop: 16, letterSpacing: '0.14em'}}>GESEHEN · GESEHEN · GESEHEN</div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ======================= 3 · THE TURN: the panther opens its eyes =======================
const Turn: React.FC<S> = ({t}) => {
  const {V} = useLay();
  const s = SC.turn.start, j = EV.jagt, d = EV.drop;
  const on = eio(P(t, s + 0.1, s + 2.2));
  const flash = Math.max(0, 1 - (t - j) / 0.5) * (t >= j ? 1 : 0);
  const push = ei(P(t, j + 0.35, d));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{opacity: on, transform: `scale(${L(1.0, 1.35, push)})`, transformOrigin: '50% 42%'}}>
        <Shot t={t} src={img('eyes', V)} a={s} b={d} s0={1.14} s1={1.04} fy={0.42} filter={`brightness(${L(0.55, 1, on) + flash * 0.7}) contrast(1.1)`} />
        <AbsoluteFill style={{background: `radial-gradient(ellipse 60% 22% at 50% ${V ? 40 : 42}%, rgba(255,140,50,${0.28 * flash}) 0%, transparent 70%)`, mixBlendMode: 'screen'}} />
      </AbsoluteFill>
      <Vignette o={0.85} />
      <AbsoluteFill style={{background: '#fff', opacity: ei(P(t, d - 0.12, d))}} />
    </AbsoluteFill>
  );
};

// ======================= 4–7 · THE DASHBOARD (one window, four views) =======================
const UI0 = EV.drop + 0.8; // when the window takes over from the leap
const Leap: React.FC<S> = ({t}) => {
  const {V} = useLay();
  const d = EV.drop;
  const p = eo5(P(t, d, d + 0.5));
  const out = eio(P(t, UI0 - 0.25, UI0));
  return (
    <AbsoluteFill style={{opacity: 1 - out, filter: `blur(${out * 18}px)`, transform: `scale(${L(1, 1.25, out)})`}}>
      <Shot t={t} src={img('leap', V)} a={d} b={UI0} s0={1.32} s1={1.06} ease={eo5} filter={`brightness(${1.35 - 0.35 * p}) contrast(1.08)`} />
      <Embers t={t} n={110} o={1} speed={1.8} seed={3} />
      <Vignette o={0.6} />
    </AbsoluteFill>
  );
};

const Find: React.FC<S> = ({t}) => {
  const {V} = useLay();
  const a = UI0, press = EV.leute, ok = EV.passen;
  const q = 'Yogalehrerinnen in München, die Onlinekurse verkaufen';
  const results = [['anna.yogaflow', 'München · Yoga · Onlinekurse'], ['lea.yogini', 'München · Vinyasa · Kurse online'], ['paula.balance', 'München · Yoga & Atem'], ['marie.move', 'München · Yin Yoga · Retreats'], ['clara.reiki', 'München · Yoga · Coaching']].slice(0, V ? 3 : 4);
  const left = (
    <div style={{width: V ? '100%' : 560}}>
      <div style={rise(t, a + 0.05)}><Eyebrow>Kunden finden</Eyebrow></div>
      <div style={{...rise(t, a + 0.12), marginTop: 14}}><H1 size={V ? 72 : 64}>Wen möchtest du <GradText italic>erreichen?</GradText></H1></div>
      <Card style={{...rise(t, a + 0.2), marginTop: 28, padding: V ? '24px 26px' : '22px 24px', minHeight: V ? 150 : 140}}>
        <div style={{fontFamily: MONO, fontSize: 16, color: C.muted, letterSpacing: '0.1em', marginBottom: 10}}>BESCHREIB DEINE WUNSCHKUNDEN</div>
        <div style={{fontFamily: SANS, fontWeight: 500, fontSize: V ? 34 : 29, lineHeight: 1.3, color: C.ink}}>
          <Typed t={t} text={q} a={a + 0.25} b={press - 0.15} />
        </div>
      </Card>
      <div style={{...rise(t, a + 0.3), marginTop: 22, display: 'inline-flex', alignItems: 'center', gap: 12, background: GRAD, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: V ? 30 : 26, padding: V ? '20px 34px' : '17px 30px', borderRadius: 18, transform: `scale(${1 - 0.06 * Math.sin(Math.PI * P(t, press - 0.08, press + 0.18))})`, boxShadow: t >= press ? '0 0 50px rgba(255,77,141,.55)' : 'none'}}>✦ KI die Suche planen lassen</div>
    </div>
  );
  const list = (
    <div style={{flex: 1, marginLeft: V ? 0 : 48, marginTop: V ? 34 : 0}}>
      <div style={{fontFamily: MONO, fontSize: 17, color: C.muted, letterSpacing: '0.12em', marginBottom: 14, opacity: eo(P(t, press + 0.1, press + 0.4))}}>{t >= press + 0.1 ? `${Math.min(347, Math.round(P(t, press + 0.1, press + 1.4) * 347))} PASSENDE PROFILE GEFUNDEN` : ''}</div>
      {results.map(([h, sub], i) => {
        const at = press + 0.25 + i * 0.13;
        return t >= at ? (
          <Card key={h} style={{display: 'flex', alignItems: 'center', gap: 18, padding: V ? '18px 22px' : '15px 20px', marginBottom: 14, ...rise(t, at, 0.35, 30)}}>
            <Avatar name={h} size={V ? 66 : 56} i={i + 1} />
            <div style={{flex: 1}}>
              <div style={{fontFamily: SANS, fontWeight: 700, fontSize: V ? 28 : 24, color: C.ink}}>@{h}</div>
              <div style={{fontFamily: SANS, fontSize: V ? 22 : 19, color: C.muted}}>{sub}</div>
            </div>
            {t >= ok + i * 0.08 ? <div style={pop(t, ok + i * 0.08)}><Chip tone="green" size={V ? 22 : 19}>passt ✓</Chip></div> : null}
          </Card>
        ) : null;
      })}
    </div>
  );
  return <div style={{display: 'flex', flexDirection: V ? 'column' : 'row', height: '100%'}}>{left}{list}</div>;
};

const Write: React.FC<S> = ({t}) => {
  const {V} = useLay();
  const a = SC.write.start, bio = EV.bio, posts = EV.posts, fotos = EV.fotos, w0 = EV.schreibt, w1 = EV.eingeht;
  const msg = 'Hey Mira, ein Kurs bei Sonnenaufgang auf dem Dach klingt nach dem besten Start in den Montag. Machst du das regelmäßig?';
  const scan = P(t, a + 0.15, bio);
  const ring = (at: number): React.CSSProperties => (t >= at ? {boxShadow: `0 0 0 3px ${C.pink}, 0 0 40px rgba(255,77,141,${0.5 * Math.max(0.3, 1 - (t - at))})`} : {});
  const profile = (
    <Card style={{position: 'relative', overflow: 'hidden', padding: V ? 28 : 24, width: V ? '100%' : 540, ...rise(t, a, 0.4)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <Avatar name="mira" size={V ? 96 : 80} i={0} />
        <div>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: V ? 34 : 29, color: C.ink}}>@mira.yoga</div>
          <div style={{display: 'inline-block', marginTop: 6, fontFamily: SANS, fontSize: V ? 25 : 21, color: C.inkSoft, padding: '2px 8px', borderRadius: 8, ...ring(bio)}}>Yoga in Hamburg</div>
        </div>
      </div>
      <div style={{display: 'flex', gap: 14, marginTop: 20}}>
        <div style={{flex: 1, height: V ? 210 : 170, borderRadius: 18, background: 'linear-gradient(180deg, #ff9a3c 0%, #ff4d8d 55%, #2a1846 100%)', display: 'grid', placeItems: 'center', fontSize: V ? 80 : 64, ...ring(posts)}}>🌅</div>
        <div style={{flex: 1, height: V ? 210 : 170, borderRadius: 18, background: 'linear-gradient(180deg, #8bb8ff 0%, #8b5cf6 60%, #1b1530 100%)', display: 'grid', placeItems: 'center', fontSize: V ? 80 : 64, ...ring(fotos)}}>🧘‍♀️</div>
      </div>
      {scan > 0 && scan < 1 ? <div style={{position: 'absolute', left: 0, right: 0, top: `${scan * 100}%`, height: 4, background: GRAD, boxShadow: '0 0 30px 8px rgba(255,77,141,.45)'}} /> : null}
      <div style={{position: 'absolute', right: 18, top: 18, opacity: scan > 0 && scan < 1 ? 1 : 0}}><Chip tone="grad" size={17}>KI liest das Profil…</Chip></div>
    </Card>
  );
  const chips = (
    <div style={{marginTop: 22}}>
      <div style={{fontFamily: MONO, fontSize: 16, color: C.muted, letterSpacing: '0.12em', marginBottom: 12, opacity: eo(P(t, bio - 0.2, bio))}}>KI HAT DAS PROFIL GELESEN</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 10}}>
        {[[bio, 'Bio: „Yoga in Hamburg“'], [posts, 'Post: Kurs bei Sonnenaufgang'], [fotos, 'Foto: Matte auf dem Dach']].map(([at, txt]) =>
          t >= (at as number) ? <div key={txt as string} style={pop(t, at as number)}><Chip size={V ? 22 : 19}>{txt as string}</Chip></div> : null,
        )}
      </div>
    </div>
  );
  const sent = t >= w1;
  const message = (
    <Card style={{flex: V ? undefined : 1, marginLeft: V ? 0 : 40, marginTop: V ? 26 : 0, padding: V ? 28 : 26, ...rise(t, a + 0.2, 0.4)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18}}>
        <Avatar name="mira" size={44} i={0} />
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: V ? 26 : 22, color: C.ink}}>mira.yoga</div>
        <div style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 15, color: C.muted, letterSpacing: '0.08em'}}>INSTAGRAM · ERSTE NACHRICHT</div>
      </div>
      <div style={{display: 'flex', justifyContent: 'flex-end'}}>
        <div style={{maxWidth: '88%', background: t >= w0 ? GRAD : 'rgba(244,241,250,.06)', color: '#fff', fontFamily: SANS, fontWeight: 500, fontSize: V ? 32 : 27, lineHeight: 1.35, padding: V ? '20px 26px' : '18px 22px', borderRadius: '26px 26px 8px 26px', minHeight: 60}}>
          {t >= w0 ? <Typed t={t} text={msg} a={w0} b={w1 - 0.35} caret={!sent} /> : <span style={{color: C.muted}}>Nachricht …</span>}
        </div>
      </div>
      <div style={{display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14, minHeight: 40}}>
        {sent ? <div style={pop(t, w1)}><Chip tone="green" size={V ? 20 : 17}>Qualitätsprüfung ✓</Chip></div> : null}
        {sent ? <div style={pop(t, w1 + 0.15)}><Chip size={V ? 20 : 17}>Gesendet · mit Pause</Chip></div> : null}
      </div>
    </Card>
  );
  return V ? (
    <div>{profile}{chips}{message}</div>
  ) : (
    <div style={{display: 'flex', height: '100%'}}>
      <div style={{width: 540, flexShrink: 0}}>{profile}{chips}</div>
      {message}
    </div>
  );
};

const Pace: React.FC<S> = ({t}) => {
  const {V} = useLay();
  const a = SC.pace.start;
  const secs = 252 - Math.floor(Math.max(0, t - a));
  const queue: [string, string, string][] = [['09:14', 'anna.yogaflow', 'done'], ['09:27', 'lisa.moves', 'done'], ['09:41', 'jana.energie', 'done'], ['09:53', 'nele.atmet', 'next'], ['10:06', 'kim.flow', 'plan'], ['10:19', 'emma.atem', 'plan']];
  const chips: [number, string][] = [[EV.tempo, 'Getaktet wie ein Mensch'], [EV.pausen, 'Echte Pausen'], [EV.tags, '☀️ Nur tagsüber']];
  const countdown = (
    <Card style={{padding: V ? '28px 32px' : '30px 34px', ...rise(t, a, 0.4), background: 'linear-gradient(135deg, rgba(255,77,141,.16), rgba(139,92,246,.16)), rgba(25,23,36,.92)'}}>
      <div style={{fontFamily: MONO, fontSize: 17, letterSpacing: '0.14em', color: C.inkSoft}}>NÄCHSTER VERSAND</div>
      <div style={{fontFamily: SERIF, fontSize: V ? 130 : 120, lineHeight: 1, color: C.ink, marginTop: 6}}>
        in <GradText>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</GradText>
      </div>
      <div style={{marginTop: 18, height: 12, borderRadius: 99, background: 'rgba(244,241,250,.08)', overflow: 'hidden'}}>
        <div style={{width: `${L(36, 38, P(t, a, a + 2))}%`, height: '100%', background: GRAD, borderRadius: 99}} />
      </div>
      <div style={{fontFamily: SANS, fontSize: V ? 22 : 19, color: C.muted, marginTop: 10}}>38 von 100 heute gesendet · Tageslimit 100</div>
    </Card>
  );
  const list = (
    <Card style={{padding: V ? '14px 26px' : '14px 24px', ...rise(t, a + 0.12, 0.4)}}>
      {queue.slice(0, V ? 5 : 6).map(([tm, h, st], i, q) => (
        <div key={h} style={{display: 'flex', alignItems: 'center', gap: 16, padding: V ? '14px 0' : '12px 0', borderBottom: i < q.length - 1 ? `1px solid ${C.line}` : 'none'}}>
          <div style={{fontFamily: MONO, fontSize: V ? 22 : 19, color: C.muted, width: 70}}>{tm}</div>
          <Avatar name={h} size={V ? 44 : 38} i={i + 2} />
          <div style={{flex: 1, fontFamily: SANS, fontWeight: 600, fontSize: V ? 25 : 21, color: C.ink}}>@{h}</div>
          {st === 'done' ? <Chip tone="green" size={V ? 18 : 16}>Gesendet ✓</Chip> : st === 'next' ? <Chip tone="grad" size={V ? 18 : 16}>in {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</Chip> : <Chip size={V ? 18 : 16}>geplant</Chip>}
        </div>
      ))}
    </Card>
  );
  const chipRow = (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, minHeight: 50, margin: V ? '24px 0' : '0 0 24px'}}>
      {chips.map(([at, txt]) => (t >= at - 0.05 ? <div key={txt} style={pop(t, at - 0.05)}><Chip tone="hot" size={V ? 24 : 21}>{txt}</Chip></div> : null))}
    </div>
  );
  const head = (
    <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22, ...rise(t, a, 0.35)}}>
      <Eyebrow>Kampagne · Yoga München</Eyebrow>
      <Chip tone="green" size={17}>● läuft</Chip>
    </div>
  );
  return V ? (
    <div>{head}{countdown}{chipRow}{list}</div>
  ) : (
    <div>
      {head}
      {chipRow}
      <div style={{display: 'flex', gap: 30}}>
        <div style={{width: 560}}>{countdown}</div>
        <div style={{flex: 1}}>{list}</div>
      </div>
    </div>
  );
};

const Inbox: React.FC<S> = ({t}) => {
  const {V} = useLay();
  const a = SC.inbox.start, land = EV.landet, ki = EV.ki, wait = EV.wartet;
  const reply = 'Gern! Ich schick dir alle Infos zum Kurs: Termine, Ablauf und Preis. Magst du sie direkt hier im Chat?';
  const items: [string, string, string, string][] = [['lisa.moves', 'Klingt spannend! Wann startet der nächste…', 'Interessiert', 'green'], ['kim.flow', 'Wie genau läuft das ab, wenn ich…', 'Braucht dich', 'muted'], ['sophie.coaching', 'Danke dir, schöne Nachricht 🙏', 'Geantwortet', 'muted']];
  const nIn = eo5(P(t, land, land + 0.4));
  const tabs = (
    <div style={{display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18, ...rise(t, a, 0.35)}}>
      <Chip size={V ? 20 : 17}>Braucht dich 2</Chip>
      <Chip tone="hot" size={V ? 20 : 17}>🔥 Heiß {t >= land ? 1 : 0}</Chip>
      <Chip size={V ? 20 : 17}>Geantwortet 10</Chip>
    </div>
  );
  const row = (h: string, txt: string, tag: string, tone: string, i: number, hot = false) => (
    <Card key={h} style={{display: 'flex', alignItems: 'center', gap: 14, padding: V ? '16px 20px' : '14px 18px', marginBottom: 12, ...(hot ? {border: '1px solid rgba(255,154,60,.55)', boxShadow: '0 0 40px -6px rgba(255,122,42,.45)'} : {}), ...(h === 'kim.flow' && t >= wait ? {border: `1px solid ${C.violet}`, boxShadow: '0 0 40px -8px rgba(139,92,246,.6)'} : {})}}>
      <Avatar name={h} size={V ? 54 : 46} i={i} />
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 10}}>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: V ? 25 : 21, color: C.ink}}>@{h}</div>
          <div style={{fontFamily: MONO, fontSize: 14, color: C.muted}}>{hot ? 'gerade eben' : 'vor 2 Std.'}</div>
        </div>
        <div style={{fontFamily: SANS, fontSize: V ? 22 : 19, color: C.inkSoft, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{txt}</div>
      </div>
      {h === 'kim.flow' && t >= wait ? <div style={pop(t, wait)}><Chip size={V ? 18 : 16} style={{color: '#c4b5fd', border: `1px solid ${C.violet}`}}>✋ wartet auf dich</Chip></div> : <Chip tone={tone as 'green' | 'muted' | 'hot'} size={V ? 18 : 16}>{tag}</Chip>}
    </Card>
  );
  const list = (
    <div style={{width: V ? '100%' : 520}}>
      {tabs}
      <div style={{height: nIn * (V ? 104 : 92), opacity: nIn, transform: `translateY(${(1 - nIn) * -30}px)`, overflow: 'visible'}}>{t >= land ? row('nele.atmet', '„Was kostet der Kurs?“', '🔥 heißer Lead', 'hot', 5, true) : null}</div>
      {items.slice(0, V ? 2 : 3).map(([h, txt, tag, tone], i) => row(h, txt, tag, tone, i + 2))}
    </div>
  );
  const thread = (
    <Card style={{flex: 1, marginLeft: V ? 0 : 34, marginTop: V ? 10 : 0, padding: V ? 28 : 26, minHeight: V ? 430 : 560, ...rise(t, a + 0.15, 0.4)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 16, borderBottom: `1px solid ${C.line}`, marginBottom: 20}}>
        <Avatar name="nele" size={46} i={5} />
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: V ? 26 : 22, color: C.ink}}>nele.atmet</div>
        {t >= land ? <div style={{marginLeft: 'auto', ...pop(t, land + 0.2)}}><Chip tone="hot" size={V ? 18 : 16}>🔥 heißer Lead</Chip></div> : null}
      </div>
      {t >= land + 0.3 ? (
        <div style={{display: 'flex', ...rise(t, land + 0.3, 0.35, 20)}}>
          <div style={{background: 'rgba(244,241,250,.08)', color: C.ink, fontFamily: SANS, fontWeight: 500, fontSize: V ? 32 : 27, padding: '16px 22px', borderRadius: '26px 26px 26px 8px'}}>Was kostet der Kurs?</div>
        </div>
      ) : null}
      {t >= ki - 0.1 ? (
        <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: 18, ...rise(t, ki - 0.1, 0.35, 20)}}>
          <div style={{maxWidth: '86%', background: GRAD, color: '#fff', fontFamily: SANS, fontWeight: 500, fontSize: V ? 29 : 25, lineHeight: 1.35, padding: '16px 22px', borderRadius: '26px 26px 8px 26px'}}>
            <Typed t={t} text={reply} a={ki} b={ki + 1.5} caret={t < ki + 1.5} />
          </div>
        </div>
      ) : null}
      {t >= ki + 1.55 ? (
        <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: 12, ...pop(t, ki + 1.55)}}>
          <Chip tone="green" size={V ? 20 : 17}>Von der KI beantwortet · 2 Min.</Chip>
        </div>
      ) : null}
    </Card>
  );
  return <div style={{display: 'flex', flexDirection: V ? 'column' : 'row', height: '100%'}}>{list}{thread}</div>;
};

const DashboardBlock: React.FC<S> = ({t}) => {
  const {V} = useLay();
  const id = t < SC.write.start ? 'find' : t < SC.pace.start ? 'write' : t < SC.inbox.start ? 'pace' : 'inbox';
  const nav = {find: 'Kunden finden', write: 'Kampagnen', pace: 'Kampagnen', inbox: 'Chats'}[id];
  const View = {find: Find, write: Write, pace: Pace, inbox: Inbox}[id];
  const start = id === 'find' ? UI0 : SC[id].start;
  const p = eo5(P(t, start, start + 0.3));
  return (
    <AbsoluteFill>
      <Aurora t={t} />
      <Embers t={t} n={22} o={0.45} speed={0.7} seed={7} />
      <AppFrame t={t} active={nav} enter={UI0 - 0.05}>
        <div style={{position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - p) * 26}px)`}}>
          <div style={{position: 'absolute', inset: 0, padding: 0, zoom: V ? 1.2 : 1.25} as React.CSSProperties}>
            <View t={t} />
          </div>
        </div>
      </AppFrame>
    </AbsoluteFill>
  );
};

// ======================= 8 · YOU SLEEP. THE STREAM RUNS. =======================
const Sleep: React.FC<S> = ({t}) => {
  const {W, V} = useLay();
  const s = SC.sleep.start, st = EV.stream, e = SC.sleep.end;
  const toasts: [number, string, string][] = [[EV.schlaefst + 0.1, 'Neue Antwort · gerade eben', '@lisa.moves: „Klingt spannend!“'], [EV.schlaefst + 0.5, 'Neue Antwort · gerade eben', '@emma.atem: „Erzähl mir mehr“'], [EV.schlaefst + 0.9, '🔥 Heißer Lead', '@paula.balance: „Wann geht’s los?“']];
  const whip = eio(P(t, st - 0.12, st + 0.12));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < st + 0.12 ? (
        <AbsoluteFill style={{filter: `blur(${whip * 20}px)`, opacity: 1 - whip}}>
          <Shot t={t} src={img('sleep', V)} a={s} b={st} s0={1.06} s1={1.14} fx={V ? 0.6 : 0.4} fy={0.5} filter="brightness(.95) saturate(1.05)" />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,6,16,.25), transparent 40%, rgba(5,6,16,.7))'}} />
          <div style={{position: 'absolute', left: V ? 120 : 120, top: V ? 300 : 210, width: V ? W - 240 : 560}}>
            {toasts.map(([at, a, b], i) =>
              t >= at ? (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14, padding: V ? '18px 22px' : '15px 20px', borderRadius: 22, background: 'rgba(17,16,25,.82)', border: `1px solid ${i === 2 ? 'rgba(255,154,60,.55)' : C.line}`, backdropFilter: 'blur(14px)', boxShadow: '0 20px 40px -18px rgba(0,0,0,.9)', ...rise(t, at, 0.35, -24)}}>
                  <div style={{width: V ? 52 : 44, height: V ? 52 : 44, borderRadius: 14, overflow: 'hidden', flexShrink: 0}}>
                    <Img src={staticFile('img/brand_icon.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.18)'}} />
                  </div>
                  <div>
                    <div style={{fontFamily: SANS, fontWeight: 700, fontSize: V ? 26 : 21, color: i === 2 ? C.orange : C.ink}}>{a}</div>
                    <div style={{fontFamily: SANS, fontSize: V ? 22 : 18, color: C.inkSoft}}>{b}</div>
                  </div>
                </div>
              ) : null,
            )}
          </div>
        </AbsoluteFill>
      ) : null}
      {t >= st - 0.12 ? (
        <AbsoluteFill style={{opacity: whip, filter: `blur(${(1 - whip) * 20}px)`}}>
          <Shot t={t} src={img('run', V)} a={st - 0.12} b={e} s0={1.18} s1={1.08} dx={V ? -60 : -120} ease={eo} filter="contrast(1.08) brightness(1.05)" />
          {/* speed streaks */}
          <AbsoluteFill style={{opacity: 0.5, mixBlendMode: 'screen'}}>
            {Array.from({length: 26}).map((_, i) => {
              const y = rnd(i) * 100, len = 200 + rnd(i + 4) * 500, x = W + 400 - (((t - st) * (2600 + rnd(i + 8) * 1800) + rnd(i + 2) * 3000) % (W + 1200));
              return <div key={i} style={{position: 'absolute', top: `${y}%`, left: x, width: len, height: 2 + rnd(i + 6) * 2, background: 'linear-gradient(90deg, transparent, rgba(220,230,255,.9), transparent)'}} />;
            })}
          </AbsoluteFill>
          <Embers t={t} n={70} o={0.9} speed={1.4} seed={11} />
          <Vignette o={0.55} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

// ======================= 9 · LOGO + TAGLINE =======================
const LOGO_BG = '#0f121a';
const Logo: React.FC<S> = ({t}) => {
  const {W, V} = useLay();
  const s = SC.logo.start;
  const p = eo5(P(t, s, s + 0.8));
  const sweep = P(t, s + 0.25, s + 1.25);
  const lw = V ? 980 : 760;
  const words = LN.tg.words.slice(2); // after "Sales Stream."
  const split = words.findIndex((w) => /^für/i.test(w.w));
  const line1 = words.slice(0, split), line2 = words.slice(split);
  const word = (w: {w: string; t0: number}, i: number, hi: boolean) => {
    const on = eo(P(t, w.t0 - 0.1, w.t0 + 0.25));
    return (
      <span key={i} style={{display: 'inline-block', opacity: on, transform: `translateY(${(1 - on) * 20}px)`, filter: `blur(${(1 - on) * 6}px)`, marginRight: '0.24em'}}>
        {hi ? <GradText italic>{w.w}</GradText> : w.w}
      </span>
    );
  };
  return (
    <AbsoluteFill style={{background: LOGO_BG, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 60% 45% at 50% ${V ? 36 : 40}%, rgba(255,255,255,.07), transparent 70%)`}} />
      <div style={{position: 'absolute', left: (W - lw) / 2, top: V ? 280 : 30, width: lw, height: lw, opacity: p, transform: `scale(${L(1.12, 1, p)})`, WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 52%, transparent 71%)', maskImage: 'radial-gradient(circle at 50% 50%, #000 52%, transparent 71%)'}}>
        <Img src={staticFile('img/brand_logo.jpg')} style={{width: '100%', height: '100%'}} />
        {sweep > 0 && sweep < 1 ? <div style={{position: 'absolute', top: -lw * 0.2, bottom: -lw * 0.2, left: L(-0.5, 1.2, sweep) * lw, width: lw * 0.28, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.95), transparent)', transform: 'rotate(18deg)', mixBlendMode: 'overlay'}} /> : null}
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: V ? 1230 : 770, textAlign: 'center', fontFamily: SERIF, fontSize: V ? 84 : 70, lineHeight: 1.12, color: C.ink}}>
        <div>{line1.map((w, i) => word(w, i, false))}</div>
        <div>{line2.map((w, i) => word(w, i + 20, /genau|eine|person/i.test(w.w)))}</div>
      </div>
      <Embers t={t} n={50} o={0.85} speed={0.8} seed={5} />
      <Grain t={t} o={0.06} />
    </AbsoluteFill>
  );
};

// ======================= 10 · CTA =======================
const Cta: React.FC<S> = ({t}) => {
  const {V} = useLay();
  const s = SC.cta.start, url = EV.url;
  const iw = V ? 420 : 400;
  const pulse = 1 + 0.03 * Math.sin((t - s) * 5);
  const icon = (
    <div style={{width: iw, height: iw, borderRadius: iw * 0.22, overflow: 'hidden', boxShadow: '0 50px 120px -30px rgba(0,0,0,.95), 0 0 80px -20px rgba(255,154,60,.35)', ...pop(t, s, 0.7)}}>
      <Img src={staticFile('img/brand_icon.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
  );
  const text = (
    <div style={{textAlign: V ? 'center' : 'left'}}>
      <div style={rise(t, s + 0.15)}><Eyebrow color={C.inkSoft}>Persönliche Instagram-Ansprache, geschrieben von KI</Eyebrow></div>
      <div style={{...rise(t, s + 0.25), marginTop: 18}}><H1 size={V ? 110 : 104}>Sales Stream</H1></div>
      <div style={{...rise(t, s + 0.45), marginTop: 30, display: 'inline-flex', alignItems: 'center', gap: 14, background: GRAD, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: V ? 44 : 40, padding: V ? '26px 50px' : '24px 46px', borderRadius: 24, transform: `scale(${pulse})`, boxShadow: '0 0 70px -10px rgba(255,77,141,.6)'}}>Jetzt starten →</div>
      <div style={{...rise(t, s + 0.6), marginTop: 30, fontFamily: MONO, fontWeight: 600, fontSize: V ? 42 : 40, color: t >= url ? C.ink : C.inkSoft, letterSpacing: '0.01em', textShadow: t >= url ? '0 0 30px rgba(255,154,60,.45)' : 'none'}}>marketing-automation.online</div>
      <div style={{...rise(t, s + 0.75), marginTop: 14, fontFamily: SANS, fontSize: V ? 24 : 22, color: C.muted}}>by Outstanding Marketing</div>
    </div>
  );
  return (
    <AbsoluteFill style={{background: LOGO_BG, overflow: 'hidden'}}>
      <Aurora t={t} dim={0.55} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: V ? 60 : 90, paddingBottom: V ? 120 : 0}}>
        {icon}
        {text}
      </div>
      <Embers t={t} n={36} o={0.7} speed={0.7} seed={9} />
    </AbsoluteFill>
  );
};

// ======================= overlays + main =======================
const Flash: React.FC<S & {at: number; n?: number; o?: number}> = ({t, at, n = 2, o = 1}) => (t >= at && t < at + n * F ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null);
const shake = (t: number): [number, number] => {
  const hit = (at: number, n: number, amp: number) => {
    const x = (t - at) / F;
    if (x < 0 || x > n) return [0, 0];
    const a = amp * (1 - x / n);
    return [Math.sin(x * 2.7) * a, Math.cos(x * 3.3) * a];
  };
  const a = hit(EV.drop, 10, 26), b = hit(EV.jagt, 6, 8), c = hit(SC.logo.start, 8, 14);
  return [a[0] + b[0] + c[0], a[1] + b[1] + c[1]];
};
const CAP: Record<string, 'cine' | 'ui' | 'none'> = {night: 'cine', pain: 'cine', turn: 'cine', find: 'ui', write: 'ui', pace: 'ui', inbox: 'ui', sleep: 'cine', logo: 'none', cta: 'none'};

export const Main: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cur = SCENES.find((s) => t >= s.start && t < s.end) ?? SCENES[SCENES.length - 1];
  const [sx, sy] = shake(t);
  const sh = sx !== 0 || sy !== 0;
  let view: React.ReactNode;
  if (cur.id === 'night') view = <Night t={t} />;
  else if (cur.id === 'pain') view = <Pain t={t} />;
  else if (cur.id === 'turn') view = <Turn t={t} />;
  else if (['find', 'write', 'pace', 'inbox'].includes(cur.id)) view = (
    <>
      {t < UI0 + 0.05 ? null : <DashboardBlock t={t} />}
      {t < UI0 ? <Leap t={t} /> : null}
    </>
  );
  else if (cur.id === 'sleep') view = <Sleep t={t} />;
  else if (cur.id === 'logo') view = <Logo t={t} />;
  else view = <Cta t={t} />;
  const capMode = cur.id === 'find' && t < UI0 ? 'cine' : CAP[cur.id];
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${sh ? 1.05 : 1})`}}>{view}</AbsoluteFill>
      <Captions t={t} mode={capMode} />
      <Flash t={t} at={EV.drop} n={2} />
      <Flash t={t} at={SC.logo.start} n={2} o={0.85} />
      <AbsoluteFill style={{background: '#000', opacity: 1 - eo(P(t, 0, 0.5)), pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#000', opacity: eio(P(t, SC.turn.start - 0.25, SC.turn.start)) * (t < SC.turn.start ? 1 : 0), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
export const _u = [clamp, eo5];
