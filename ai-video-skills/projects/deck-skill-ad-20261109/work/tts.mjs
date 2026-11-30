// ElevenLabs voiceover with character timestamps -> vo/<k>.mp3 + vo/words.json (line-local word times).
// usage: node --env-file=/Users/mbgrao/Desktop/brag/.env.local tts.mjs [onlyKey]
// The SDK reads ELEVENLABS_API_KEY from the environment; the key is never in this file.
import {ElevenLabsClient} from '@elevenlabs/elevenlabs-js';
import fs from 'node:fs';
const el = new ElevenLabsClient();
const S = JSON.parse(fs.readFileSync('vo_script.json', 'utf8'));
fs.mkdirSync('vo', {recursive: true});
const out = fs.existsSync('vo/words.json') ? JSON.parse(fs.readFileSync('vo/words.json', 'utf8')) : {};
const only = process.argv[2];
// spoken word groups that show as one on-screen word
const MERGE = [['slash', 'deck']];
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
for (const L of S.lines.filter((x) => !only || x.k === only)) {
  const r = await el.textToSpeech.convertWithTimestamps(S.voice, {
    text: L.say, modelId: S.model, outputFormat: 'mp3_44100_192',
    voiceSettings: {stability: 0.5, similarityBoost: 0.8, style: 0.3, useSpeakerBoost: true},
  });
  fs.writeFileSync(`vo/${L.k}.mp3`, Buffer.from(r.audioBase64, 'base64'));
  const al = r.alignment || r.normalizedAlignment;
  const ch = al.characters, st = al.characterStartTimesSeconds, en = al.characterEndTimesSeconds;
  let wt = []; let cur = null;
  for (let c = 0; c < ch.length; c++) {
    if (/\s/.test(ch[c])) { if (cur) { wt.push(cur); cur = null; } continue; }
    if (!cur) cur = {s: ch[c], t0: st[c], t1: en[c]}; else { cur.s += ch[c]; cur.t1 = en[c]; }
  }
  if (cur) wt.push(cur);
  for (const g of MERGE) {
    for (let i = 0; i + g.length <= wt.length; i++) {
      if (g.every((w, j) => norm(wt[i + j].s) === w)) wt.splice(i, g.length, {s: wt.slice(i, i + g.length).map((x) => x.s).join(' '), t0: wt[i].t0, t1: wt[i + g.length - 1].t1});
    }
  }
  const shown = L.show.split(/\s+/);
  const ok = wt.length === shown.length;
  const words = shown.map((w, j) => {
    const src = ok ? wt[j] : wt[Math.min(wt.length - 1, Math.floor((j * wt.length) / shown.length))];
    return {w, t0: +src.t0.toFixed(3), t1: +src.t1.toFixed(3)};
  });
  out[L.k] = {at: L.at, show: L.show, words, fit: ok ? 'exact' : `prop ${wt.length}/${shown.length}`, end: +en[en.length - 1].toFixed(3)};
  console.log(L.k.padEnd(6), out[L.k].fit.padEnd(8), `${out[L.k].end}s`, `${L.at}→${(L.at + out[L.k].end).toFixed(2)}`, L.show);
}
fs.writeFileSync('vo/words.json', JSON.stringify(out, null, 1));
