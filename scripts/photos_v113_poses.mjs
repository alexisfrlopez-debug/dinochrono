// DINOCHRONO v1.13 — POSES STOP-MOTION par espèce, par IMAGE-TO-IMAGE.
// Pipeline éprouvé v1.6.1 : depuis UNE photo de base du jouet, générer les
// poses de course + la PAIRE bouche fermée/bouche OUVERTE (appariée = la
// mâchoire anime réellement) + l'envol horizontal + l'épuisé + les vues de
// dos (course 3D). Reprises : les fichiers présents sont sautés.
import ZAI from '/home/z/.bun/install/global/node_modules/z-ai-web-dev-sdk/dist/index.js';
import fs from 'fs';

const RAW = '/home/z/my-project/work/dinochrono/photos_v113/poses';
fs.mkdirSync(RAW, { recursive: true });
const zai = await ZAI.create();

const STYLE = 'isolated on a pure white seamless background, studio product photograph, soft even lighting, sharp focus, no shadow, no text, full body visible, high quality';
const GARDE = 'Keep the EXACT same toy: same colors, same plastic texture, same glossiness, same scale, same camera distance. Side profile view facing RIGHT. Isolated on a pure white seamless background, studio product photograph, soft even lighting, sharp focus, no shadow, no text, full body visible.';

async function genere(out, prompt) {
  const chemin = `${RAW}/${out}`;
  if (fs.existsSync(chemin) && fs.statSync(chemin).size > 20000) { console.log('-- déjà', out); return true; }
  for (let essai = 1; essai <= 4; essai++) {
    try {
      const r = await zai.images.generations.create({ prompt, size: '1152x864' });
      if (!r.data?.[0]?.base64) throw new Error('réponse invalide');
      fs.writeFileSync(chemin, Buffer.from(r.data[0].base64, 'base64'));
      console.log('OK', out);
      return true;
    } catch (e) {
      console.log('raté', out, 'essai', essai, String(e.message || e).slice(0, 90));
      await new Promise(r2 => setTimeout(r2, essai * 2500));
    }
  }
  console.log('ÉCHEC', out);
  return false;
}

async function edite(src, out, prompt) {
  const chemin = `${RAW}/${out}`;
  if (fs.existsSync(chemin) && fs.statSync(chemin).size > 20000) { console.log('-- déjà', out); return true; }
  const srcChemin = `${RAW}/${src}`;
  if (!fs.existsSync(srcChemin)) { console.log('ÉCHEC', out, '(source absente', src + ')'); return false; }
  const buf = fs.readFileSync(srcChemin);
  const dataUrl = 'data:image/png;base64,' + buf.toString('base64');
  for (let essai = 1; essai <= 4; essai++) {
    try {
      const r = await zai.images.generations.edit({ prompt, images: [{ url: dataUrl }], size: '1152x864' });
      if (!r.data?.[0]?.base64) throw new Error('réponse invalide');
      fs.writeFileSync(chemin, Buffer.from(r.data[0].base64, 'base64'));
      console.log('OK', out);
      return true;
    } catch (e) {
      console.log('raté', out, 'essai', essai, String(e.message || e).slice(0, 90));
      await new Promise(r2 => setTimeout(r2, essai * 2500));
    }
  }
  console.log('ÉCHEC', out);
  return false;
}

/* ---------- PHASE A : bases manquantes (anatomie corrigée) + ailes détachées ---------- */
await genere('base_ptero.png',
  'one bright glossy pink plastic toy PTERANODON (pterodactyl), standing upright on its two hind legs, WINGS FOLDED against its sides, long head crest pointing backward, beak facing RIGHT, side profile view facing RIGHT, ' + STYLE);
await genere('base_raptor.png',
  'one bright glossy blue plastic toy VELOCIRAPTOR, sleek slender body with small feathers on head and arms, long stiff tail, two clawed hands, standing on two long legs, snout facing RIGHT, side profile view facing RIGHT, ' + STYLE);
await genere('base_anky.png',
  'one bright glossy purple plastic toy ANKYLOSAURUS, low wide armored body covered in bony knobs, short head, heavy club at the tail tip, standing on four short legs, side profile view facing RIGHT, head facing RIGHT, ' + STYLE);
await genere('ptero_aile2.png',
  'a single detached pink plastic toy pterosaur WING, museum replica part displayed alone, spread flat with its shoulder joint at the RIGHT side, NO body, NO animal, NO head, just the one wing with its membrane and finger bones, ' + STYLE.replace('full body visible, ', ''));
await genere('pegase_aile2.png',
  'a single detached white FEATHERED wing, theatrical costume prop displayed alone, spread flat with its shoulder joint at the RIGHT side, NO body, NO horse, NO animal, just the one feathered wing, ' + STYLE.replace('full body visible, ', ''));

/* ---------- PHASE B : les poses de chaque espèce (f0 → dérivées) ---------- */
const ESPECES = ['trex', 'ptero', 'raptor', 'tricera', 'stego', 'anky'];
for (const esp of ESPECES) {
  const ok0 = await edite(`base_${esp}.png`, `${esp}_f0.png`,
    `This toy dinosaur is a stop-motion animation puppet. Show the exact same toy in running pose A: side profile facing RIGHT, both legs gathered under the body in mid-stride, mouth CLOSED, tail raised, head level. ${GARDE}`);
  if (!ok0) continue;
  await edite(`${esp}_f0.png`, `${esp}_f1.png`,
    `Same toy, same running pose A, same legs, same tail, same head position, but now with its mouth WIDE OPEN showing all its teeth. Only the jaw changes. ${GARDE}`);
  await edite(`${esp}_f0.png`, `${esp}_f2.png`,
    `Same toy in running pose B: legs stretched WIDE APART in full stride, one leg kicked far forward and the other pushed far back, mouth CLOSED, tail raised. ${GARDE}`);
  await edite(`${esp}_f0.png`, `${esp}_f3.png`,
    `Same toy in running pose C: one leg lifted high with the knee raised while the other stands straight below, mouth CLOSED, tail raised. ${GARDE}`);
  await edite(`${esp}_f0.png`, `${esp}_f4.png`,
    `Same toy leaping in the air: side profile facing RIGHT, legs tucked beneath the body, body LEVEL and horizontal (no tilt), mouth CLOSED, tail raised, the whole toy visible with clear space below it. ${GARDE}`);
  await edite(`${esp}_f0.png`, `${esp}_f5.png`,
    `Same toy exhausted: head hanging LOW and forward, tail drooping down, legs bent, mouth OPEN, side profile facing RIGHT. ${GARDE}`);
  await edite(`${esp}_f0.png`, `${esp}_d0.png`,
    'Same toy seen from DIRECTLY BEHIND (rear view): back of its head visible, tail centered hanging toward the camera, standing on both legs, full body visible. Pure white seamless background, studio product photograph, soft even lighting, no shadow, no text.');
  await edite(`${esp}_d0.png`, `${esp}_d1.png`,
    'Same toy, same rear view, now running as seen from behind: one leg forward and the other back, tail centered. Keep the exact same toy and colors. Pure white seamless background, studio product photograph, soft even lighting, no shadow, no text.');
  await edite(`${esp}_d0.png`, `${esp}_d2.png`,
    'Same toy, same rear view, now leaping: both legs tucked up beneath the body, tail centered pointing up. Keep the exact same toy and colors. Pure white seamless background, studio product photograph, soft even lighting, no shadow, no text.');
}
console.log('--- POSES v1.13 TERMINÉES ---');
