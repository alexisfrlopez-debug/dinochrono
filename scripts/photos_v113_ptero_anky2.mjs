// DINOCHRONO v1.13 — bases ptéro/anky DEPUIS L'ART VECTORIEL (img2img).
import ZAI from '/home/z/.bun/install/global/node_modules/z-ai-web-dev-sdk/dist/index.js';
import fs from 'fs';
const RAW = '/home/z/my-project/work/dinochrono/photos_v113/poses';
const zai = await ZAI.create();
const GARDE = 'Keep the EXACT same toy: same colors, same plastic texture, same glossiness, same scale, same camera distance. Side profile view facing RIGHT. Isolated on a pure white seamless background, studio product photograph, soft even lighting, sharp focus, no shadow, no text, full body visible.';

async function edite(src, out, prompt) {
  const chemin = `${RAW}/${out}`;
  if (fs.existsSync(chemin) && fs.statSync(chemin).size > 20000) { console.log('-- déjà', out); return true; }
  const buf = fs.readFileSync(`${RAW}/${src}`);
  const url = 'data:image/png;base64,' + buf.toString('base64');
  for (let n = 1; n <= 5; n++) {
    try {
      const r = await zai.images.generations.edit({ prompt, images: [{ url }], size: '1152x864' });
      fs.writeFileSync(chemin, Buffer.from(r.data[0].base64, 'base64'));
      console.log('OK', out);
      return true;
    } catch (e) { console.log('raté', out, n, String(e.message || e).slice(0, 80)); await new Promise(r => setTimeout(r, n * 2500)); }
  }
  return false;
}

for (const [esp, vect] of [['ptero', 'vector_ptero.png'], ['anky', 'vector_anky.png']]) {
  for (const f of ['f0','f1','f2','f3','f4','f5','d0','d1','d2'])
    try { fs.unlinkSync(`${RAW}/${esp}_${f}.png`); } catch (e) { }
  const okB = await edite(vect, `base_${esp}.png`,
    'Turn this cartoon drawing into a realistic studio product photograph of a glossy plastic toy dinosaur of the exact same species, same pose, same colors, same proportions, isolated on a pure white seamless background, soft even lighting, sharp focus, no shadow, no text.');
  if (!okB) continue;
  const ok0 = await edite(`base_${esp}.png`, `${esp}_f0.png`,
    `This toy is a stop-motion animation puppet. Show the exact same toy in running pose A: side profile facing RIGHT, both legs gathered under the body in mid-stride, mouth CLOSED, tail raised, head level. ${GARDE}`);
  if (!ok0) continue;
  await edite(`${esp}_f0.png`, `${esp}_f1.png`, `Same toy, same running pose A, same legs, same tail, same head position, but now with its mouth WIDE OPEN. Only the jaw changes. ${GARDE}`);
  await edite(`${esp}_f0.png`, `${esp}_f2.png`, `Same toy in running pose B: legs stretched WIDE APART in full stride, mouth CLOSED, tail raised. ${GARDE}`);
  await edite(`${esp}_f0.png`, `${esp}_f3.png`, `Same toy in running pose C: one leg lifted high with the knee raised while the other stands straight below, mouth CLOSED, tail raised. ${GARDE}`);
  await edite(`${esp}_f0.png`, `${esp}_f4.png`, `Same toy leaping in the air: side profile facing RIGHT, legs tucked beneath the body, body LEVEL and horizontal (no tilt), mouth CLOSED, tail raised, whole toy visible with clear space below. ${GARDE}`);
  await edite(`${esp}_f0.png`, `${esp}_f5.png`, `Same toy exhausted: head hanging LOW and forward, tail drooping down, legs bent, mouth OPEN, side profile facing RIGHT. ${GARDE}`);
  await edite(`${esp}_f0.png`, `${esp}_d0.png`, 'Same toy seen from DIRECTLY BEHIND (rear view): back of head visible, tail centered hanging toward the camera, standing on both legs, full body visible. Pure white seamless background, studio product photograph, soft even lighting, no shadow, no text.');
  await edite(`${esp}_d0.png`, `${esp}_d1.png`, 'Same toy, same rear view, now running as seen from behind: one leg forward and the other back, tail centered. Same colors. White background, studio photo.');
  await edite(`${esp}_d0.png`, `${esp}_d2.png`, 'Same toy, same rear view, now leaping: both legs tucked up beneath the body, tail centered pointing up. Same colors. White background, studio photo.');
}
console.log('--- BASES VECTORIELLES CONVERTIES ---');
