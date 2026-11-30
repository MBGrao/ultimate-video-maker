import {loadFont as loadHead} from '@remotion/google-fonts/PlusJakartaSans';
import {loadFont as loadBody} from '@remotion/google-fonts/Inter';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

// /deck brand (same tokens as the repo's example deck)
export const C = {
  indigo: '#4f46e5',
  indigoLight: '#818cf8',
  indigoText: '#4338ca',
  amber: '#ffb020',
  dark: '#0d0b2b',
  dark2: '#15123a',
  darkSurface: '#1b1847',
  darkInk: '#f8fafc',
  darkMuted: '#aeb0d6',
  ink: '#0f172a',
  muted: '#5b6577',
  paper: '#ffffff',
  surface: '#f4f4fb',
  line: '#e4e4f0',
  ok: '#10b981',
  red: '#ef4444',
  sel: '#2563eb',
};
export const HEAD = loadHead('normal', {weights: ['700'], subsets: ['latin']}).fontFamily;
export const BODY = loadBody('normal', {weights: ['400', '700'], subsets: ['latin']}).fontFamily;
export const MONO = loadMono('normal', {weights: ['400', '700'], subsets: ['latin']}).fontFamily;

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const DURATION = 30;
// 120 BPM: beat 0.5 s, bar 2 s. Cuts on bars.
export const S = {hook: 0, term: 4, grid: 8, edit: 12, qa: 18.6, out: 22, cta: 24, end: DURATION};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const P = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const L = (a: number, b: number, p: number) => a + (b - a) * p;
export const eo = (x: number) => 1 - Math.pow(1 - x, 3);
export const eo5 = (x: number) => 1 - Math.pow(1 - x, 5);
export const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const eb = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return x <= 0 ? 0 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const pop = (t: number, a: number, d = 0.4) => eb(P(t, a, a + d));
export const rise = (t: number, a: number, d = 0.45) => eo5(P(t, a, a + d));
/** typed prefix of `s`, one char every `cps` seconds from `a` */
export const typed = (s: string, t: number, a: number, cps = 0.045) => (t < a ? '' : s.slice(0, Math.min(s.length, Math.floor((t - a) / cps) + 1)));
