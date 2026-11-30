import V from './vo.json';

export type VoKey = keyof typeof V;
type Word = {w: string; t0: number; t1: number};
/** absolute start time of every word of a voice line */
export const vt = (k: VoKey, lead = 0.04) => (V[k].words as Word[]).map((w) => V[k].at + w.t0 - lead);
/** the on-screen words of a voice line */
export const vw = (k: VoKey) => (V[k].words as Word[]).map((w) => w.w);
/** absolute words with start/end */
export const vwords = (k: VoKey) => (V[k].words as Word[]).map((w) => ({w: w.w, t0: V[k].at + w.t0, t1: V[k].at + w.t1}));
export const vat = (k: VoKey) => V[k].at;
export const vend = (k: VoKey) => V[k].at + V[k].end;
