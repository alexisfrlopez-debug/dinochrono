// v1.13 — chaîne de poses finale pour l'ankylosaure, depuis la base avec masse.
import ZAI from '/home/z/.bun/install/global/node_modules/z-ai-web-dev-sdk/dist/index.js';
import fs from 'fs';
const RAW = '/home/z/my-project/work/dinochrono/photos_v113/poses';
const zai = await ZAI.create();
const GARDE = 'Keep the EXACT same toy: same colors, same plastic texture, same glossiness, same scale, same camera distance, INCLUDING the large round bony club at the tip of its tail. Side profile view facing RIGHT. Isolated on a pure white seamless background, studio product photograph, soft even lighting, sharp focus, no shadow, no text, full body visible.';
async function edite(src, out, prompt) {
  const chemin = `${RAW}/${out}`;
  if (fs.existsSync(chemin) && fs.statSync(chemin).size > 20000) { console.log('-- déjà', out); return true; }
  const url = 'data:image/png;base64,' + fs.readFileSync(`${RAW}/${src}`).toString('base64');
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
for (const f of ['f0','f1','f2','f3','f4','f5','d0','d1','d2'])
  try { fs.unlinkSync(`${RAW}/anky_${f}.png`); } catch (e) { }
const ok0 = await edite('base_anky_v3.png', 'anky_f0.png',
  `This toy is a stop-motion animation puppet. Show the exact same toy in running pose A: side profile facing RIGHT, both legs gathered under the body in mid-stride, mouth CLOSED, tail raised with its club, head level. ${GARDE}`);
if (ok0) {
  await edite('anky_f0.png', 'anky_f1.png', `Same toy, same running pose A, same legs, same tail and club, same head position, but now with its mouth WIDE OPEN. Only the jaw changes. ${GARDE}`);
  await edite('anky_f0.png', 'anky_f2.png', `Same toy in running pose B: legs stretched WIDE APART in full stride, mouth CLOSED, tail raised with its club. ${GARDE}`);
  await edite('anky_f0.png', 'anky_f3.png', `Same toy in running pose C: one leg lifted high with the knee raised while the other stands straight below, mouth CLOSED, tail raised with its club. ${GARDE}`);
  await edite('anky_f0.png', 'anky_f4.png', `Same toy leaping in the air: side profile facing RIGHT, legs tucked beneath the body, body LEVEL and horizontal (no tilt), mouth CLOSED, tail raised with its club, whole toy visible with clear space below. ${GARDE}`);
  await edite('anky_f0.png', 'anky_f5.png', `Same toy exhausted: head hanging LOW and forward, tail drooping down with its club, legs bent, mouth OPEN, side profile facing RIGHT. ${GARDE}`);
  await edite('anky_f0.png', 'anky_d0.png', 'Same toy seen from DIRECTLY BEHIND (rear view): back of head visible, tail and its round club centered hanging toward the camera, standing on all legs, full body visible. Pure white seamless background, studio product photograph, soft even lighting, no shadow, no text.');
  await edite('anky_d0.png', 'anky_d1.png', 'Same toy, same rear view, now running as seen from behind: one leg forward and the other back, tail and club centered. Same colors. White background, studio photo.');
  await edite('anky_d0.png', 'anky_d2.png', 'Same toy, same rear view, now leaping: legs tucked up beneath the body, tail and club centered pointing up. Same colors. White background, studio photo.');
}
console.log('--- ANKY FINAL TERMINÉ ---');
