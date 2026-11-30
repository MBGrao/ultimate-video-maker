// ElevenLabs Music (composition plan timed to the cut) + Sound Effects. Key: ELEVENLABS_API_KEY via --env-file.
import {ElevenLabsClient} from '@elevenlabs/elevenlabs-js';
import fs from 'node:fs';
const el = new ElevenLabsClient();
fs.mkdirSync('music', {recursive: true}); fs.mkdirSync('sfx', {recursive: true});
const toBuf = async (s) => { if (Buffer.isBuffer(s)) return s; if (s?.arrayBuffer) return Buffer.from(await s.arrayBuffer()); const ch = []; for await (const c of s) ch.push(Buffer.from(c)); return Buffer.concat(ch); };
const only = process.argv[2];
const plan = {
  positiveGlobalStyles: ['instrumental', 'modern tech product launch ad', '120 BPM', 'punchy electronic pop', 'clean bright synth plucks', 'tight kick and crisp claps', 'warm sub bass', 'confident, optimistic, premium', 'mixed to leave space for a voiceover'],
  negativeGlobalStyles: ['vocals', 'singing', 'spoken words', 'choir', 'lo-fi', 'jazz', 'orchestral', 'distorted guitars', 'dubstep wobble'],
  sections: [
    {sectionName: 'Intro tension', positiveLocalStyles: ['sparse', 'filtered synth pad', 'ticking hi-hats', 'tension', 'short riser into the drop at the very end'], negativeLocalStyles: ['full drums', 'kick'], durationMs: 4000, lines: []},
    {sectionName: 'Drop', positiveLocalStyles: ['full beat lands on the first beat', 'driving four-on-the-floor kick', 'bouncy synth pluck arpeggio', 'sub bass', 'energetic but not busy'], negativeLocalStyles: ['vocals'], durationMs: 8000, lines: []},
    {sectionName: 'Groove', positiveLocalStyles: ['same groove, playful and light', 'claps on 2 and 4', 'small percussion fills', 'steady energy'], negativeLocalStyles: ['vocals'], durationMs: 6600, lines: []},
    {sectionName: 'Lift', positiveLocalStyles: ['brighter and wider', 'open hi-hats', 'arpeggio up an octave', 'uplifting chords', 'riser into the final section'], negativeLocalStyles: ['vocals'], durationMs: 5400, lines: []},
    {sectionName: 'Final', positiveLocalStyles: ['big impact hit on the first beat', 'triumphant full chords', 'confident resolved ending', 'clean stop with a short tail'], negativeLocalStyles: ['fade-out', 'vocals'], durationMs: 6500, lines: []},
  ],
};
const SFX = {
  error: 'Short digital UI error buzz, two quick low tones, clean, modern app',
  click: 'Crisp single mouse click, close mic, dry',
  success: 'Bright satisfying success chime, two rising notes, clean modern UI',
  pop: 'Soft satisfying UI pop, a card appearing, short and clean',
  boom: 'Deep cinematic boom impact with a short sub drop, punchy, for a logo reveal',
  riser: 'Short airy whoosh riser building for one second then cut',
  typing: 'Fast clean typing on a modern laptop keyboard for two seconds, crisp',
  grow: 'Quick rising synth swoosh, a bar chart growing, playful, half a second',
};
if (!only || only === 'music') {
  for (const [k, args] of [['bed', {compositionPlan: plan, respectSectionsDurations: true}], ['bed_prompt', {prompt: 'Instrumental only, no vocals. Modern tech product launch ad bed, 120 BPM. Sparse filtered intro with ticking hats for 4 seconds and a riser, then a punchy four-on-the-floor drop with bouncy synth plucks and warm sub bass, claps on 2 and 4, a brighter lift with open hats around 18 seconds, a big impact hit at exactly 24 seconds into triumphant full chords that keep playing at full energy until a final hit at 28.5 seconds, then a short ring-out tail to 31 seconds. No fade-out, no silence before the end. Confident, optimistic, premium, leaves space for a voiceover.', musicLengthMs: 31000}]]) {
    if (k === 'bed' && process.argv[3] === 'prompt') continue;
    try {
      const s = await el.music.compose({...args, modelId: 'music_v1'});
      fs.writeFileSync(`music/${k}.mp3`, await toBuf(s)); console.log('music ok', k);
    } catch (e) { console.log('music FAIL', k, String(e.message || e).slice(0, 300)); }
  }
}
if (!only || only === 'sfx') {
  for (const [k, text] of Object.entries(SFX)) {
    try {
      const dur = {typing: 2, riser: 1.2, grow: 0.6, click: 0.5, error: 0.7, success: 1.0, pop: 0.5, boom: 2.0}[k];
      const s = await el.textToSoundEffects.convert({text, promptInfluence: 0.6, durationSeconds: dur});
      fs.writeFileSync(`sfx/${k}.mp3`, await toBuf(s)); console.log('sfx ok', k);
    } catch (e) { console.log('sfx FAIL', k, String(e.message || e).slice(0, 200)); }
  }
}
