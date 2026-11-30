// ElevenLabs score composed to the film's own scenes + the extra SFX. Key from the env file.
import {ElevenLabsClient} from '@elevenlabs/elevenlabs-js';
import fs from 'node:fs';
const el = new ElevenLabsClient();
const T = JSON.parse(fs.readFileSync('../video/src/timeline.json', 'utf8')); const S = Object.fromEntries(T.scenes.map((s) => [s.id, s])); const ms = (s) => Math.round(s * 1000);
const toBuf = async (s) => { if (s?.arrayBuffer) return Buffer.from(await s.arrayBuffer()); const ch = []; for await (const c of s) ch.push(Buffer.from(c)); return Buffer.concat(ch); };
const run = async (path, fn) => { try { fs.writeFileSync(path, await toBuf(await fn())); console.log('ok', path); } catch (e) { console.log('FAIL', path, String(e.message || e).slice(0, 200)); } };
const plan = {
  positiveGlobalStyles: ['epic cinematic trailer score', 'emotional', 'hybrid orchestral', 'powerful drums', 'instrumental', 'high production value'],
  negativeGlobalStyles: ['vocals', 'lyrics', 'choir singing words', 'lo-fi', 'fade out', 'cheesy'],
  sections: [
    {sectionName: 'Midnight', positiveLocalStyles: ['lonely sparse piano', 'cold low cello drone', 'slow heartbeat pulse', 'melancholic', 'intimate'], negativeLocalStyles: ['drums', 'loud'], durationMs: ms(S.turn.start), lines: []},
    {sectionName: 'The turn', positiveLocalStyles: ['near silence', 'low rising drone', 'reverse cymbal swell', 'tension building to an impact'], negativeLocalStyles: ['melody', 'drums'], durationMs: ms(S.find.start - S.turn.start), lines: []},
    {sectionName: 'The hunt', positiveLocalStyles: ['massive drum hit on the first beat', 'driving hybrid trailer drums', 'pulsing synth bass', 'fiery brass stabs', 'determined, powerful', '120 BPM'], negativeLocalStyles: ['soft', 'breakdown'], durationMs: ms(S.sleep.start - S.find.start), lines: []},
    {sectionName: 'Peak', positiveLocalStyles: ['soaring emotional strings', 'big drums', 'euphoric', 'triumphant climax'], negativeLocalStyles: ['quiet'], durationMs: ms(S.cta.start - S.sleep.start), lines: []},
    {sectionName: 'Finale', positiveLocalStyles: ['one huge final impact', 'warm resolving sustained chord', 'confident ending', 'no fade'], negativeLocalStyles: ['fade out'], durationMs: ms(T.duration - S.cta.start), lines: []},
  ],
};
await run('music/score.mp3', () => el.music.compose({modelId: 'music_v1', compositionPlan: plan}));
const SFX = [
  ['growl', 'Deep menacing black panther growl, close, cinematic, low rumble', 2.0],
  ['embers', 'Fire embers and sparks crackling and flying, cinematic whoosh of flames', 3.0],
  ['shimmer', 'Metallic light sweep shimmer, sleek silver logo reveal whoosh', 1.6],
  ['impact', 'Huge cinematic trailer impact boom with sub drop and metallic tail', 3.0],
];
await Promise.all(SFX.map(([k, text, d]) => run(`sfx/${k}.mp3`, () => el.textToSoundEffects.convert({text, durationSeconds: d, promptInfluence: 0.6}))));
