// One real AI "image slide" for the hook (OpenAI gpt-image). Key: OPENAI_API_KEY via --env-file, never in code.
import OpenAI from 'openai';
import fs from 'node:fs';
const oa = new OpenAI();
const OUT = '../video/public/img';
const MODELS = ['gpt-image-2.6-sunburst', 'gpt-image-2', 'gpt-image-1.5', 'gpt-image-1'];
const prompt = 'A single presentation slide exactly as an AI slide generator would output it, shown flat and straight-on, filling the entire frame edge to edge (no device, no border, no mockup, no perspective). Typical glossy corporate template: bold white title "Q3 Growth Strategy" at the top left, a smaller subtitle line under it, a shiny 3D bar chart with five glowing bars rising to the right with small quarter labels under them, and a rounded glass stat card on the right reading "+212%" with a two-line caption. Deep purple to magenta gradient background with soft abstract light streaks. Polished stock-template look.';
for (const m of MODELS) {
  try {
    const r = await oa.images.generate({model: m, prompt, size: '1536x1024', quality: 'high', n: 1, output_format: 'png'});
    fs.writeFileSync(`${OUT}/ai-slide-raw.png`, Buffer.from(r.data[0].b64_json, 'base64'));
    console.log('ok', m); process.exit(0);
  } catch (e) { console.log('retry', m, String(e.message || e).slice(0, 160)); }
}
console.log('FAILED');
