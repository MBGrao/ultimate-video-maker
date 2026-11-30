// OpenAI stills for the Sales Stream film. The panther shots are edited from the user's own brand images so it stays THEIR panther;
// "Lena" is a fictional coach (character reference first, then every scene edited from it). Two orientations per scene.
import OpenAI, {toFile} from 'openai';
import fs from 'node:fs';
const oa = new OpenAI(); const OUT = '../video/public/img';
const M = ['gpt-image-2.6-sunburst', 'gpt-image-1.5'];
const FILM = 'Photorealistic cinematic film still, 35mm, shallow depth of field, rich contrast, subtle film grain. No text, no letters, no logos, no watermarks, no readable screens.';
const LENA = 'Lena, a 32-year-old German woman, yoga and energy coach and solo entrepreneur, shoulder-length dark blonde hair, warm natural face, cream knit sweater';
const save = (n, b) => { fs.writeFileSync(`${OUT}/${n}.png`, Buffer.from(b, 'base64')); console.log('ok', n); };
const file = (p, t) => toFile(fs.createReadStream(p), p.split('/').pop(), {type: t});
async function gen(n, prompt, size) {
  for (const m of M) { try { const r = await oa.images.generate({model: m, prompt, size, quality: 'high', output_format: 'png'}); return save(n, r.data[0].b64_json); } catch (e) { console.log('retry', n, m, String(e.message).slice(0, 140)); } }
}
async function edit(n, refs, prompt, size) {
  const imgs = await Promise.all(refs.map(([p, t]) => file(p, t)));
  for (const m of M) { try { const r = await oa.images.edit({model: m, image: imgs, prompt, size, quality: 'high'}); return save(n, r.data[0].b64_json); } catch (e) { console.log('retry', n, m, String(e.message).slice(0, 160)); } }
}
const LOGO = [`${OUT}/brand_logo.jpg`, 'image/jpeg'], ICON = [`${OUT}/brand_icon.jpg`, 'image/jpeg'];
const SC = {
  night: [`${LENA} (the reference woman) at midnight, sitting alone at her kitchen table in a dark apartment, lit only by the cold blue glow of her phone, tired eyes, typing a message, a cold cup of tea, rain on the window, blurred city lights outside. Melancholic, lonely, teal-blue shadows. ${FILM}`, 'lena'],
  sleep: [`${LENA} (the reference woman) peacefully asleep in her bed at night with a soft content smile, her phone on the nightstand glowing warm orange with notifications, deep blue night room, the warm light touching her face, calm and safe. ${FILM}`, 'lena'],
  eyes: [`Extreme close-up of the same black panther's face and piercing silver-white eyes from the reference image, emerging from total darkness, fine fur detail caught by a thin cold rim light, a faint orange ember glow reflected in the eyes. Intense, predatory, cinematic. No logo, no letter S, no frame, no border. ${FILM}`, 'icon'],
  leap: [`The same black panther from the reference image leaping powerfully toward the camera out of darkness, claws forward, surrounded by sweeping silver light streaks and glowing orange embers and sparks, explosive energy, dramatic cinematic motion. Dark navy-black background. No logo, no lettering. ${FILM}`, 'logo'],
  run: [`The same black panther from the reference image sprinting at full speed through a dark night, running along a river of flowing silver light made of tiny glowing message bubbles, motion blur, orange embers trailing behind, epic and triumphant. Dark navy-black background. No logo, no lettering. ${FILM}`, 'logo'],
};
await gen('ref_lena', `Portrait character reference of ${LENA}, waist up, gentle natural smile, plain dark grey studio background. ${FILM}`, '1024x1536');
const LENAREF = [`${OUT}/ref_lena.png`, 'image/png'];
await Promise.all(Object.entries(SC).flatMap(([k, [p, ref]]) => [['v', '1024x1536'], ['h', '1536x1024']].map(([o, size]) =>
  edit(`${k}_${o}`, [ref === 'lena' ? LENAREF : ref === 'icon' ? ICON : LOGO], p + (o === 'v' ? ' Vertical 9:16 composition.' : ' Wide 16:9 composition.'), size))));
