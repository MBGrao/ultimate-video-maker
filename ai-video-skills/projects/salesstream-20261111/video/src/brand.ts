import React from 'react';
import {loadFont as loadGeist} from '@remotion/google-fonts/Geist';
import {loadFont as loadGeistMono} from '@remotion/google-fonts/GeistMono';
import {loadFont as loadSerif} from '@remotion/google-fonts/InstrumentSerif';
import TL from './timeline.json';

// Sales Stream "Aurora" theme, taken from marketing-automation.online's own CSS
export const C = {
  bg: '#08070d',
  surface: 'rgb(17,16,25)',
  raised: 'rgb(25,23,36)',
  paper: 'rgb(30,28,43)',
  line: 'rgba(244,241,250,.09)',
  ink: '#f4f1fa',
  inkSoft: '#cbc6db',
  muted: '#8d87a2',
  pink: '#ff4d8d',
  coral: '#ff7a59',
  orange: '#ff9a3c',
  violet: '#8b5cf6',
  green: '#34d399',
  silver: '#d9dde6',
  ember: '#ff7a2a',
};
export const GRAD = 'linear-gradient(115deg, #ff4d8d 0%, #ff7a59 42%, #ff9a3c 62%, #8b5cf6 100%)';
export const GRAD_SOFT = 'linear-gradient(115deg, rgba(255,77,141,.18), rgba(139,92,246,.18))';

export const SANS = loadGeist('normal', {weights: ['400', '500', '600', '700', '800'], subsets: ['latin', 'latin-ext']}).fontFamily;
export const MONO = loadGeistMono('normal', {weights: ['500', '600', '700'], subsets: ['latin', 'latin-ext']}).fontFamily;
export const SERIF = loadSerif('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']}).fontFamily;
export const SERIF_I = loadSerif('italic', {weights: ['400'], subsets: ['latin', 'latin-ext']}).fontFamily;

export const FPS = 30;
export type Word = {w: string; t0: number; t1: number};
export type Line = {start: number; end: number; ro: string; words: Word[]};
export type Scene = {id: string; start: number; end: number};
export const LN = TL.lines as unknown as Record<string, Line>;
export const EV = TL.events as unknown as Record<string, number>;
export const SCENES = TL.scenes as Scene[];
export const SC = Object.fromEntries(SCENES.map((s) => [s.id, s])) as Record<string, Scene>;
export const DURATION = TL.duration;

// --- pure timing helpers (every frame is a function of t) ---
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const P = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const L = (a: number, b: number, p: number) => a + (b - a) * p;
export const eo = (x: number) => 1 - Math.pow(1 - x, 3);
export const eo5 = (x: number) => 1 - Math.pow(1 - x, 5);
export const ei = (x: number) => x * x * x;
export const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const spr = (t: number, t0: number, k = 12, d = 7) => {
  const x = t - t0;
  return x <= 0 ? 0 : 1 - Math.exp(-d * x) * Math.cos(k * x);
};
export const pop = (t: number, at: number, from = 0.6): React.CSSProperties => ({opacity: clamp((t - at) / 0.1), transform: `scale(${L(from, 1, clamp(spr(t, at), 0, 1.25))})`});
export const rise = (t: number, at: number, d = 0.45, dist = 40): React.CSSProperties => {
  const p = eo5(P(t, at, at + d));
  return {opacity: p, transform: `translateY(${(1 - p) * dist}px)`};
};
/** deterministic pseudo-random in [0,1) */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
